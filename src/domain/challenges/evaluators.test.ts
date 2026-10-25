import { describe, expect, it } from 'vitest';
import { CASE_DOCUMENTS } from '@/data/cases';
import { CHALLENGE_BY_ID, CHALLENGES } from '@/data/challenges';
import { ecommerceInitial, ecommerceTarget } from '@/data/cases/ecommerce-checkout';
import { analyzeConway } from '@/domain/organization/topology';
import { applyCommand } from '@/domain/organization/commands';
import { EVALUATORS, gradeChallenge } from './evaluators';

const grade = (id: string, doc = CASE_DOCUMENTS[CHALLENGE_BY_ID.get(id)!.initialDocumentId!], selected?: string[]) =>
  gradeChallenge(CHALLENGE_BY_ID.get(id)!, { doc, answers: { selected } });

describe('challenge definitions', () => {
  it.each(CHALLENGES)('$code uses registered evaluators and valid documents', c => {
    if (c.initialDocumentId) expect(CASE_DOCUMENTS[c.initialDocumentId]).toBeDefined();
    if (c.referenceDocumentId) expect(CASE_DOCUMENTS[c.referenceDocumentId]).toBeDefined();
    for (const r of c.rubric) if (r.evaluator) expect(EVALUATORS[r.evaluator]).toBeDefined();
  });

  it.each(CHALLENGES.filter(c => c.rubric.some(r => r.grading === 'deterministic')))(
    '$code deterministic weights sum to 100',
    c => {
      expect(c.rubric.filter(r => r.grading === 'deterministic').reduce((s, r) => s + r.weight, 0)).toBe(100);
    },
  );

  it.each(CHALLENGES.filter(c => c.referenceDocumentId))('$code reference solution scores 100', c => {
    expect(grade(c.id, CASE_DOCUMENTS[c.referenceDocumentId!]).score).toBe(100);
  });

  it.each(CHALLENGES.filter(c => c.type === 'graph-edit'))('$code starting model does not already pass', c => {
    expect(grade(c.id).score).toBeLessThan(60);
  });

  it.each(CHALLENGES.filter(c => c.exerciseData))('$code inline answer key scores 100', c => {
    const responses: Record<string, string> = {};
    let matching: Record<string, string> = {};
    for (const criterion of c.rubric) {
      const params = criterion.params ?? {};
      if (criterion.evaluator === 'singleAnswerCorrect') {
        responses[String(params['questionId'])] = String(params['correctId']);
      }
      if (criterion.evaluator === 'multiSelectCorrect') {
        responses[String(params['questionId'])] = (params['correctIds'] as string[]).join(',');
      }
      if (criterion.evaluator === 'matchingAllCorrect') {
        matching = params['expected'] as Record<string, string>;
      }
    }
    expect(gradeChallenge(c, { answers: { responses, matching } }).score).toBe(100);
  });
});

describe('C07 diagnosis', () => {
  const unsupported = analyzeConway(ecommerceInitial).unsupported.map(d => d.relationId);
  const supported = analyzeConway(ecommerceInitial).crossTeamDependencies.filter(d => d.supported).map(d => d.relationId);

  it('full marks for exactly the unsupported dependencies', () => {
    expect(grade('c07-conway-mismatch', undefined, unsupported).score).toBe(100);
  });

  it('explains false positives using the model', () => {
    const result = grade('c07-conway-mismatch', undefined, [...unsupported, supported[0]!]);
    expect(result.score).toBe(70);
    expect(result.criterionResults.find(r => r.criterionId === 'precise')!.feedback).toMatch(/backed by collaboration/);
  });
});

describe('checkout redesign accepts alternative valid designs', () => {
  it('scores an alternative where checkout also owns the address book', () => {
    // Move address API and customer DB from Customer Account to Checkout & Payments
    let doc = ecommerceTarget;
    for (const sid of ['s-address-api', 's-customer-db']) {
      const owns = doc.relations.find(r => r.kind === 'owns' && r.targetId === sid)!;
      doc = applyCommand(doc, { type: 'relation.update', id: owns.id, patch: { sourceId: 't-checkout' } }).next;
    }
    expect(grade('tt-checkout-redesign', doc).score).toBe(100);
  });

  it('fails the specialist criterion if tokenization is absorbed into a stream team', () => {
    const owns = ecommerceTarget.relations.find(r => r.kind === 'owns' && r.targetId === 's-tokenization')!;
    const doc = applyCommand(ecommerceTarget, { type: 'relation.update', id: owns.id, patch: { sourceId: 't-checkout' } }).next;
    const result = grade('tt-checkout-redesign', doc);
    expect(result.criterionResults.find(r => r.criterionId === 'specialist')!.achieved).toBe(false);
  });
});
