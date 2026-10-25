import type { InteractionMode, OrganizationDocument, OrgRelation, OrgUnit } from './schema';

/**
 * Pure socio-technical analysis over the canonical model.
 *
 * Conventions (shown to learners in the Studio legend):
 * - `owns`              team → service      ownership
 * - `depends-on`        service → service   technical dependency
 * - `depends-on`        team → team         blocking hand-off in delivery (e.g. "QA must test")
 * - `collaborates-with` team — team         Team Topologies collaboration
 * - `provides-service`  team → team         Team Topologies X-as-a-Service (provider → consumer)
 * - `facilitates`       team → team         Team Topologies facilitating
 */

const TEAM_KINDS = new Set<OrgUnit['kind']>(['team', 'crew', 'platform-group', 'ai-agent', 'external-partner']);

export function isService(u: OrgUnit): boolean {
  return u.kind === 'service';
}

export function isTeamLike(u: OrgUnit): boolean {
  return TEAM_KINDS.has(u.kind) || u.teamTopologies !== undefined;
}

const MODE_BY_KIND: Partial<Record<OrgRelation['kind'], InteractionMode>> = {
  'collaborates-with': 'collaboration',
  'provides-service': 'x-as-a-service',
  facilitates: 'facilitating',
};

export const KIND_BY_MODE: Record<InteractionMode, OrgRelation['kind']> = {
  collaboration: 'collaborates-with',
  'x-as-a-service': 'provides-service',
  facilitating: 'facilitates',
};

/** Team Topologies interaction mode of a relation, or undefined if it is not a team interaction. */
export function interactionModeOf(r: OrgRelation): InteractionMode | undefined {
  return r.interactionMode ?? MODE_BY_KIND[r.kind];
}

function unitMap(doc: OrganizationDocument): Map<string, OrgUnit> {
  return new Map(doc.units.map(u => [u.id, u]));
}

/** serviceId → owning unit ids (from `owns` relations whose target is a service). */
export function serviceOwners(doc: OrganizationDocument): Map<string, string[]> {
  const units = unitMap(doc);
  const owners = new Map<string, string[]>();
  for (const u of doc.units) if (isService(u)) owners.set(u.id, []);
  for (const r of doc.relations) {
    if (r.kind !== 'owns') continue;
    const target = units.get(r.targetId);
    if (!target || !isService(target)) continue;
    owners.get(r.targetId)!.push(r.sourceId);
  }
  return owners;
}

/** All team interactions between two units, in either direction. */
export function interactionsBetween(doc: OrganizationDocument, a: string, b: string): OrgRelation[] {
  return doc.relations.filter(r =>
    interactionModeOf(r) !== undefined &&
    ((r.sourceId === a && r.targetId === b) || (r.sourceId === b && r.targetId === a)),
  );
}

export interface CrossTeamDependency {
  relationId: string;
  fromServiceId: string;
  toServiceId: string;
  fromTeamIds: string[];
  toTeamIds: string[];
  /** True when every owner pair has at least one Team Topologies interaction */
  supported: boolean;
  modes: InteractionMode[];
}

export interface ConwayReport {
  serviceCount: number;
  unownedServiceIds: string[];
  sharedServiceIds: string[];
  crossTeamDependencies: CrossTeamDependency[];
  unsupported: CrossTeamDependency[];
  /**
   * Share of required team-pair coordination that is backed by an interaction
   * (socio-technical congruence in the sense of Cataldo et al.). null when no
   * cross-team dependencies exist.
   */
  congruence: number | null;
  /** Interactions between teams that share no service dependency — not necessarily wrong. */
  interactionsWithoutDependencyIds: string[];
}

