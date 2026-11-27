import { childrenOf, rootOf, totalHeadcount, type Scenario, type Unit } from './model';

/**
 * Live structural metrics and findings for one scenario. Everything is computed from the model the learner
 * edited — no hidden scores. Each finding says why it matters and links to the concept behind it.
 */

export interface Metrics {
  headcount: number;
  groups: number;
  teams: number;
  roles: number;
  /** Levels from the top to the deepest unit (the top counts as 1). */
  layers: number;
  /** Average direct reports per unit that has any. Spans count units, not people. */
  averageSpan: number;
  widestSpan: { unitId: string; span: number } | null;
  /** Dependencies where one unit must wait for another. */
  waits: number;
  /** The longest chain of waits a piece of work can run into (number of waits). */
  longestWaitChain: number;
  accountabilityGaps: number;
  accountabilityOverlaps: number;
}

export interface Finding {
  id: string;
  level: 'problem' | 'warning' | 'note';
  title: string;
  detail: string;
  /** One line on why this matters. */
  why: string;
  conceptId: string;
  unitIds: string[];
}

export const SPAN_WIDE = 8;
export const LAYERS_DEEP = 5;
export const QUEUE_MIN_WAITERS = 3;

function depthOf(s: Scenario, unit: Unit): number {
  let d = 1;
  let cur: Unit | undefined = unit;
  const seen = new Set<string>();
  while (cur && cur.parentId !== null && !seen.has(cur.id)) {
    seen.add(cur.id);
    cur = s.units.find(u => u.id === cur!.parentId);
    d += 1;
  }
  return d;
}

/** Longest simple path along waits-for edges; also reports whether a cycle exists. */
export function waitChains(s: Scenario): { longest: string[]; cycle: string[] | null } {
  const next = new Map<string, string[]>();
  for (const d of s.dependencies) if (d.kind === 'waits-for') next.set(d.from, [...(next.get(d.from) ?? []), d.to]);
  let longest: string[] = [];
  let cycle: string[] | null = null;
  const walk = (path: string[]) => {
    const last = path[path.length - 1]!;
    const outs = next.get(last) ?? [];
    if (outs.length === 0 && path.length > longest.length) longest = [...path];
    for (const n of outs) {
      const at = path.indexOf(n);
      if (at >= 0) { if (!cycle) cycle = [...path.slice(at), n]; if (path.length > longest.length) longest = [...path]; continue; }
      walk([...path, n]);
    }
  };
  for (const start of next.keys()) walk([start]);
  return { longest, cycle };
}

export function metrics(s: Scenario): Metrics {
  const root = rootOf(s);
  const parents = s.units.filter(u => childrenOf(s, u.id).length > 0);
  const spans = parents.map(u => ({ unitId: u.id, span: childrenOf(s, u.id).length }));
  const widest = spans.reduce<Metrics['widestSpan']>((w, x) => (!w || x.span > w.span ? x : w), null);
  const chain = waitChains(s).longest;
  return {
    headcount: root ? totalHeadcount(s, root.id) : 0,
    groups: s.units.filter(u => u.kind === 'group').length,
    teams: s.units.filter(u => u.kind === 'team').length,
    roles: s.units.filter(u => u.kind === 'role').length,
    layers: s.units.reduce((m, u) => Math.max(m, depthOf(s, u)), 0),
    averageSpan: spans.length ? Math.round((spans.reduce((a, b) => a + b.span, 0) / spans.length) * 10) / 10 : 0,
    widestSpan: widest,
    waits: s.dependencies.filter(d => d.kind === 'waits-for').length,
    longestWaitChain: Math.max(0, chain.length - 1),
    accountabilityGaps: s.accountabilities.filter(a => a.ownerIds.length === 0).length,
    accountabilityOverlaps: s.accountabilities.filter(a => a.ownerIds.length > 1).length,
  };
}

