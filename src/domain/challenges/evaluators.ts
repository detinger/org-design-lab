import type { OrganizationDocument, OrgTopologiesCode, TeamTopologiesType } from '@/domain/organization/schema';
import { analyzeConway, analyzeValueStreams, interactionModeOf, serviceOwners } from '@/domain/organization/topology';
import { analyzeLess, analyzeUnfix, orgTopologiesCode } from '@/domain/organization/frameworks';
import type { ChallengeDefinition, ChallengeGrade, CriterionResult } from './schema';

export interface EvalContext {
  /** Present for graph-based challenges; absent for quiz/matching */
  doc?: OrganizationDocument;
  answers?: {
    /** Relation IDs selected for a model-diagnosis challenge */
    selected?: string[];
    /** { questionId: chosenOptionId } for quiz challenges */
    responses?: Record<string, string>;
    /** { leftId: rightId } for matching challenges */
    matching?: Record<string, string>;
  };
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
  // ── Quiz / matching evaluators (no document required) ──────────────────────

  /** Check a single quiz question response against the expected option id. */
  singleAnswerCorrect({ answers }, p) {
    const questionId = String(p['questionId']);
    const correctId = String(p['correctId']);
    const chosen = answers?.responses?.[questionId];
    if (!chosen) return { achieved: false, feedback: 'No answer selected yet.' };
    return chosen === correctId
      ? { achieved: true, feedback: 'Correct.' }
      : { achieved: false, feedback: `Chosen option is not the best answer. Consider the options again.` };
  },

  /** Check a multi-select question: selected set must equal the correct set exactly. */
  multiSelectCorrect({ answers }, p) {
    const questionId = String(p['questionId']);
    const correct = new Set((p['correctIds'] as string[]).map(String));
    const chosen = new Set((answers?.responses?.[questionId] ?? '').split(',').filter(Boolean));
    const missed = [...correct].filter(id => !chosen.has(id));
    const extra = [...chosen].filter(id => !correct.has(id));
    if (missed.length === 0 && extra.length === 0) return { achieved: true, feedback: 'All correct options selected.' };
    const parts: string[] = [];
    if (missed.length) parts.push(`${missed.length} correct option(s) not selected`);
    if (extra.length) parts.push(`${extra.length} incorrect option(s) selected`);
    return { achieved: false, feedback: parts.join('; ') + '.' };
  },

  /** Check all matching pairs: answers.matching must match params.expected exactly. */
  matchingAllCorrect({ answers }, p) {
    const expected = p['expected'] as Record<string, string>;
    const given = answers?.matching ?? {};
    const wrong = Object.entries(expected).filter(([lid, rid]) => given[lid] !== rid);
    if (wrong.length === 0) return { achieved: true, feedback: 'All pairs matched correctly.' };
    return { achieved: false, feedback: `${wrong.length} pair(s) not matched correctly. Review each item again.` };
  },

  // ── Graph-based evaluators ─────────────────────────────────────────────────

  valueStreamHandoffsAtMost({ doc }, p) {
    const vs = analyzeValueStreams(doc!).find(v => v.valueStreamId === p['valueStreamId']);
    const max = Number(p['max']);
    if (!vs) return { achieved: false, feedback: 'The value stream is missing from the model.' };
    const achieved = vs.handoffs <= max;
    return {
      achieved,
      feedback: `"${vs.name}" involves ${vs.teamIds.length} team(s) — ${vs.handoffs} hand-off(s): ${names(doc!, vs.teamIds)}. ${achieved ? 'Within' : 'Above'} the target of ${max}.`
        + (achieved ? '' : ' Look for blocking team → team dependencies and for services owned by different teams on this path.'),
    };
  },

  allServicesOwned({ doc }) {
    const d = doc!;
    const { unownedServiceIds } = analyzeConway(d);
    return unownedServiceIds.length === 0
      ? { achieved: true, feedback: 'Every service has an owning team.' }
      : { achieved: false, feedback: `Unowned: ${names(d, unownedServiceIds)}. Someone must be accountable for each service.` };
  },