export function analyzeConway(doc: OrganizationDocument): ConwayReport {
  const units = unitMap(doc);
  const owners = serviceOwners(doc);
  const unownedServiceIds = [...owners].filter(([, o]) => o.length === 0).map(([id]) => id);
  const sharedServiceIds = [...owners].filter(([, o]) => o.length > 1).map(([id]) => id);

  const crossTeamDependencies: CrossTeamDependency[] = [];
  const dependentPairs = new Set<string>();
  const pairKey = (a: string, b: string) => [a, b].sort().join('|');

  for (const r of doc.relations) {
    if (r.kind !== 'depends-on') continue;
    const from = units.get(r.sourceId);
    const to = units.get(r.targetId);
    if (!from || !to || !isService(from) || !isService(to)) continue;
    const fromTeams = owners.get(from.id) ?? [];
    const toTeams = owners.get(to.id) ?? [];
    if (fromTeams.length === 0 || toTeams.length === 0) continue;
    if (fromTeams.some(t => toTeams.includes(t))) continue; // same team owns both sides

    let supported = true;
    const modes = new Set<InteractionMode>();
    for (const a of fromTeams) {
      for (const b of toTeams) {
        dependentPairs.add(pairKey(a, b));
        const found = interactionsBetween(doc, a, b);
        if (found.length === 0) supported = false;
        for (const f of found) modes.add(interactionModeOf(f)!);
      }
    }
    crossTeamDependencies.push({
      relationId: r.id,
      fromServiceId: from.id,
      toServiceId: to.id,
      fromTeamIds: fromTeams,
      toTeamIds: toTeams,
      supported,
      modes: [...modes],
    });
  }

  const interactionsWithoutDependencyIds = doc.relations
    .filter(r => interactionModeOf(r) !== undefined && interactionModeOf(r) !== 'facilitating')
    .filter(r => !dependentPairs.has(pairKey(r.sourceId, r.targetId)))
    .map(r => r.id);

  const unsupported = crossTeamDependencies.filter(d => !d.supported);
  return {
    serviceCount: owners.size,
    unownedServiceIds,
    sharedServiceIds,
    crossTeamDependencies,
    unsupported,
    congruence: crossTeamDependencies.length === 0
      ? null
      : (crossTeamDependencies.length - unsupported.length) / crossTeamDependencies.length,
    interactionsWithoutDependencyIds,
  };
}

export interface ValueStreamFlow {
  valueStreamId: string;
  name: string;
  /** Teams that must act for a typical change: service owners plus their blocking team dependencies */
  teamIds: string[];
  handoffs: number;
  unownedServiceIds: string[];
}

/**
 * Teams on the delivery path of a value stream. A team → team `depends-on` relation is
 * treated as a blocking hand-off and followed transitively; X-as-a-Service and facilitating
 * relations are not hand-offs, because the consuming team can proceed on its own.
 */
export function analyzeValueStreams(doc: OrganizationDocument): ValueStreamFlow[] {
  const units = unitMap(doc);
  const owners = serviceOwners(doc);
  const blocking = new Map<string, string[]>();
  for (const r of doc.relations) {
    if (r.kind !== 'depends-on') continue;
    const a = units.get(r.sourceId);
    const b = units.get(r.targetId);
    if (!a || !b || isService(a) || isService(b)) continue;
    blocking.set(a.id, [...(blocking.get(a.id) ?? []), b.id]);
  }

  return doc.valueStreams
    .filter(vs => (vs.serviceIds?.length ?? 0) > 0)
    .map(vs => {
      const teams = new Set<string>();
      const unowned: string[] = [];
      for (const sid of vs.serviceIds ?? []) {
        const o = owners.get(sid) ?? [];
        if (o.length === 0) unowned.push(sid);
        o.forEach(t => teams.add(t));
      }
      const queue = [...teams];
      while (queue.length > 0) {
        const t = queue.shift()!;
        for (const next of blocking.get(t) ?? []) {
          if (!teams.has(next)) { teams.add(next); queue.push(next); }
        }
      }
      return {
        valueStreamId: vs.id,
        name: vs.name,
        teamIds: [...teams],
        handoffs: Math.max(0, teams.size - 1),
        unownedServiceIds: unowned,
      };
    });
}
