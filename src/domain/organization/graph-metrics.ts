import type { OrganizationDocument } from './schema';
import { interactionModeOf, isService, isTeamLike } from './topology';

/** PLAN §6.2 metric contract: every number states where it comes from and how it was derived. */
export interface MetricObservation {
  id: string;
  label: string;
  value: number;
  unit: 'days' | 'hours' | 'count' | 'ratio' | 'percent' | 'items/day';
  origin: 'input' | 'computed' | 'simulated' | 'observed';
  derivation?: string;
  betterDirection?: 'up' | 'down' | 'context-dependent';
  /** Ids of entities the metric points at (e.g. broker teams) */
  entityIds?: string[];
}

/** Undirected team graph from team interactions and team → team dependencies. */
function teamGraph(doc: OrganizationDocument) {
  const teams = doc.units.filter(u => isTeamLike(u) && !isService(u)).map(u => u.id);
  const ids = new Set(teams);
  const adj = new Map(teams.map(t => [t, new Set<string>()]));
  for (const r of doc.relations) {
    const coordination = interactionModeOf(r) !== undefined || r.kind === 'depends-on';
    if (!coordination || !ids.has(r.sourceId) || !ids.has(r.targetId) || r.sourceId === r.targetId) continue;
    adj.get(r.sourceId)!.add(r.targetId);
    adj.get(r.targetId)!.add(r.sourceId);
  }
  return { teams, adj };
}

function components(teams: string[], adj: Map<string, Set<string>>): number {
  const seen = new Set<string>();
  let count = 0;
  for (const t of teams) {
    if (seen.has(t)) continue;
    count += 1;
    const stack = [t];
    seen.add(t);
    while (stack.length) for (const n of adj.get(stack.pop()!)!) if (!seen.has(n)) { seen.add(n); stack.push(n); }
  }
  return count;
}

/** Articulation points (Tarjan): teams whose removal disconnects others — coordination brokers. */
function articulationPoints(teams: string[], adj: Map<string, Set<string>>): string[] {
  const disc = new Map<string, number>(), low = new Map<string, number>();
  const result = new Set<string>();
  let time = 0;
  const dfs = (u: string, parent: string | null) => {
    disc.set(u, time); low.set(u, time); time += 1;
    let children = 0;
    for (const v of adj.get(u)!) {
      if (!disc.has(v)) {
        children += 1;
        dfs(v, u);
        low.set(u, Math.min(low.get(u)!, low.get(v)!));
        if (parent !== null && low.get(v)! >= disc.get(u)!) result.add(u);
      } else if (v !== parent) {
        low.set(u, Math.min(low.get(u)!, disc.get(v)!));
      }
    }
    if (parent === null && children > 1) result.add(u);
  };
  for (const t of teams) if (!disc.has(t)) dfs(t, null);
  return teams.filter(t => result.has(t));
}

/** Longest chain of blocking team → team dependencies (cycles are cut). */
function longestBlockingChain(doc: OrganizationDocument): number {
  const units = new Map(doc.units.map(u => [u.id, u]));
  const out = new Map<string, string[]>();
  for (const r of doc.relations) {
    const a = units.get(r.sourceId), b = units.get(r.targetId);
    if (r.kind !== 'depends-on' || !a || !b || isService(a) || isService(b)) continue;
    out.set(a.id, [...(out.get(a.id) ?? []), b.id]);
  }
  const memo = new Map<string, number>();
  const visiting = new Set<string>();
  const depth = (n: string): number => {
    if (memo.has(n)) return memo.get(n)!;
    if (visiting.has(n)) return 0;
    visiting.add(n);
    const d = Math.max(0, ...(out.get(n) ?? []).map(m => 1 + depth(m)));
    visiting.delete(n);
    memo.set(n, d);
    return d;
  };
  return Math.max(0, ...[...out.keys()].map(depth));
}

export function graphMetrics(doc: OrganizationDocument): MetricObservation[] {
  const { teams, adj } = teamGraph(doc);
  const degrees = teams.map(t => adj.get(t)!.size);
  const edges = degrees.reduce((a, b) => a + b, 0) / 2;
  const meanDegree = teams.length ? (2 * edges) / teams.length : 0;
  const maxDegree = Math.max(0, ...degrees);
  const brokers = articulationPoints(teams, adj);
  const possible = (teams.length * (teams.length - 1)) / 2;

  return [
    { id: 'teams', label: 'Teams', value: teams.length, unit: 'count', origin: 'computed', derivation: 'Units of a team-like kind or with a Team Topologies type' },
    { id: 'coordination-links', label: 'Team coordination links', value: edges, unit: 'count', origin: 'computed', derivation: 'Distinct team pairs connected by an interaction or a blocking dependency', betterDirection: 'context-dependent' },
    { id: 'density', label: 'Coordination density', value: possible ? edges / possible : 0, unit: 'ratio', origin: 'computed', derivation: 'Links ÷ possible team pairs', betterDirection: 'context-dependent' },
    { id: 'degree-concentration', label: 'Link concentration', value: meanDegree ? maxDegree / meanDegree : 0, unit: 'ratio', origin: 'computed', derivation: 'Most-connected team\'s links ÷ average links per team (1 = evenly spread)', betterDirection: 'context-dependent' },
    { id: 'components', label: 'Disconnected team groups', value: components(teams, adj), unit: 'count', origin: 'computed', derivation: 'Connected components of the team coordination graph', betterDirection: 'context-dependent' },
    { id: 'brokers', label: 'Broker teams', value: brokers.length, unit: 'count', origin: 'computed', derivation: 'Teams whose removal would disconnect other teams (articulation points)', betterDirection: 'context-dependent', entityIds: brokers },
    { id: 'blocking-chain', label: 'Longest blocking chain', value: longestBlockingChain(doc), unit: 'count', origin: 'computed', derivation: 'Most consecutive team → team "waits for" dependencies', betterDirection: 'down' },
  ];
}
