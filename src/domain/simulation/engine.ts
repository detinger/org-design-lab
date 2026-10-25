import { createRng, exponential, triangular } from './rng';
import {
  ENGINE_VERSION, MINUTES_PER_DAY, SimulationConfigSchema,
  type SimulationConfig, type SimulationEvent, type SimulationResult, type ValidSimulationConfig,
} from './schema';

/**
 * Discrete-event work-item flow simulation.
 *
 * Items arrive, queue FIFO at stages with `capacity` parallel servers, may be reworked at the
 * same stage, and are routed onward probabilistically (remaining probability = exit). Routes can
 * carry a hand-off delay. Events at equal times are processed in scheduling order, so a run is
 * fully determined by the config (including its seed) and the engine version.
 */

type EventKind = 'arrival' | 'enqueue' | 'finish';
interface QueuedEvent { time: number; seq: number; kind: EventKind; itemId: number; stageId: string }

class EventQueue {
  private heap: QueuedEvent[] = [];
  private seq = 0;

  get size() { return this.heap.length; }

  push(e: Omit<QueuedEvent, 'seq'>) {
    const ev = { ...e, seq: this.seq++ };
    const h = this.heap;
    h.push(ev);
    let i = h.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!before(h[i]!, h[p]!)) break;
      [h[i], h[p]] = [h[p]!, h[i]!];
      i = p;
    }
  }

  pop(): QueuedEvent | undefined {
    const h = this.heap;
    const top = h[0];
    const last = h.pop();
    if (h.length > 0 && last) {
      h[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1;
        let m = i;
        if (l < h.length && before(h[l]!, h[m]!)) m = l;
        if (r < h.length && before(h[r]!, h[m]!)) m = r;
        if (m === i) break;
        [h[i], h[m]] = [h[m]!, h[i]!];
        i = m;
      }
    }
    return top;
  }
}

const before = (a: QueuedEvent, b: QueuedEvent) => a.time < b.time || (a.time === b.time && a.seq < b.seq);

/** Accumulates the time-integral of a step function, clipped to the measured window. */
class TimeWeighted {
  private last = 0;
  private value = 0;
  area = 0;
  max = 0;
  constructor(private from: number, private to: number) {}
  set(t: number, v: number) {
    const a = Math.max(this.last, this.from);
    const b = Math.min(t, this.to);
    if (b > a) this.area += this.value * (b - a);
    this.last = t;
    this.value = v;
    if (t >= this.from && t <= this.to) this.max = Math.max(this.max, v);
  }
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const rank = Math.ceil((p / 100) * sorted.length);
  return sorted[Math.min(sorted.length, Math.max(1, rank)) - 1]!;
}

