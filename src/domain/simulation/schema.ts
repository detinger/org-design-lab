import { z } from 'zod';

/** Bump when engine semantics change; reports carry it so results can be traced to an engine. */
export const ENGINE_VERSION = '1.0.0';

/** The simulation clock counts working minutes; a working day is 8 hours. */
export const MINUTES_PER_DAY = 8 * 60;

const ServiceTimeSchema = z.union([
  z.object({ kind: z.literal('constant'), min: z.number().positive() }),
  z.object({
    kind: z.literal('triangular'),
    min: z.number().positive(),
    mode: z.number().positive(),
    max: z.number().positive(),
  }).refine(t => t.min <= t.mode && t.mode <= t.max, 'triangular requires min ≤ mode ≤ max'),
]);

export const SimulationConfigSchema = z.object({
  id: z.string().min(1),
  seed: z.number().int().nonnegative(),
  /** Working minutes simulated, including warm-up */
  simulatedMinutes: z.number().positive(),
  /** Items arriving before this time are excluded from metrics */
  warmupMinutes: z.number().nonnegative(),
  arrivalModel: z.object({
    type: z.enum(['fixed', 'poisson']),
    ratePerHour: z.number().positive(),
  }),
  /** First stage every item enters */
  entryUnitId: z.string().min(1),
  stages: z.array(z.object({
    unitId: z.string().min(1),
    label: z.string().optional(),
    capacity: z.number().int().positive(),
    /** Minutes of work per visit */
    serviceTime: ServiceTimeSchema,
    reworkProbability: z.number().min(0).max(1),
  })).min(1),
  routes: z.array(z.object({
    fromId: z.string().min(1),
    toId: z.string().min(1),
    probability: z.number().min(0).max(1),
    /** Waiting time added when work crosses this route (e.g. a hand-off between teams), minutes */
    handoffDelayMinutes: z.number().nonnegative().optional(),
  })),
  /** Safety cap on visits to any one stage per item (rework loops) */
  maxVisitsPerStage: z.number().int().positive().default(10),
  assumptions: z.array(z.string()),
}).superRefine((c, ctx) => {
  const ids = new Set(c.stages.map(s => s.unitId));
  if (ids.size !== c.stages.length) ctx.addIssue({ code: 'custom', message: 'stage unitIds must be unique' });
  if (!ids.has(c.entryUnitId)) ctx.addIssue({ code: 'custom', message: `entry stage "${c.entryUnitId}" does not exist` });
  if (c.warmupMinutes >= c.simulatedMinutes) ctx.addIssue({ code: 'custom', message: 'warm-up must be shorter than the run' });
  const out = new Map<string, number>();
  for (const r of c.routes) {
    if (!ids.has(r.fromId) || !ids.has(r.toId)) ctx.addIssue({ code: 'custom', message: `route ${r.fromId} → ${r.toId} references an unknown stage` });
    out.set(r.fromId, (out.get(r.fromId) ?? 0) + r.probability);
  }
  for (const [from, sum] of out) {
    if (sum > 1 + 1e-9) ctx.addIssue({ code: 'custom', message: `route probabilities from "${from}" sum to ${sum.toFixed(3)} (> 1)` });
  }
});

export type SimulationConfig = z.input<typeof SimulationConfigSchema>;
export type ValidSimulationConfig = z.output<typeof SimulationConfigSchema>;

export interface StageResult {
  unitId: string;
  label: string;
  /** Busy server-time ÷ (capacity × measured window) */
  utilization: number;
  /** Time-weighted mean number waiting (excludes items in service) */
  meanQueue: number;
  maxQueue: number;
  completed: number;
}

export interface SimulationEvent {
  time: number;
  itemId: string;
  unitId: string;
  kind: 'arrive' | 'start' | 'finish' | 'rework';
}

export interface SimulationResult {
  engineVersion: string;
  seed: number;
  /** Items that arrived after warm-up and finished before the end */
  completedItems: number;
  throughputPerDay: number;
  /** Lead time in working minutes, arrival → exit */
  leadTime: { mean: number; p50: number; p90: number };
  /** Time-weighted mean items in the system during the measured window */
  meanWip: number;
  /** Items still in the system when the run ended */
  wipAtEnd: number;
  stages: StageResult[];
  eventsSample: SimulationEvent[];
  warnings: string[];
}
