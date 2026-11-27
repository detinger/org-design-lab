import { DEPENDENCY_LABEL, TEAM_TYPE_LABEL, UNIT_KIND_LABEL, type Scenario } from './model';
import { metrics, type Metrics } from './insights';

/**
 * What changes between two scenarios of the same organisation — the "change plan". Units are matched by id,
 * so a renamed or moved team is one change, not a removal plus an addition.
 */

export interface Change {
  id: string;
  area: 'structure' | 'accountability' | 'dependency';
  kind: 'added' | 'removed' | 'changed' | 'moved';
  text: string;
}

export function diffScenarios(a: Scenario, b: Scenario): Change[] {
  const out: Change[] = [];
  const nameIn = (s: Scenario, id: string | null) => (id ? s.units.find(u => u.id === id)?.name ?? '—' : '—');
  const aUnits = new Map(a.units.map(u => [u.id, u]));
  const bUnits = new Map(b.units.map(u => [u.id, u]));

  for (const u of b.units) {
    const before = aUnits.get(u.id);
    if (!before) {
      out.push({ id: `u+${u.id}`, area: 'structure', kind: 'added', text: `New ${UNIT_KIND_LABEL[u.kind].toLowerCase()} “${u.name}” under ${nameIn(b, u.parentId)}${u.headcount ? ` (${u.headcount} people)` : ''}.` });
      continue;
    }
    if (before.parentId !== u.parentId) out.push({ id: `um${u.id}`, area: 'structure', kind: 'moved', text: `“${u.name}” moves from ${nameIn(a, before.parentId)} to ${nameIn(b, u.parentId)}.` });
    const edits: string[] = [];
    if (before.name !== u.name) edits.push(`renamed from “${before.name}”`);
    if (before.kind !== u.kind) edits.push(`${UNIT_KIND_LABEL[before.kind].toLowerCase()} → ${UNIT_KIND_LABEL[u.kind].toLowerCase()}`);
    if (before.headcount !== u.headcount) edits.push(`headcount ${before.headcount} → ${u.headcount}`);
    if (before.teamType !== u.teamType) edits.push(`type ${before.teamType ? TEAM_TYPE_LABEL[before.teamType] : 'none'} → ${u.teamType ? TEAM_TYPE_LABEL[u.teamType] : 'none'}`);
    if (edits.length) out.push({ id: `u~${u.id}`, area: 'structure', kind: 'changed', text: `“${u.name}”: ${edits.join('; ')}.` });
  }
  for (const u of a.units) if (!bUnits.has(u.id)) out.push({ id: `u-${u.id}`, area: 'structure', kind: 'removed', text: `“${u.name}” is removed${u.headcount ? ` (${u.headcount} people to place)` : ''}.` });

  const aAcc = new Map(a.accountabilities.map(x => [x.id, x]));
  const bAcc = new Map(b.accountabilities.map(x => [x.id, x]));
  const owners = (s: Scenario, ids: string[]) => (ids.length ? ids.map(id => nameIn(s, id)).join(', ') : 'nobody');
  for (const x of b.accountabilities) {
    const before = aAcc.get(x.id);
    if (!before) { out.push({ id: `a+${x.id}`, area: 'accountability', kind: 'added', text: `New accountability “${x.name}”, owned by ${owners(b, x.ownerIds)}.` }); continue; }
    const was = [...before.ownerIds].sort().join(), now = [...x.ownerIds].sort().join();
    if (was !== now) out.push({ id: `a~${x.id}`, area: 'accountability', kind: 'changed', text: `“${x.name}”: ${owners(a, before.ownerIds)} → ${owners(b, x.ownerIds)}.` });
  }
  for (const x of a.accountabilities) if (!bAcc.has(x.id)) out.push({ id: `a-${x.id}`, area: 'accountability', kind: 'removed', text: `Accountability “${x.name}” is dropped.` });

  const key = (d: { from: string; to: string }) => `${d.from}>${d.to}`;
  const aDep = new Map(a.dependencies.map(d => [key(d), d]));
  const bDep = new Map(b.dependencies.map(d => [key(d), d]));
  for (const d of b.dependencies) {
    const before = aDep.get(key(d));
    const pair = `${nameIn(b, d.from)} → ${nameIn(b, d.to)}`;
    if (!before) out.push({ id: `d+${key(d)}`, area: 'dependency', kind: 'added', text: `${pair}: ${DEPENDENCY_LABEL[d.kind].toLowerCase()}.` });
    else if (before.kind !== d.kind) out.push({ id: `d~${key(d)}`, area: 'dependency', kind: 'changed', text: `${pair}: ${DEPENDENCY_LABEL[before.kind].toLowerCase()} → ${DEPENDENCY_LABEL[d.kind].toLowerCase()}.` });
  }
  // Removed links are described with the proposal's names when the unit still exists (it may have been renamed).
  const latest = (id: string) => (bUnits.has(id) ? nameIn(b, id) : nameIn(a, id));
  for (const d of a.dependencies) if (!bDep.has(key(d))) out.push({ id: `d-${key(d)}`, area: 'dependency', kind: 'removed', text: `${latest(d.from)} no longer ${d.kind === 'waits-for' ? 'waits for' : d.kind === 'service' ? 'uses a service from' : 'collaborates with'} ${latest(d.to)}.` });

  return out;
}

export interface MetricRow { key: keyof Metrics | 'span'; label: string; a: number; b: number; /** Whether a lower number is the usual goal (for the arrow colour only; never a verdict). */ lowerIsSimpler: boolean }

export function compareMetrics(a: Scenario, b: Scenario): MetricRow[] {
  const ma = metrics(a), mb = metrics(b);
  return [
    { key: 'headcount', label: 'Headcount', a: ma.headcount, b: mb.headcount, lowerIsSimpler: false },
    { key: 'teams', label: 'Teams', a: ma.teams, b: mb.teams, lowerIsSimpler: false },
    { key: 'layers', label: 'Layers', a: ma.layers, b: mb.layers, lowerIsSimpler: true },
    { key: 'averageSpan', label: 'Average span', a: ma.averageSpan, b: mb.averageSpan, lowerIsSimpler: false },
    { key: 'waits', label: 'Waits between units', a: ma.waits, b: mb.waits, lowerIsSimpler: true },
    { key: 'longestWaitChain', label: 'Longest chain of waits', a: ma.longestWaitChain, b: mb.longestWaitChain, lowerIsSimpler: true },
    { key: 'accountabilityGaps', label: 'Accountability gaps', a: ma.accountabilityGaps, b: mb.accountabilityGaps, lowerIsSimpler: true },
    { key: 'accountabilityOverlaps', label: 'Accountability overlaps', a: ma.accountabilityOverlaps, b: mb.accountabilityOverlaps, lowerIsSimpler: true },
  ];
}
