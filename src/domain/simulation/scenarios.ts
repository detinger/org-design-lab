import type { OrganizationDocument } from '@/domain/organization/schema';
import { isService, serviceOwners } from '@/domain/organization/topology';
import type { SimulationConfig } from './schema';

const H = 60;

/** Triangular spread around a mean: min 0.6·m, mode 0.9·m, max 1.5·m → mean exactly m. */
function spread(meanHours: number) {
  const m = meanHours * H;
  return { kind: 'triangular' as const, min: 0.6 * m, mode: 0.9 * m, max: 1.5 * m };
}

// ─── Generic delivery pipeline (TOC lab, AI bottleneck migration) ────────────

export interface PipelineStage {
  id: string;
  label: string;
  capacity: number;
  meanHours: number;
  reworkProbability: number;
}

export interface PipelineParams {
  arrivalsPerDay: number;
  stages: PipelineStage[];
  /** Working days simulated after warm-up */
  days: number;
  seed: number;
}

export function pipelineConfig(id: string, p: PipelineParams, assumptions: string[]): SimulationConfig {
  return {
    id,
    seed: p.seed,
    warmupMinutes: 10 * 8 * H,
    simulatedMinutes: (10 + p.days) * 8 * H,
    arrivalModel: { type: 'poisson', ratePerHour: p.arrivalsPerDay / 8 },
    entryUnitId: p.stages[0]!.id,
    stages: p.stages.map(s => ({
      unitId: s.id, label: s.label, capacity: s.capacity,
      serviceTime: spread(s.meanHours), reworkProbability: s.reworkProbability,
    })),
    routes: p.stages.slice(1).map((s, i) => ({ fromId: p.stages[i]!.id, toId: s.id, probability: 1 })),
    assumptions: [
      'Work items arrive at random (Poisson) at the stated average rate and pass every stage in order.',
      'Each stage works first-in, first-out; capacity = changes it can work on at the same time.',
      'Work time per stage varies (triangular, 0.6×–1.5× the mean, averaging exactly the mean).',
      'Reworked items return to the back of the same stage\'s queue.',
      'A working day is 8 hours; the first 10 days are a warm-up and are excluded from results.',
      ...assumptions,
    ],
  };
}

export const TOC_DEFAULT: PipelineParams = {
  arrivalsPerDay: 3,
  days: 60,
  seed: 12345,
  stages: [
    { id: 'refine', label: 'Refinement', capacity: 1, meanHours: 2, reworkProbability: 0 },
    { id: 'dev', label: 'Development', capacity: 4, meanHours: 8, reworkProbability: 0 },
    { id: 'review', label: 'Code review', capacity: 1, meanHours: 2, reworkProbability: 0 },
    { id: 'test', label: 'Testing', capacity: 1, meanHours: 2.7, reworkProbability: 0.1 },
    { id: 'release', label: 'Release', capacity: 1, meanHours: 0.5, reworkProbability: 0 },
  ],
};

export interface AiParams {
  /** 0–0.9: share of coding time removed by AI assistance */
  codingSpeedup: number;
  /** −0.5–1: relative change in review time per change (AI-generated code may take longer to review) */
  reviewTimeChange: number;
  testReworkProbability: number;
  seed: number;
}

export const AI_DEFAULT: AiParams = { codingSpeedup: 0, reviewTimeChange: 0, testReworkProbability: 0.1, seed: 12345 };

export function aiPipeline(p: AiParams): PipelineParams {
  return {
    arrivalsPerDay: 2.8,
    days: 60,
    seed: p.seed,
    stages: [
      { id: 'dev', label: 'Coding', capacity: 3, meanHours: 10 * (1 - p.codingSpeedup), reworkProbability: 0 },
      { id: 'review', label: 'Code review', capacity: 1, meanHours: 2.5 * (1 + p.reviewTimeChange), reworkProbability: 0 },
      { id: 'test', label: 'Testing', capacity: 1, meanHours: 2.4, reworkProbability: p.testReworkProbability },
      { id: 'release', label: 'Release', capacity: 1, meanHours: 0.5, reworkProbability: 0 },
    ],
  };
}

export function aiConfig(id: string, p: AiParams): SimulationConfig {
  return pipelineConfig(id, aiPipeline(p), [
    `AI assistance removes ${Math.round(p.codingSpeedup * 100)}% of coding time; review time changes by ${Math.round(p.reviewTimeChange * 100)}%.`,
    'Review, testing and release capacity are unchanged — only the parameters shown differ.',
    'Demand is fixed; in practice faster coding often attracts more demand, which this model ignores.',
  ]);
}

// ─── Value stream from an organization model ─────────────────────────────────

export interface ValueStreamSimParams {
  arrivalsPerDay: number;
  /** Hours of build work per service touched by a change */
  workPerServiceHours: number;
  /** Hours of design, testing, review and release work per change, wherever it is done */
  gateWorkHours: number;
  /** Waiting time each time work passes to another team */
  handoffDelayHours: number;
  /** Changes for this stream each team can work on at once (same for every team) */
  teamCapacity: number;
  days: number;
  seed: number;
}