  specialistOwnsOnlyDomain({ doc }, p) {
    const d = doc!;
    const serviceId = String(p['serviceId']);
    const domain = String(p['domain']);
    const owners = serviceOwners(d);
    const o = owners.get(serviceId) ?? [];
    if (o.length === 0) return { achieved: false, feedback: `${nameOf(d, serviceId)} has no owner — the specialist capability has been lost.` };
    const unitById = new Map(d.units.map(u => [u.id, u]));
    const diluted = o.filter(teamId =>
      [...owners].some(([sid, ow]) => ow.includes(teamId) && unitById.get(sid)?.metadata?.['domain'] !== domain),
    );
    return diluted.length === 0
      ? { achieved: true, feedback: `${nameOf(d, serviceId)} stays with a team focused on ${domain} (${names(d, o)}).` }
      : { achieved: false, feedback: `${names(d, diluted)} owns ${nameOf(d, serviceId)} alongside unrelated services, so the specialist focus is diluted.` };
  },

  congruenceAtLeast({ doc }, p) {
    const d = doc!;
    const min = Number(p['min']);
    const report = analyzeConway(d);
    if (report.congruence === null) return { achieved: true, feedback: 'No cross-team service dependencies remain — nothing requires coordination.' };
    const pct = Math.round(report.congruence * 100);
    const missing = report.unsupported.map(x => `${nameOf(d, x.fromServiceId)} → ${nameOf(d, x.toServiceId)}`);
    return report.congruence >= min
      ? { achieved: true, feedback: `${pct}% of cross-team dependencies are backed by a team interaction.` }
      : { achieved: false, feedback: `${pct}% congruence (target ${Math.round(min * 100)}%). Unsupported: ${missing.join('; ')}.` };
  },

  collaborationsTimeBounded({ doc }) {
    const d = doc!;
    const open = d.relations.filter(r => interactionModeOf(r) === 'collaboration' && !r.activeUntil);
    return open.length === 0
      ? { achieved: true, feedback: 'Every collaboration has an end date.' }
      : { achieved: false, feedback: `Open-ended collaboration: ${open.map(r => `${nameOf(d, r.sourceId)} — ${nameOf(d, r.targetId)}`).join('; ')}. Set "active until" or change the interaction mode.` };
  },

  teamTypesMatch({ doc }, p) {
    const d = doc!;
    const expected = p['expected'] as Record<string, TeamTopologiesType>;
    const wrong = Object.entries(expected).filter(([id, t]) => d.units.find(u => u.id === id)?.teamTopologies?.type !== t);
    if (wrong.length === 0) return { achieved: true, feedback: 'All four teams are classified consistently with their missions.' };
    return {
      achieved: false,
      feedback: `${wrong.length} team(s) do not match their mission: ${wrong.map(([id]) => {
        const actual = d.units.find(u => u.id === id)?.teamTopologies?.type ?? 'unclassified';
        return `${nameOf(d, id)} (currently ${actual})`;
      }).join('; ')}. Re-read each mission: who is it for, and is the engagement permanent?`,
    };
  },

  interactionBetweenTypes({ doc }, p) {
    const d = doc!;
    const mode = String(p['mode']);
    const from = String(p['fromType']);
    const to = String(p['toType']);
    const typeOf = (id: string) => d.units.find(u => u.id === id)?.teamTopologies?.type;
    const found = d.relations.find(r => interactionModeOf(r) === mode && typeOf(r.sourceId) === from && typeOf(r.targetId) === to);
    return found
      ? { achieved: true, feedback: `${mode}: ${nameOf(d, found.sourceId)} → ${nameOf(d, found.targetId)}.` }
      : { achieved: false, feedback: `No ${mode} interaction from a ${from} team to a ${to} team yet.` };
  },

  teamsJustified({ doc }, p) {
    const d = doc!;
    const ids = p['teamIds'] as string[];
    const missing = ids.filter(id => !d.units.find(u => u.id === id)?.teamTopologies?.justification?.trim());
    return missing.length === 0
      ? { achieved: true, feedback: 'Each classification has a written justification (content is for your own review, not graded).' }
      : { achieved: false, feedback: `Add a justification for: ${names(d, missing)}.` };
  },