export function findings(s: Scenario): Finding[] {
  const name = (id: string) => s.units.find(u => u.id === id)?.name ?? id;
  const out: Finding[] = [];

  for (const a of s.accountabilities) {
    if (a.ownerIds.length === 0) {
      out.push({ id: `gap:${a.id}`, level: 'problem', title: `Nobody is accountable for “${a.name}”`, detail: 'The work will happen by goodwill or not at all.', why: 'Unowned outcomes are where escalations and blame end up.', conceptId: 'decision-rights-raci', unitIds: [] });
    } else if (a.ownerIds.length > 1) {
      out.push({ id: `overlap:${a.id}`, level: 'warning', title: `“${a.name}” has ${a.ownerIds.length} owners`, detail: `${a.ownerIds.map(name).join(', ')} are all accountable.`, why: 'Shared accountability usually means nobody can decide alone, so decisions wait for a meeting.', conceptId: 'decision-rights-raci', unitIds: a.ownerIds });
    }
  }

  const { longest, cycle } = waitChains(s);
  if (cycle) {
    out.push({ id: 'cycle', level: 'problem', title: 'Units wait for each other in a loop', detail: cycle.map(name).join(' → '), why: 'A loop of waits means work can stall with every team waiting on another.', conceptId: 'toc-bottleneck', unitIds: [...new Set(cycle)] });
  }
  if (longest.length - 1 >= 3) {
    out.push({ id: 'chain', level: 'warning', title: `Work can queue ${longest.length - 1} times in a row`, detail: longest.map(name).join(' → '), why: 'Each wait is a queue; lead time grows with the number of hand-offs, not with the work itself.', conceptId: 'toc-bottleneck', unitIds: longest });
  }

  const waitersOf = new Map<string, string[]>();
  for (const d of s.dependencies) if (d.kind === 'waits-for') waitersOf.set(d.to, [...(waitersOf.get(d.to) ?? []), d.from]);
  for (const [unitId, waiters] of waitersOf) {
    if (waiters.length >= QUEUE_MIN_WAITERS) {
      out.push({ id: `queue:${unitId}`, level: 'warning', title: `${name(unitId)} is a queue for ${waiters.length} units`, detail: `${waiters.map(name).join(', ')} wait for it.`, why: 'A unit many others wait for is a likely constraint: adding capacity elsewhere will not speed things up.', conceptId: 'toc-bottleneck', unitIds: [unitId, ...waiters] });
    }
  }

  for (const u of s.units) {
    if (u.kind === 'team' && u.teamType === 'stream-aligned') {
      const waits = s.dependencies.filter(d => d.kind === 'waits-for' && d.from === u.id);
      if (waits.length >= 2) {
        out.push({ id: `stream:${u.id}`, level: 'warning', title: `${u.name} cannot finish its work alone`, detail: `It waits for ${waits.map(d => name(d.to)).join(' and ')}.`, why: 'A stream-aligned team should be able to deliver its changes with services, not hand-offs.', conceptId: 'team-topologies', unitIds: [u.id, ...waits.map(d => d.to)] });
      }
    }
  }

  for (const d of s.dependencies) {
    if (d.kind === 'collaboration' && !d.until) {
      out.push({ id: `collab:${d.id}`, level: 'note', title: `Open-ended collaboration: ${name(d.from)} and ${name(d.to)}`, detail: 'No end date is set.', why: 'Permanent collaboration often means a boundary is in the wrong place; set when it should end.', conceptId: 'team-topologies', unitIds: [d.from, d.to] });
    }
  }

  for (const u of s.units) {
    const span = childrenOf(s, u.id).length;
    if (span > SPAN_WIDE) {
      out.push({ id: `span:${u.id}`, level: 'warning', title: `${u.name} has ${span} direct reports`, detail: `Above ${SPAN_WIDE}, managers usually stop coaching and start triaging.`, why: 'Span of control trades layers against attention; a wide span is fine only when the work needs little coordination.', conceptId: 'administrative-principles-fayol', unitIds: [u.id] });
    } else if (span === 1 && u.parentId !== null && u.kind !== 'role') {
      out.push({ id: `thin:${u.id}`, level: 'note', title: `${u.name} has a single direct report`, detail: 'A layer with one report adds a hand-off without adding coordination.', why: 'Each layer is another place a decision can wait.', conceptId: 'administrative-principles-fayol', unitIds: [u.id] });
    }
  }

  const m = metrics(s);
  if (m.layers > LAYERS_DEEP) {
    out.push({ id: 'deep', level: 'note', title: `${m.layers} layers from top to bottom`, detail: 'Information has to pass through every layer in both directions.', why: 'Deep hierarchies slow escalation and filter what reaches the top.', conceptId: 'administrative-principles-fayol', unitIds: [] });
  }

  const order: Record<Finding['level'], number> = { problem: 0, warning: 1, note: 2 };
  return out.sort((a, b) => order[a.level] - order[b.level]);
}