export const VALUE_STREAM_DEFAULT: ValueStreamSimParams = {
  arrivalsPerDay: 0.5,
  workPerServiceHours: 6,
  gateWorkHours: 20,
  handoffDelayHours: 8,
  teamCapacity: 2,
  days: 120,
  seed: 12345,
};

export interface ValueStreamPath {
  teams: Array<{ id: string; name: string; serviceCount: number; role: 'owner' | 'gate'; hours: number }>;
  totalWorkHours: number;
}

/**
 * Teams a change passes through: owners of the stream's services (in service order), then teams
 * they wait for (team → team `depends-on`, breadth-first). Gate work is split evenly across gate
 * teams; if there are none it is absorbed by the owning teams in proportion to services owned.
 * Total work per change is therefore identical for any design of the same stream.
 */
export function valueStreamPath(doc: OrganizationDocument, valueStreamId: string, p: ValueStreamSimParams): ValueStreamPath {
  const vs = doc.valueStreams.find(v => v.id === valueStreamId);
  if (!vs) throw new Error(`Unknown value stream ${valueStreamId}`);
  const owners = serviceOwners(doc);
  const unitById = new Map(doc.units.map(u => [u.id, u]));

  const ownerCount = new Map<string, number>();
  for (const sid of vs.serviceIds ?? []) {
    const owner = owners.get(sid)?.[0];
    if (owner) ownerCount.set(owner, (ownerCount.get(owner) ?? 0) + 1);
  }
  const ownerIds = [...ownerCount.keys()];

  const gates: string[] = [];
  const seen = new Set(ownerIds);
  const queue = [...ownerIds];
  while (queue.length > 0) {
    const t = queue.shift()!;
    for (const r of doc.relations) {
      if (r.kind !== 'depends-on' || r.sourceId !== t || seen.has(r.targetId)) continue;
      const target = unitById.get(r.targetId);
      if (!target || isService(target)) continue;
      seen.add(r.targetId);
      gates.push(r.targetId);
      queue.push(r.targetId);
    }
  }

  const ownedOnPath = [...ownerCount.values()].reduce((a, b) => a + b, 0);
  const teams: ValueStreamPath['teams'] = [
    ...ownerIds.map(id => {
      const n = ownerCount.get(id)!;
      const absorbed = gates.length === 0 ? p.gateWorkHours * (n / ownedOnPath) : 0;
      return { id, name: unitById.get(id)?.name ?? id, serviceCount: n, role: 'owner' as const, hours: n * p.workPerServiceHours + absorbed };
    }),
    ...gates.map(id => ({ id, name: unitById.get(id)?.name ?? id, serviceCount: 0, role: 'gate' as const, hours: p.gateWorkHours / gates.length })),
  ];
  return { teams, totalWorkHours: teams.reduce((a, t) => a + t.hours, 0) };
}

export function valueStreamConfig(doc: OrganizationDocument, valueStreamId: string, p: ValueStreamSimParams): SimulationConfig {
  const path = valueStreamPath(doc, valueStreamId, p);
  const vsName = doc.valueStreams.find(v => v.id === valueStreamId)?.name ?? valueStreamId;
  return {
    id: `${doc.id}:${valueStreamId}`,
    seed: p.seed,
    warmupMinutes: 10 * 8 * H,
    simulatedMinutes: (10 + p.days) * 8 * H,
    arrivalModel: { type: 'poisson', ratePerHour: p.arrivalsPerDay / 8 },
    entryUnitId: path.teams[0]!.id,
    stages: path.teams.map(t => ({
      unitId: t.id, label: t.name, capacity: p.teamCapacity,
      serviceTime: spread(t.hours), reworkProbability: 0,
    })),
    routes: path.teams.slice(1).map((t, i) => ({
      fromId: path.teams[i]!.id, toId: t.id, probability: 1, handoffDelayMinutes: p.handoffDelayHours * H,
    })),
    assumptions: [
      `"${vsName}": every change passes through ${path.teams.length} team(s) in sequence (${path.teams.map(t => t.name).join(' → ')}).`,
      `Total work per change is ${path.totalWorkHours} hours in every design: ${p.workPerServiceHours} h per service touched plus ${p.gateWorkHours} h of design, testing, review and release work.`,
      'Gate work is split evenly across gate teams; without gate teams it is done by the owning teams, in proportion to services owned.',
      `Each team can work on ${p.teamCapacity} change(s) for this stream at once, in every design — headcount is not used.`,
      `Each hand-off between teams adds ${p.handoffDelayHours} h of waiting (queues for meetings, tickets, context transfer).`,
      'Only this stream\'s demand is simulated; other work the same teams do is ignored.',
      'Work items arrive at random (Poisson); work time varies 0.6×–1.5× around the mean. A working day is 8 hours; the first 10 days are warm-up.',
    ],
  };
}
