import type { ChallengeDefinition, ChallengeGrade, CriterionResult } from './schema';

export interface EvalContext {
  answers?: {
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
