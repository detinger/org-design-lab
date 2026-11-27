/**
 * Studio model — deliberately small. An organisation is a tree of units (groups, teams, roles),
 * a list of accountabilities with owners, and the dependencies between units. A design document
 * holds several scenarios of that organisation (the first is "Current") so they can be compared.
 */

export type UnitKind = 'group' | 'team' | 'role';
export type TeamType = 'stream-aligned' | 'platform' | 'enabling' | 'complicated-subsystem';

export interface Unit {
  id: string;
  name: string;
  kind: UnitKind;
  /** Reporting line. Exactly one unit (the root) has null. */
  parentId: string | null;
  /** People in this unit itself (a group's own staff, a team's members, 1 for a role). Totals add descendants. */
  headcount: number;
  /** Optional Team Topologies tag for teams. */
  teamType?: TeamType;
  /** What the unit is for, in one line. */
  purpose?: string;
}

export interface Accountability {
  id: string;
  name: string;
  /** Units accountable for it. None = a gap, more than one = an overlap. */
  ownerIds: string[];
}

/**
 * How one unit depends on another.
 * - `waits-for`: the source cannot finish its work until the target acts (a ticket, an approval, a hand-off).
 * - `service`: the target offers something the source uses without asking (X-as-a-Service). `from` consumes, `to` provides.
 * - `collaboration`: the two work closely together for a while; `until` should say when it ends.
 */
export interface Dependency {
  id: string;
  from: string;
  to: string;
  kind: 'waits-for' | 'service' | 'collaboration';
  label?: string;
  until?: string;
}

export interface Scenario {
  id: string;
  name: string;
  units: Unit[];
  accountabilities: Accountability[];
  dependencies: Dependency[];
  notes?: string;
}

export interface StudioDoc {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  /** The case this design was started from, if any. */
  caseId?: string;
  /** scenarios[0] is the current organisation; the rest are proposals. */
  scenarios: Scenario[];
}

export const UNIT_KIND_LABEL: Record<UnitKind, string> = { group: 'Group', team: 'Team', role: 'Role' };
export const TEAM_TYPE_LABEL: Record<TeamType, string> = {
  'stream-aligned': 'Stream-aligned',
  platform: 'Platform',
  enabling: 'Enabling',
  'complicated-subsystem': 'Complicated subsystem',
};
export const DEPENDENCY_LABEL: Record<Dependency['kind'], string> = {
  'waits-for': 'Waits for',
  service: 'Uses as a service',
  collaboration: 'Collaborates with',
};

let counter = 0;
/** Short unique id; deterministic prefix keeps exported JSON readable. */
export function newId(prefix: string): string {
  counter = (counter + 1) % 1e6;
  const rand = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${rand}${counter.toString(36)}`;
}

export function rootOf(s: Scenario): Unit | undefined {
  return s.units.find(u => u.parentId === null);
}

export function childrenOf(s: Scenario, id: string): Unit[] {
  return s.units.filter(u => u.parentId === id);
}

/** All descendants of a unit (not including itself). */
export function descendantIds(s: Scenario, id: string): Set<string> {
  const out = new Set<string>();
  const stack = [id];
  while (stack.length) {
    const cur = stack.pop()!;
    for (const c of s.units) if (c.parentId === cur && !out.has(c.id)) { out.add(c.id); stack.push(c.id); }
  }
  return out;
}

/** People in a unit and everything below it. */
export function totalHeadcount(s: Scenario, id: string): number {
  const ids = [id, ...descendantIds(s, id)];
  return ids.reduce((sum, x) => sum + (s.units.find(u => u.id === x)?.headcount ?? 0), 0);
}

export function cloneScenario(s: Scenario, name: string): Scenario {
  return { ...structuredClone(s), id: newId('sc'), name };
}
