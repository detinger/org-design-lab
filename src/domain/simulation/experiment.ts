import { runSimulation } from './engine';
import { ENGINE_VERSION, type SimulationConfig, type SimulationResult } from './schema';

export interface ParameterChange {
  path: string;
  baseline: unknown;
  variant: unknown;
}

/** Every leaf value that differs between two configs — the explicit source of any change in results. */
export function diffConfigs(a: unknown, b: unknown, path = ''): ParameterChange[] {
  const ignore = new Set(['seed', 'id', 'assumptions']);
  if (Array.isArray(a) && Array.isArray(b)) {
    // stages/routes are keyed by their identity rather than by array position
    const key = (x: unknown, i: number) => {
      const o = x as Record<string, unknown>;
      return String(o?.['unitId'] ?? (o?.['fromId'] ? `${o['fromId']}→${o['toId']}` : i));
    };
    const am = new Map(a.map((x, i) => [key(x, i), x]));
    const bm = new Map(b.map((x, i) => [key(x, i), x]));
    const keys = [...new Set([...am.keys(), ...bm.keys()])];
    return keys.flatMap(k => diffConfigs(am.get(k), bm.get(k), `${path}[${k}]`));
  }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => !(path === '' && ignore.has(k)));
    return keys.flatMap(k => diffConfigs((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], path ? `${path}.${k}` : k));
  }
  return Object.is(a, b) ? [] : [{ path, baseline: a, variant: b }];
}

/** Human-readable description of one change; whole stages/routes are named instead of dumped. */
export function describeChange(c: ParameterChange): string {
  const name = (v: unknown): string => {
    const o = (v ?? {}) as Record<string, unknown>;
    if (o['fromId']) {
      const delay = Number(o['handoffDelayMinutes'] ?? 0) / 60;
      return `hand-off ${o['fromId']} → ${o['toId']}${delay ? ` (${delay} h wait)` : ''}`;
    }
    if (o['unitId']) {
      const t = o['serviceTime'] as { min: number; mode?: number; max?: number } | undefined;
      const mean = t ? ((t.min + (t.mode ?? t.min) + (t.max ?? t.min)) / 3) / 60 : 0;
      return `stage ${o['label'] ?? o['unitId']} (capacity ${o['capacity']}, ≈${mean.toFixed(1)} h per change)`;
    }
    return JSON.stringify(v);
  };
  if (c.baseline === undefined) return `added ${name(c.variant)}`;
  if (c.variant === undefined) return `removed ${name(c.baseline)}`;
  return `${c.path}: ${JSON.stringify(c.baseline)} → ${JSON.stringify(c.variant)}`;
}

export type MetricKey = 'throughputPerDay' | 'leadTimeMean' | 'leadTimeP50' | 'leadTimeP90' | 'meanWip';

export const METRICS: Array<{
  key: MetricKey; label: string; unit: 'items/day' | 'hours' | 'count';
  betterDirection: 'up' | 'down'; derivation: string;
}> = [
  { key: 'throughputPerDay', label: 'Throughput', unit: 'items/day', betterDirection: 'up', derivation: 'Items leaving the system during the measured window ÷ working days in the window' },
  { key: 'leadTimeMean', label: 'Lead time (mean)', unit: 'hours', betterDirection: 'down', derivation: 'Arrival → exit, items that arrived after warm-up and finished before the end' },
  { key: 'leadTimeP50', label: 'Lead time (median)', unit: 'hours', betterDirection: 'down', derivation: 'Nearest-rank 50th percentile of the same lead times' },
  { key: 'leadTimeP90', label: 'Lead time (90th percentile)', unit: 'hours', betterDirection: 'down', derivation: 'Nearest-rank 90th percentile of the same lead times' },
  { key: 'meanWip', label: 'Work in progress (mean)', unit: 'count', betterDirection: 'down', derivation: 'Time-weighted mean number of items in the system' },
];

export function metricValue(r: SimulationResult, key: MetricKey): number {
  switch (key) {
    case 'throughputPerDay': return r.throughputPerDay;
    case 'leadTimeMean': return r.leadTime.mean / 60;
    case 'leadTimeP50': return r.leadTime.p50 / 60;
    case 'leadTimeP90': return r.leadTime.p90 / 60;
    case 'meanWip': return r.meanWip;
  }
}

export interface PairedRun {
  seed: number;
  baseline: SimulationResult;
  variant: SimulationResult;
}

export interface MetricSummary {
  key: MetricKey;
  baselineMedian: number;
  variantMedian: number;
  /** Paired differences (variant − baseline), one per seed */
  deltas: number[];
  deltaMedian: number;
  deltaP10: number;
  deltaP90: number;
}

export interface ExperimentReport {
  engineVersion: string;
  createdAt: string;
  seeds: number[];
  baseline: SimulationConfig;
  variant: SimulationConfig;
  changes: ParameterChange[];
  assumptions: string[];
  runs: PairedRun[];
  summary: MetricSummary[];
  /** Simulation results are generated, never observed data */
  origin: 'simulated';
}

const quantile = (xs: number[], p: number): number => {
  const s = [...xs].sort((a, b) => a - b);
  if (s.length === 0) return 0;
  const idx = (s.length - 1) * p;
  const lo = Math.floor(idx), hi = Math.ceil(idx);
  return s[lo]! + (s[hi]! - s[lo]!) * (idx - lo);
};

export function seedsFrom(firstSeed: number, count: number): number[] {
  return Array.from({ length: count }, (_, i) => firstSeed + i);
}

/** Run one baseline/variant pair with the same seed (common random numbers). */
export function runPair(baseline: SimulationConfig, variant: SimulationConfig, seed: number): PairedRun {
  return {
    seed,
    baseline: runSimulation({ ...baseline, seed }),
    variant: runSimulation({ ...variant, seed }),
  };
}

export function summarize(
  baseline: SimulationConfig, variant: SimulationConfig, runs: PairedRun[], createdAt = new Date().toISOString(),
): ExperimentReport {
  const summary = METRICS.map(({ key }) => {
    const deltas = runs.map(r => metricValue(r.variant, key) - metricValue(r.baseline, key));
    return {
      key,
      baselineMedian: quantile(runs.map(r => metricValue(r.baseline, key)), 0.5),
      variantMedian: quantile(runs.map(r => metricValue(r.variant, key)), 0.5),
      deltas,
      deltaMedian: quantile(deltas, 0.5),
      deltaP10: quantile(deltas, 0.1),
      deltaP90: quantile(deltas, 0.9),
    };
  });
  return {
    engineVersion: ENGINE_VERSION,
    createdAt,
    seeds: runs.map(r => r.seed),
    baseline,
    variant,
    changes: diffConfigs(baseline, variant),
    assumptions: [...new Set([...baseline.assumptions, ...variant.assumptions])],
    runs,
    summary,
    origin: 'simulated',
  };
}

export function runExperiment(baseline: SimulationConfig, variant: SimulationConfig, seeds: number[]): ExperimentReport {
  return summarize(baseline, variant, seeds.map(seed => runPair(baseline, variant, seed)));
}

/** Stage with the highest median utilization in a set of runs — the binding constraint, if any. */
export function bindingStage(results: SimulationResult[]): { unitId: string; label: string; utilization: number } | null {
  if (results.length === 0) return null;
  const first = results[0]!;
  const byStage = first.stages.map(s => ({
    unitId: s.unitId,
    label: s.label,
    utilization: quantile(results.map(r => r.stages.find(x => x.unitId === s.unitId)?.utilization ?? 0), 0.5),
  }));
  return byStage.reduce((a, b) => (b.utilization > a.utilization ? b : a));
}
