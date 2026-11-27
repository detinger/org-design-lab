import { describe, expect, it } from 'vitest';
import { CHALLENGES } from '@/data/challenges';
import { EVALUATORS, gradeChallenge } from './evaluators';

/** The answer key a challenge's own rubric implies; grading it must give 100. */
function answerKey(c: (typeof CHALLENGES)[number]) {
  const responses: Record<string, string> = {};
  let matching: Record<string, string> = {};
  for (const criterion of c.rubric) {
    const params = criterion.params ?? {};
    if (criterion.evaluator === 'singleAnswerCorrect') responses[String(params['questionId'])] = String(params['correctId']);
    if (criterion.evaluator === 'multiSelectCorrect') responses[String(params['questionId'])] = (params['correctIds'] as string[]).join(',');
    if (criterion.evaluator === 'matchingAllCorrect') matching = params['expected'] as Record<string, string>;
  }
  return { responses, matching };
}

describe('challenge definitions', () => {
  it.each(CHALLENGES)('$code uses registered evaluators', c => {
    for (const r of c.rubric) if (r.evaluator) expect(EVALUATORS[r.evaluator]).toBeDefined();
  });

  it.each(CHALLENGES)('$code is an on-page exercise (no editor required)', c => {
    expect(['scenario', 'matching', 'essay', 'single-select', 'multi-select']).toContain(c.type);
  });

  it.each(CHALLENGES.filter(c => c.rubric.some(r => r.grading === 'deterministic')))(
    '$code deterministic weights sum to 100',
    c => {
      expect(c.rubric.filter(r => r.grading === 'deterministic').reduce((s, r) => s + r.weight, 0)).toBe(100);
    },
  );

  it.each(CHALLENGES.filter(c => c.exerciseData))('$code inline answer key scores 100', c => {
    expect(gradeChallenge(c, { answers: answerKey(c) }).score).toBe(100);
  });

  it.each(CHALLENGES.filter(c => c.exerciseData))('$code empty answers score 0', c => {
    expect(gradeChallenge(c, { answers: { responses: {}, matching: {} } }).score).toBe(0);
  });
});

describe('quiz evaluators', () => {
  it('multi-select reports missed and extra options separately', () => {
    const result = EVALUATORS['multiSelectCorrect']!({ answers: { responses: { q: 'a,c' } } }, { questionId: 'q', correctIds: ['a', 'b'] });
    expect(result.achieved).toBe(false);
    expect(result.feedback).toBe('1 correct option(s) not selected; 1 incorrect option(s) selected.');
  });

  it('matching counts wrong pairs', () => {
    const result = EVALUATORS['matchingAllCorrect']!({ answers: { matching: { x: '1', y: '3' } } }, { expected: { x: '1', y: '2' } });
    expect(result).toEqual({ achieved: false, feedback: '1 pair(s) not matched correctly. Review each item again.' });
  });
});
