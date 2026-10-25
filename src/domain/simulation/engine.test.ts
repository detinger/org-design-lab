import { describe, expect, it } from 'vitest';
import { runSimulation } from './engine';
import { SimulationConfigSchema, type SimulationConfig } from './schema';

/** Fixed arrivals every 10 minutes from t=0; measured window [60, 540] = 480 min = 1 working day. */
function config(overrides: Partial<SimulationConfig> = {}): SimulationConfig {
  return {
    id: 'fixture',
    seed: 1,
    simulatedMinutes: 540,
    warmupMinutes: 60,
    arrivalModel: { type: 'fixed', ratePerHour: 6 },
    entryUnitId: 'a',
    stages: [{ unitId: 'a', capacity: 1, serviceTime: { kind: 'constant', min: 5 }, reworkProbability: 0 }],
    routes: [],
    assumptions: [],
    ...overrides,
  };
}

describe('hand-calculated fixtures', () => {
  it('single stage, constant service: ρ = λ·s = (1/10)·5 = 0.5, no queue, lead time = 5', () => {
    const r = runSimulation(config());
    expect(r.stages[0]!.utilization).toBeCloseTo(0.5, 10);
    expect(r.stages[0]!.meanQueue).toBe(0);
    expect(r.leadTime).toEqual({ mean: 5, p50: 5, p90: 5 });
    // exits at 65, 75, …, 535 → 48 exits in one working day
    expect(r.throughputPerDay).toBe(48);
    // Little's law: L = λW = (1/10)·5 = 0.5
    expect(r.meanWip).toBeCloseTo(0.5, 10);
  });

  it('two stages in series: ρ = 0.5 and 0.8, lead time = 5 + 8 = 13', () => {
    const r = runSimulation(config({
      stages: [
        { unitId: 'a', capacity: 1, serviceTime: { kind: 'constant', min: 5 }, reworkProbability: 0 },
        { unitId: 'b', capacity: 1, serviceTime: { kind: 'constant', min: 8 }, reworkProbability: 0 },
      ],
      routes: [{ fromId: 'a', toId: 'b', probability: 1 }],
    }));
    expect(r.stages.map(s => s.utilization)).toEqual([0.5, 0.8].map(v => expect.closeTo(v, 10)));
    expect(r.leadTime.mean).toBe(13);
  });

  it('a hand-off delay adds waiting time without consuming capacity', () => {
    // b first receives work at t = 125, so warm-up must cover that start-up period: window [180, 660)
    const r = runSimulation(config({
      simulatedMinutes: 660, warmupMinutes: 180,
      stages: [
        { unitId: 'a', capacity: 1, serviceTime: { kind: 'constant', min: 5 }, reworkProbability: 0 },
        { unitId: 'b', capacity: 1, serviceTime: { kind: 'constant', min: 5 }, reworkProbability: 0 },
      ],
      routes: [{ fromId: 'a', toId: 'b', probability: 1, handoffDelayMinutes: 120 }],
    }));
    expect(r.leadTime.mean).toBe(130);
    expect(r.stages[1]!.utilization).toBeCloseTo(0.5, 10);
  });

  it('overload: service 20 > inter-arrival 10 caps throughput at the service rate and warns', () => {
    const r = runSimulation(config({
      stages: [{ unitId: 'a', capacity: 1, serviceTime: { kind: 'constant', min: 20 }, reworkProbability: 0 }],
    }));
    expect(r.stages[0]!.utilization).toBeCloseTo(1, 10);
    expect(r.throughputPerDay).toBe(24); // 480 / 20
    expect(r.warnings.some(w => w.includes('busy 100%'))).toBe(true);
    expect(r.warnings.some(w => w.includes('still in progress'))).toBe(true);
  });

  it('second server halves utilization: c = 2, s = 10 → ρ = 0.5', () => {
    const r = runSimulation(config({
      stages: [{ unitId: 'a', capacity: 2, serviceTime: { kind: 'constant', min: 10 }, reworkProbability: 0 }],
    }));
    expect(r.stages[0]!.utilization).toBeCloseTo(0.5, 10);
  });

  it('rework p = 0.5 doubles expected visits: ρ ≈ 2 · 0.25 = 0.5 over a long run', () => {
    const r = runSimulation(config({
      simulatedMinutes: 60 * 8 * 60, warmupMinutes: 480,
      stages: [{ unitId: 'a', capacity: 1, serviceTime: { kind: 'constant', min: 2.5 }, reworkProbability: 0.5 }],
    }));
    expect(r.stages[0]!.utilization).toBeCloseTo(0.5, 1);
  });
});