export function runSimulation(input: SimulationConfig): SimulationResult {
  const config: ValidSimulationConfig = SimulationConfigSchema.parse(input);
  const rng = createRng(config.seed);
  const { warmupMinutes: from, simulatedMinutes: to } = config;
  const window = to - from;

  const stageById = new Map(config.stages.map(s => [s.unitId, s]));
  const routesFrom = new Map<string, ValidSimulationConfig['routes']>();
  for (const r of config.routes) routesFrom.set(r.fromId, [...(routesFrom.get(r.fromId) ?? []), r]);

  const state = new Map(config.stages.map(s => [s.unitId, {
    busy: 0,
    queue: [] as number[],
    queueStat: new TimeWeighted(from, to),
    busyStat: new TimeWeighted(from, to),
    completed: 0,
  }]));
  const items = new Map<number, { arrivedAt: number; visits: Map<string, number> }>();
  const wipStat = new TimeWeighted(from, to);
  const leadTimes: number[] = [];
  const events: SimulationEvent[] = [];
  let exitsInWindow = 0;
  let reworkCapHits = 0;
  let nextItem = 1;

  const log = (time: number, itemId: number, unitId: string, kind: SimulationEvent['kind']) => {
    if (events.length < 200) events.push({ time, itemId: `item-${itemId}`, unitId, kind });
  };

  const sampleService = (unitId: string): number => {
    const t = stageById.get(unitId)!.serviceTime;
    return t.kind === 'constant' ? t.min : triangular(rng, t.min, t.mode, t.max);
  };
  const interArrival = (): number => {
    const mean = 60 / config.arrivalModel.ratePerHour;
    return config.arrivalModel.type === 'fixed' ? mean : exponential(rng, mean);
  };

  const q = new EventQueue();
  q.push({ time: config.arrivalModel.type === 'fixed' ? 0 : interArrival(), kind: 'arrival', itemId: 0, stageId: '' });

  const startService = (t: number, unitId: string, itemId: number) => {
    const s = state.get(unitId)!;
    s.busy += 1;
    s.busyStat.set(t, s.busy);
    log(t, itemId, unitId, 'start');
    q.push({ time: t + sampleService(unitId), kind: 'finish', itemId, stageId: unitId });
  };

  /** Send an item onward by route probability; leftover probability means the item exits. */
  const route = (time: number, fromId: string, itemId: number) => {
    const u = rng();
    let acc = 0;
    for (const r of routesFrom.get(fromId) ?? []) {
      acc += r.probability;
      if (u < acc) {
        q.push({ time: time + (r.handoffDelayMinutes ?? 0), kind: 'enqueue', itemId, stageId: r.toId });
        return;
      }
    }
    const done = items.get(itemId)!;
    items.delete(itemId);
    wipStat.set(time, items.size);
    if (time >= from) exitsInWindow += 1;
    if (done.arrivedAt >= from) leadTimes.push(time - done.arrivedAt);
  };

  while (q.size > 0) {
    const ev = q.pop()!;
    const t = ev.time;
    if (t >= to) break; // measured window is half-open: [warm-up, end)

    if (ev.kind === 'arrival') {
      const id = nextItem++;
      items.set(id, { arrivedAt: t, visits: new Map() });
      wipStat.set(t, items.size);
      log(t, id, config.entryUnitId, 'arrive');
      q.push({ time: t, kind: 'enqueue', itemId: id, stageId: config.entryUnitId });
      const next = t + interArrival();
      if (next < to) q.push({ time: next, kind: 'arrival', itemId: 0, stageId: '' });
      continue;
    }

    const s = state.get(ev.stageId)!;
    const stage = stageById.get(ev.stageId)!;
    const item = items.get(ev.itemId)!;

    if (ev.kind === 'enqueue') {
      item.visits.set(ev.stageId, (item.visits.get(ev.stageId) ?? 0) + 1);
      if (s.busy < stage.capacity) startService(t, ev.stageId, ev.itemId);
      else {
        s.queue.push(ev.itemId);
        s.queueStat.set(t, s.queue.length);
      }
      continue;
    }

    // finish
    s.busy -= 1;
    s.busyStat.set(t, s.busy);
    if (t >= from) s.completed += 1;
    log(t, ev.itemId, ev.stageId, 'finish');

    if (rng() < stage.reworkProbability) {
      if ((item.visits.get(ev.stageId) ?? 0) < config.maxVisitsPerStage) {
        log(t, ev.itemId, ev.stageId, 'rework');
        q.push({ time: t, kind: 'enqueue', itemId: ev.itemId, stageId: ev.stageId });
      } else {
        reworkCapHits += 1;
        route(t, ev.stageId, ev.itemId);
      }
    } else {
      route(t, ev.stageId, ev.itemId);
    }

    const waiting = s.queue.shift();
    if (waiting !== undefined) {
      s.queueStat.set(t, s.queue.length);
      startService(t, ev.stageId, waiting);
    }

  }

  // close the step functions at the end of the window
  for (const s of state.values()) { s.queueStat.set(to, s.queue.length); s.busyStat.set(to, s.busy); }
  wipStat.set(to, items.size);

  const sorted = [...leadTimes].sort((a, b) => a - b);
  const mean = sorted.length ? sorted.reduce((a, b) => a + b, 0) / sorted.length : 0;
  const stages = config.stages.map(st => {
    const s = state.get(st.unitId)!;
    return {
      unitId: st.unitId,
      label: st.label ?? st.unitId,
      utilization: s.busyStat.area / (st.capacity * window),
      meanQueue: s.queueStat.area / window,
      maxQueue: s.queueStat.max,
      completed: s.completed,
    };
  });

  const warnings: string[] = [];
  for (const st of stages) {
    if (st.utilization >= 0.95) {
      warnings.push(`${st.label} is busy ${Math.round(st.utilization * 100)}% of the time. Its queue may not settle within the run, so results depend strongly on run length (finite-horizon bias).`);
    }
  }
  if (items.size > Math.max(5, 0.2 * exitsInWindow)) {
    warnings.push(`${items.size} items were still in progress at the end — work is piling up faster than it is finished. Lead times of unfinished items are not included.`);
  }
  if (reworkCapHits > 0) {
    warnings.push(`${reworkCapHits} item(s) hit the rework cap of ${config.maxVisitsPerStage} visits and were passed on anyway.`);
  }
  if (sorted.length < 30) {
    warnings.push(`Only ${sorted.length} items completed in the measured window; statistics are unreliable. Run longer or increase arrivals.`);
  }

  return {
    engineVersion: ENGINE_VERSION,
    seed: config.seed,
    completedItems: sorted.length,
    throughputPerDay: exitsInWindow / (window / MINUTES_PER_DAY),
    leadTime: { mean, p50: percentile(sorted, 50), p90: percentile(sorted, 90) },
    meanWip: wipStat.area / window,
    wipAtEnd: items.size,
    stages,
    eventsSample: events,
    warnings,
  };
}
