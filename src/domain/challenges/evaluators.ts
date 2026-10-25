import type { OrganizationDocument, TeamTopologiesType } from '@/domain/organization/schema';
import { analyzeConway, analyzeValueStreams, interactionModeOf, serviceOwners } from '@/domain/organization/topology';
import type { ChallengeDefinition, ChallengeGrade, CriterionResult } from './schema';

export interface EvalContext {
  doc: OrganizationDocument;
  /** Answers for non-graph challenges, e.g. selected relation ids */
  answers?: { selected?: string[] };
}

export interface EvalResult {
  achieved: boolean;
  feedback: string;
}

type Evaluator = (ctx: EvalContext, params: Record<string, unknown>) => EvalResult;

const nameOf = (doc: OrganizationDocument, id: string) => doc.units.find(u => u.id === id)?.name ?? id;
const names = (doc: OrganizationDocument, ids: string[]) => ids.map(id => nameOf(doc, id)).join(', ');

/** Allow-listed, pure evaluators. Feedback always describes the current model state. */
export const EVALUATORS: Record<string, Evaluator> = {
  valueStreamHandoffsAtMost({ doc }, p) {
    const vs = analyzeValueStreams(doc).find(v => v.valueStreamId === p['valueStreamId']);
    const max = Number(p['max']);
    if (!vs) return { achieved: false, feedback: 'The value stream is missing from the model.' };
    const achieved = vs.handoffs <= max;
    return {
      achieved,
      feedback: `"${vs.name}" involves ${vs.teamIds.length} team(s) — ${vs.handoffs} hand-off(s): ${names(doc, vs.teamIds)}. ${achieved ? 'Within' : 'Above'} the target of ${max}.`
        + (achieved ? '' : ' Look for blocking team → team dependencies and for services owned by different teams on this path.'),
    };
  },

  allServicesOwned({ doc }) {
    const { unownedServiceIds } = analyzeConway(doc);
    return unownedServiceIds.length === 0
      ? { achieved: true, feedback: 'Every service has an owning team.' }
      : { achieved: false, feedback: `Unowned: ${names(doc, unownedServiceIds)}. Someone must be accountable for each service.` };
  },

  specialistOwnsOnlyDomain({ doc }, p) {
    const serviceId = String(p['serviceId']);
    const domain = String(p['domain']);
    const owners = serviceOwners(doc);
    const o = owners.get(serviceId) ?? [];
    if (o.length === 0) return { achieved: false, feedback: `${nameOf(doc, serviceId)} has no owner — the specialist capability has been lost.` };
    const unitById = new Map(doc.units.map(u => [u.id, u]));
    const diluted = o.filter(teamId =>
      [...owners].some(([sid, ow]) => ow.includes(teamId) && unitById.get(sid)?.metadata?.['domain'] !== domain),
    );
    return diluted.length === 0
      ? { achieved: true, feedback: `${nameOf(doc, serviceId)} stays with a team focused on ${domain} (${names(doc, o)}).` }
      : { achieved: false, feedback: `${names(doc, diluted)} owns ${nameOf(doc, serviceId)} alongside unrelated services, so the specialist focus is diluted.` };
  },

  congruenceAtLeast({ doc }, p) {
    const min = Number(p['min']);
    const report = analyzeConway(doc);
    if (report.congruence === null) return { achieved: true, feedback: 'No cross-team service dependencies remain — nothing requires coordination.' };
    const pct = Math.round(report.congruence * 100);
    const missing = report.unsupported.map(d => `${nameOf(doc, d.fromServiceId)} → ${nameOf(doc, d.toServiceId)}`);
    return report.congruence >= min
      ? { achieved: true, feedback: `${pct}% of cross-team dependencies are backed by a team interaction.` }
      : { achieved: false, feedback: `${pct}% congruence (target ${Math.round(min * 100)}%). Unsupported: ${missing.join('; ')}.` };
  },

  collaborationsTimeBounded({ doc }) {
    const open = doc.relations.filter(r => interactionModeOf(r) === 'collaboration' && !r.activeUntil);
    return open.length === 0
      ? { achieved: true, feedback: 'Every collaboration has an end date.' }
      : { achieved: false, feedback: `Open-ended collaboration: ${open.map(r => `${nameOf(doc, r.sourceId)} — ${nameOf(doc, r.targetId)}`).join('; ')}. Set "active until" or change the interaction mode.` };
  },

  teamTypesMatch({ doc }, p) {
    const expected = p['expected'] as Record<string, TeamTopologiesType>;
    const wrong = Object.entries(expected).filter(([id, t]) => doc.units.find(u => u.id === id)?.teamTopologies?.type !== t);
    if (wrong.length === 0) return { achieved: true, feedback: 'All four teams are classified consistently with their missions.' };
    return {
      achieved: false,
      feedback: `${wrong.length} team(s) do not match their mission: ${wrong.map(([id]) => {
        const actual = doc.units.find(u => u.id === id)?.teamTopologies?.type ?? 'unclassified';
        return `${nameOf(doc, id)} (currently ${actual})`;
      }).join('; ')}. Re-read each mission: who is it for, and is the engagement permanent?`,
    };
  },

  interactionBetweenTypes({ doc }, p) {
    const mode = String(p['mode']);
    const from = String(p['fromType']);
    const to = String(p['toType']);
    const typeOf = (id: string) => doc.units.find(u => u.id === id)?.teamTopologies?.type;
    const found = doc.relations.find(r => interactionModeOf(r) === mode && typeOf(r.sourceId) === from && typeOf(r.targetId) === to);
    return found
      ? { achieved: true, feedback: `${mode}: ${nameOf(doc, found.sourceId)} → ${nameOf(doc, found.targetId)}.` }
      : { achieved: false, feedback: `No ${mode} interaction from a ${from} team to a ${to} team yet.` };
  },

  teamsJustified({ doc }, p) {
    const ids = p['teamIds'] as string[];
    const missing = ids.filter(id => !doc.units.find(u => u.id === id)?.teamTopologies?.justification?.trim());
    return missing.length === 0
      ? { achieved: true, feedback: 'Each classification has a written justification (content is for your own review, not graded).' }
      : { achieved: false, feedback: `Add a justification for: ${names(doc, missing)}.` };
  },

  providerServesDependents({ doc }, p) {
    const providerId = String(p['providerId']);
    const owners = serviceOwners(doc);
    const providerServices = new Set([...owners].filter(([, o]) => o.includes(providerId)).map(([sid]) => sid));
    const dependents = new Set<string>();
    for (const r of doc.relations) {
      if (r.kind === 'depends-on' && providerServices.has(r.targetId) && !providerServices.has(r.sourceId)) {
        (owners.get(r.sourceId) ?? []).forEach(t => dependents.add(t));
      }
    }
    const unserved = [...dependents].filter(t => !doc.relations.some(r =>
      interactionModeOf(r) === 'x-as-a-service' && r.sourceId === providerId && r.targetId === t));
    return unserved.length === 0
      ? { achieved: true, feedback: `${nameOf(doc, providerId)} offers X-as-a-Service to every team that depends on its services (${names(doc, [...dependents])}).` }
      : { achieved: false, feedback: `${names(doc, unserved)} depend(s) on ${nameOf(doc, providerId)}'s services without an X-as-a-Service relation.` };
  },

  xaasHasContract({ doc }) {
    const xaas = doc.relations.filter(r => interactionModeOf(r) === 'x-as-a-service');
    const bare = xaas.filter(r => !(r.context?.trim() || r.label?.trim()));
    if (xaas.length === 0) return { achieved: false, feedback: 'There are no X-as-a-Service relations yet.' };
    return bare.length === 0
      ? { achieved: true, feedback: 'Every X-as-a-Service relation describes its contract.' }
      : { achieved: false, feedback: `Describe the service contract (context field) for: ${bare.map(r => `${nameOf(doc, r.sourceId)} → ${nameOf(doc, r.targetId)}`).join('; ')}.` };
  },

  diagnosisFindsAllUnsupported({ doc, answers }) {
    const truth = new Set(analyzeConway(doc).unsupported.map(d => d.relationId));
    const picked = new Set(answers?.selected ?? []);
    const missed = [...truth].filter(id => !picked.has(id));
    const label = (id: string) => {
      const r = doc.relations.find(x => x.id === id)!;
      return `${nameOf(doc, r.sourceId)} → ${nameOf(doc, r.targetId)}`;
    };
    return missed.length === 0
      ? { achieved: true, feedback: `You found every dependency whose owning teams have no defined interaction (${[...truth].map(label).join('; ')}).` }
      : { achieved: false, feedback: `${missed.length} mismatch(es) not selected. Check which team owns each side and whether those two teams have any interaction.` };
  },

  diagnosisNoFalsePositives({ doc, answers }) {
    const report = analyzeConway(doc);
    const truth = new Set(report.unsupported.map(d => d.relationId));
    const wrong = (answers?.selected ?? []).filter(id => !truth.has(id));
    if (wrong.length === 0) return { achieved: true, feedback: 'No supported dependency was flagged by mistake.' };
    const why = wrong.map(id => {
      const d = report.crossTeamDependencies.find(x => x.relationId === id);
      return d
        ? `${nameOf(doc, d.fromServiceId)} → ${nameOf(doc, d.toServiceId)} is backed by ${d.modes.join(' + ')}`
        : `${id} is not a cross-team dependency`;
    });
    return { achieved: false, feedback: `Flagged but supported: ${why.join('; ')}.` };
  },
};

export function gradeChallenge(def: ChallengeDefinition, ctx: EvalContext): ChallengeGrade {
  const criterionResults: CriterionResult[] = def.rubric.map(c => {
    if (c.grading !== 'deterministic' || !c.evaluator) {
      return { criterionId: c.id, achieved: null, feedback: 'Self-assessed — compare your reasoning with the model answer.' };
    }
    const evaluator = EVALUATORS[c.evaluator];
    if (!evaluator) return { criterionId: c.id, achieved: false, feedback: `Unknown evaluator "${c.evaluator}".` };
    return { criterionId: c.id, ...evaluator(ctx, c.params ?? {}) };
  });
  const deterministic = def.rubric.filter(c => c.grading === 'deterministic');
  const total = deterministic.reduce((s, c) => s + c.weight, 0);
  const earned = deterministic.reduce((s, c) =>
    s + (criterionResults.find(r => r.criterionId === c.id)?.achieved ? c.weight : 0), 0);
  return {
    challengeId: def.id,
    challengeVersion: def.version,
    criterionResults,
    score: total === 0 ? 0 : Math.round((earned / total) * 100),
  };
}