  providerServesDependents({ doc }, p) {
    const d = doc!;
    const providerId = String(p['providerId']);
    const owners = serviceOwners(d);
    const providerServices = new Set([...owners].filter(([, o]) => o.includes(providerId)).map(([sid]) => sid));
    const dependents = new Set<string>();
    for (const r of d.relations) {
      if (r.kind === 'depends-on' && providerServices.has(r.targetId) && !providerServices.has(r.sourceId)) {
        (owners.get(r.sourceId) ?? []).forEach(t => dependents.add(t));
      }
    }
    const unserved = [...dependents].filter(t => !d.relations.some(r =>
      interactionModeOf(r) === 'x-as-a-service' && r.sourceId === providerId && r.targetId === t));
    return unserved.length === 0
      ? { achieved: true, feedback: `${nameOf(d, providerId)} offers X-as-a-Service to every team that depends on its services (${names(d, [...dependents])}).` }
      : { achieved: false, feedback: `${names(d, unserved)} depend(s) on ${nameOf(d, providerId)}'s services without an X-as-a-Service relation.` };
  },

  xaasHasContract({ doc }) {
    const d = doc!;
    const xaas = d.relations.filter(r => interactionModeOf(r) === 'x-as-a-service');
    const bare = xaas.filter(r => !(r.context?.trim() || r.label?.trim()));
    if (xaas.length === 0) return { achieved: false, feedback: 'There are no X-as-a-Service relations yet.' };
    return bare.length === 0
      ? { achieved: true, feedback: 'Every X-as-a-Service relation describes its contract.' }
      : { achieved: false, feedback: `Describe the service contract (context field) for: ${bare.map(r => `${nameOf(d, r.sourceId)} → ${nameOf(d, r.targetId)}`).join('; ')}.` };
  },

  unfixCrewsAssigned({ doc }) {
    const d = doc!;
    const report = analyzeUnfix(d);
    const crews = report.crews.filter(crew => !crew.unfix?.baseId || !crew.unfix?.crewType);
    return crews.length === 0
      ? { achieved: true, feedback: 'Every Crew has a Base and an explicit Crew type.' }
      : { achieved: false, feedback: `Complete the Base and Crew type for: ${names(d, crews.map(crew => crew.id))}.` };
  },

  unfixExactlyOneGovernance({ doc }) {
    const d = doc!;
    const report = analyzeUnfix(d);
    const wrong = Object.entries(report.governanceCrewCounts).filter(([, count]) => count !== 1);
    return wrong.length === 0 && report.bases.length > 0
      ? { achieved: true, feedback: 'Every Base has exactly one Governance Crew.' }
      : { achieved: false, feedback: wrong.length === 0 ? 'Create at least one Base.' : wrong.map(([id, count]) => `${nameOf(d, id)} has ${count}`).join('; ') + ' Governance Crews.' };
  },

  unfixForumsParticipated({ doc }) {
    const d = doc!;
    const forums = d.units.filter(unit => unit.kind === 'forum');
    const empty = forums.filter(forum => !d.relations.some(relation => relation.kind === 'member-of' && relation.targetId === forum.id));
    return forums.length > 0 && empty.length === 0
      ? { achieved: true, feedback: 'Each Forum has at least one explicit participant.' }
      : { achieved: false, feedback: forums.length === 0 ? 'Create a Forum.' : `Add participants to: ${names(d, empty.map(forum => forum.id))}.` };
  },

  orgTopologiesCodesMatch({ doc }, p) {
    const d = doc!;
    const expected = p['expected'] as Record<string, OrgTopologiesCode>;
    const codeFor = (id: string) => {
      const unit = d.units.find(item => item.id === id);
      return unit ? orgTopologiesCode(unit) : null;
    };
    const wrong = Object.entries(expected).filter(([id, code]) => codeFor(id) !== code);
    return wrong.length === 0
      ? { achieved: true, feedback: 'Every unit is in the expected Org Topologies cell.' }
      : { achieved: false, feedback: `Review: ${wrong.map(([id]) => `${nameOf(d, id)} (${codeFor(id) ?? 'unmapped'})`).join('; ')}.` };
  },

  orgTopologiesEvidencePresent({ doc }, p) {
    const d = doc!;
    const ids = p['unitIds'] as string[];
    const missing = ids.filter(id => {
      const mapping = d.units.find(unit => unit.id === id)?.orgTopologies;
      return !mapping?.rationale.trim() || mapping.evidence.length === 0;
    });
    return missing.length === 0
      ? { achieved: true, feedback: 'Every placement has a rationale and evidence.' }
      : { achieved: false, feedback: `Add rationale and evidence for: ${names(d, missing)}.` };
  },