describe('invariants and reproducibility', () => {
  const stochastic = config({
    simulatedMinutes: 30 * 480, warmupMinutes: 480,
    arrivalModel: { type: 'poisson', ratePerHour: 4 },
    stages: [
      { unitId: 'a', capacity: 1, serviceTime: { kind: 'triangular', min: 4, mode: 8, max: 14 }, reworkProbability: 0.1 },
      { unitId: 'b', capacity: 2, serviceTime: { kind: 'triangular', min: 10, mode: 15, max: 30 }, reworkProbability: 0 },
    ],
    routes: [{ fromId: 'a', toId: 'b', probability: 0.7, handoffDelayMinutes: 30 }],
  });

  it('same seed, same config → identical result', () => {
    expect(runSimulation(stochastic)).toEqual(runSimulation(stochastic));
  });

  it('a different seed gives a different (but similar) result', () => {
    const a = runSimulation(stochastic);
    const b = runSimulation({ ...stochastic, seed: 2 });
    expect(a.leadTime.mean).not.toBe(b.leadTime.mean);
    expect(Math.abs(a.throughputPerDay - b.throughputPerDay) / a.throughputPerDay).toBeLessThan(0.15);
  });

  it("satisfies Little's law within 5% on a stable stochastic run", () => {
    const r = runSimulation(stochastic);
    const lambdaPerMinute = r.throughputPerDay / 480;
    expect(r.meanWip).toBeCloseTo(lambdaPerMinute * r.leadTime.mean, 0);
    expect(Math.abs(r.meanWip - lambdaPerMinute * r.leadTime.mean) / r.meanWip).toBeLessThan(0.05);
  });

  it('never produces negative durations or out-of-order events', () => {
    const r = runSimulation(stochastic);
    expect(r.leadTime.p50).toBeGreaterThan(0);
    const times = r.eventsSample.map(e => e.time);
    expect(times).toEqual([...times].sort((x, y) => x - y));
    for (const s of r.stages) expect(s.utilization).toBeLessThanOrEqual(1 + 1e-9);
  });

  it('caps rework loops and reports it', () => {
    const r = runSimulation(config({
      stages: [{ unitId: 'a', capacity: 1, serviceTime: { kind: 'constant', min: 1 }, reworkProbability: 1 }],
      maxVisitsPerStage: 3,
    }));
    expect(r.leadTime.mean).toBe(3);
    expect(r.warnings.some(w => w.includes('rework cap'))).toBe(true);
  });
});

describe('config validation', () => {
  it.each([
    ['probability > 1', { stages: [{ unitId: 'a', capacity: 1, serviceTime: { kind: 'constant', min: 5 }, reworkProbability: 1.2 }] }],
    ['route probabilities summing above 1', {
      stages: [
        { unitId: 'a', capacity: 1, serviceTime: { kind: 'constant', min: 5 }, reworkProbability: 0 },
        { unitId: 'b', capacity: 1, serviceTime: { kind: 'constant', min: 5 }, reworkProbability: 0 },
      ],
      routes: [{ fromId: 'a', toId: 'b', probability: 0.7 }, { fromId: 'a', toId: 'a', probability: 0.5 }],
    }],
    ['negative capacity', { stages: [{ unitId: 'a', capacity: -1, serviceTime: { kind: 'constant', min: 5 }, reworkProbability: 0 }] }],
    ['unknown entry stage', { entryUnitId: 'zzz' }],
    ['triangular min > mode', { stages: [{ unitId: 'a', capacity: 1, serviceTime: { kind: 'triangular', min: 9, mode: 5, max: 12 }, reworkProbability: 0 }] }],
  ] as const)('rejects %s', (_, overrides) => {
    expect(SimulationConfigSchema.safeParse(config(overrides as Partial<SimulationConfig>)).success).toBe(false);
  });
});
