import type { OrganizationDocument } from './schema';
import { interactionModeOf, isService, isTeamLike, serviceOwners } from './topology';

/**
 * Educational cognitive-load PROXY. Every factor is a visible count from the model or an
 * explicit self-assessment; weights and the threshold are user-adjustable. It is not a
 * measurement of anyone's psychological load and never uses headcount.
 */

export type LoadFactor =
  | 'ownedServices'
  | 'domains'
  | 'blockingDependencies'
  | 'blockingRequestsIn'
  | 'collaborations'
  | 'consumersServed'
  | 'selfReportedExtraneous';

export const LOAD_FACTORS: Array<{ id: LoadFactor; label: string; explanation: string }> = [
  { id: 'ownedServices', label: 'Owned services', explanation: 'Services the team owns (`owns` relations).' },
  { id: 'domains', label: 'Distinct domains', explanation: 'Distinct `domain` metadata across owned services; switching domains is assumed costlier than adding a service in the same domain.' },
  { id: 'blockingDependencies', label: 'Blocking dependencies', explanation: 'Teams this team must wait for (team → team `depends-on`).' },
  { id: 'blockingRequestsIn', label: 'Requests it gates', explanation: 'Teams that must wait for this team.' },
  { id: 'collaborations', label: 'Active collaborations', explanation: 'Collaboration interactions — high-bandwidth by design.' },
  { id: 'consumersServed', label: 'Consumers served', explanation: 'Teams consuming this team X-as-a-Service; assumed cheaper per consumer than collaboration.' },
  { id: 'selfReportedExtraneous', label: 'Self-reported extraneous load', explanation: 'Team\'s own 0–100 estimate of extraneous load, counted in steps of 20. Absent if the team has not entered one.' },
];

export type LoadWeights = Record<LoadFactor, number>;

export const DEFAULT_LOAD_WEIGHTS: LoadWeights = {
  ownedServices: 1,
  domains: 2,
  blockingDependencies: 1,
  blockingRequestsIn: 1,
  collaborations: 1.5,
  consumersServed: 0.5,
  selfReportedExtraneous: 1,
};

export const DEFAULT_LOAD_THRESHOLD = 10;

export interface TeamLoad {
  teamId: string;
  factors: Record<LoadFactor, number>;
  score: number;
  topFactor: LoadFactor | null;
  hasSelfAssessment: boolean;
  /** over/under at every weight within ±sensitivity; otherwise borderline */
  status: 'over' | 'under' | 'borderline';
}

export function teamLoadFactors(doc: OrganizationDocument): Map<string, Record<LoadFactor, number>> {
  const owners = serviceOwners(doc);
  const unitById = new Map(doc.units.map(u => [u.id, u]));
  const result = new Map<string, Record<LoadFactor, number>>();

  for (const team of doc.units.filter(u => isTeamLike(u) && !isService(u))) {
    const owned = [...owners].filter(([, o]) => o.includes(team.id)).map(([sid]) => unitById.get(sid)!);
    const domains = new Set(owned.map(s => String(s.metadata?.['domain'] ?? s.id)));
    const rels = doc.relations;
    const isTeamDep = (a: string, b: string) => {
      const ua = unitById.get(a); const ub = unitById.get(b);
      return !!ua && !!ub && !isService(ua) && !isService(ub);
    };
    const extraneous = team.teamTopologies?.loadEstimate?.extraneous;

    result.set(team.id, {
      ownedServices: owned.length,
      domains: domains.size,
      blockingDependencies: rels.filter(r => r.kind === 'depends-on' && r.sourceId === team.id && isTeamDep(r.sourceId, r.targetId)).length,
      blockingRequestsIn: rels.filter(r => r.kind === 'depends-on' && r.targetId === team.id && isTeamDep(r.sourceId, r.targetId)).length,
      collaborations: rels.filter(r => interactionModeOf(r) === 'collaboration' && (r.sourceId === team.id || r.targetId === team.id)).length,
      consumersServed: rels.filter(r => interactionModeOf(r) === 'x-as-a-service' && r.sourceId === team.id).length,
      selfReportedExtraneous: extraneous === undefined ? 0 : extraneous / 20,
    });
  }
  return result;
}

function score(f: Record<LoadFactor, number>, w: LoadWeights, scale = 1): number {
  return LOAD_FACTORS.reduce((sum, { id }) => sum + f[id] * w[id] * scale, 0);
}

export function assessCognitiveLoad(
  doc: OrganizationDocument,
  weights: LoadWeights = DEFAULT_LOAD_WEIGHTS,
  threshold = DEFAULT_LOAD_THRESHOLD,
  sensitivity = 0.25,
): TeamLoad[] {
  const units = new Map(doc.units.map(u => [u.id, u]));
  return [...teamLoadFactors(doc)].map(([teamId, factors]): TeamLoad => {
    const s = score(factors, weights);
    const low = score(factors, weights, 1 - sensitivity);
    const high = score(factors, weights, 1 + sensitivity);
    let topFactor: LoadFactor | null = null;
    let topValue = 0;
    for (const { id } of LOAD_FACTORS) {
      const v = factors[id] * weights[id];
      if (v > topValue) { topValue = v; topFactor = id; }
    }
    return {
      teamId,
      factors,
      score: Math.round(s * 10) / 10,
      topFactor,
      hasSelfAssessment: units.get(teamId)?.teamTopologies?.loadEstimate !== undefined,
      status: low > threshold ? 'over' : high <= threshold ? 'under' : 'borderline',
    };
  }).sort((a, b) => b.score - a.score);
}