  madeTargetsMatch({ doc }, p) {
    const d = doc!;
    const expected = p['expected'] as Record<string, OrgTopologiesCode>;
    const wrong = Object.entries(expected).filter(([id, code]) => {
      const unit = d.units.find(item => item.id === id);
      return !unit || orgTopologiesCode(unit, 'target') !== code;
    });
    return wrong.length === 0
      ? { achieved: true, feedback: 'Target mandates match the intended experiment direction.' }
      : { achieved: false, feedback: `Set target placements for: ${names(d, wrong.map(([id]) => id))}.` };
  },

  madeExperimentsCoverUnits({ doc }, p) {
    const d = doc!;
    const ids = p['unitIds'] as string[];
    const experiments = d.designIntent.orgTopologies?.experiments ?? [];
    const covered = new Set(experiments.flatMap(experiment => experiment.unitIds));
    const missing = ids.filter(id => !covered.has(id));
    return experiments.length > 0 && missing.length === 0
      ? { achieved: true, feedback: 'The target units are covered by safe-to-try, measurable change experiments.' }
      : { achieved: false, feedback: experiments.length === 0 ? 'Add a MADE change experiment.' : `Experiments do not cover: ${names(d, missing)}.` };
  },

  lessProductConfigured({ doc }, p) {
    const d = doc!;
    const product = d.products.find(item => item.id === String(p['productId']));
    const achieved = Boolean(product?.backlogId && product.productOwnerUnitId && product.commonSprint === true);
    return achieved
      ? { achieved: true, feedback: `${product!.name} has one Product Backlog, one Product Owner, and a common Sprint.` }
      : { achieved: false, feedback: 'Record the shared Product Backlog, single Product Owner, and common product-level Sprint.' };
  },

  lessFeatureTeams({ doc }, p) {
    const d = doc!;
    const productId = String(p['productId']);
    const minimum = Number(p['minimum'] ?? 1);
    const teams = d.units.filter(unit => unit.less?.productId === productId);
    const components = teams.filter(unit => unit.less?.teamType === 'component');
    return teams.length >= minimum && components.length === 0
      ? { achieved: true, feedback: `${teams.length} feature teams share the product.` }
      : { achieved: false, feedback: components.length > 0 ? `Convert component teams: ${names(d, components.map(unit => unit.id))}.` : `Map at least ${minimum} teams to the product.` };
  },

  lessConsistent({ doc }) {
    const d = doc!;
    const report = analyzeLess(d);
    const issues = [...report.productIssues, ...report.areaIssues];
    return issues.length === 0
      ? { achieved: true, feedback: 'The LeSS product and Requirement Area model is internally consistent.' }
      : { achieved: false, feedback: issues.map(issue => issue.message).join(' ') };
  },

  diagnosisFindsAllUnsupported({ doc, answers }) {
    const d = doc!;
    const truth = new Set(analyzeConway(d).unsupported.map(x => x.relationId));
    const picked = new Set(answers?.selected ?? []);
    const missed = [...truth].filter(id => !picked.has(id));
    const label = (id: string) => {
      const r = d.relations.find(x => x.id === id)!;
      return `${nameOf(d, r.sourceId)} → ${nameOf(d, r.targetId)}`;
    };
    return missed.length === 0
      ? { achieved: true, feedback: `You found every dependency whose owning teams have no defined interaction (${[...truth].map(label).join('; ')}).` }
      : { achieved: false, feedback: `${missed.length} mismatch(es) not selected. Check which team owns each side and whether those two teams have any interaction.` };
  },

  diagnosisNoFalsePositives({ doc, answers }) {
    const d = doc!;
    const report = analyzeConway(d);
    const truth = new Set(report.unsupported.map(x => x.relationId));
    const wrong = (answers?.selected ?? []).filter(id => !truth.has(id));
    if (wrong.length === 0) return { achieved: true, feedback: 'No supported dependency was flagged by mistake.' };
    const why = wrong.map(id => {
      const dep = report.crossTeamDependencies.find(x => x.relationId === id);
      return dep
        ? `${nameOf(d, dep.fromServiceId)} → ${nameOf(d, dep.toServiceId)} is backed by ${dep.modes.join(' + ')}`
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
