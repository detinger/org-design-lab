#!/usr/bin/env tsx
/** Build-time challenge/scenario validation — run via `npm run validate:scenarios`. */
import { CASE_DOCUMENTS } from '../src/data/cases';
import { CHALLENGES } from '../src/data/challenges';
import { EVALUATORS, gradeChallenge } from '../src/domain/challenges/evaluators';

const issues: string[] = [];
const seenIds = new Set<string>();
const seenCodes = new Set<string>();

for (const challenge of CHALLENGES) {
  const at = `${challenge.code} (${challenge.id})`;
  if (seenIds.has(challenge.id)) issues.push(`${at}: duplicate id`);
  if (seenCodes.has(challenge.code)) issues.push(`${at}: duplicate code`);
  seenIds.add(challenge.id);
  seenCodes.add(challenge.code);

  if (challenge.hints.length === 0) issues.push(`${at}: no hints`);
  if (challenge.sources.length === 0) issues.push(`${at}: no sources`);
  if (challenge.modelAnswer.trim().length < 80) issues.push(`${at}: model answer is too short`);

  for (const criterion of challenge.rubric) {
    if (criterion.grading === 'deterministic' && (!criterion.evaluator || !EVALUATORS[criterion.evaluator])) {
      issues.push(`${at}: criterion "${criterion.id}" has an unknown evaluator`);
    }
  }

  const deterministicWeight = challenge.rubric
    .filter(criterion => criterion.grading === 'deterministic')
    .reduce((sum, criterion) => sum + criterion.weight, 0);
  if (deterministicWeight !== 100) issues.push(`${at}: deterministic rubric weight is ${deterministicWeight}, expected 100`);

  if (challenge.type === 'graph-edit' || challenge.type === 'model-diagnosis') {
    if (!challenge.initialDocumentId || !CASE_DOCUMENTS[challenge.initialDocumentId]) {
      issues.push(`${at}: graph challenge has no valid initial document`);
    }
  }

  if (challenge.referenceDocumentId) {
    const reference = CASE_DOCUMENTS[challenge.referenceDocumentId];
    if (!reference) {
      issues.push(`${at}: reference document "${challenge.referenceDocumentId}" does not exist`);
    } else if (gradeChallenge(challenge, { doc: reference }).score !== 100) {
      issues.push(`${at}: reference document does not score 100`);
    }
  }

  if (challenge.exerciseData) {
    const responses: Record<string, string> = {};
    let matching: Record<string, string> = {};
    for (const criterion of challenge.rubric) {
      const params = criterion.params ?? {};
      if (criterion.evaluator === 'singleAnswerCorrect') {
        responses[String(params['questionId'])] = String(params['correctId']);
      } else if (criterion.evaluator === 'multiSelectCorrect') {
        responses[String(params['questionId'])] = (params['correctIds'] as string[]).join(',');
      } else if (criterion.evaluator === 'matchingAllCorrect') {
        matching = params['expected'] as Record<string, string>;
      }
    }
    if (gradeChallenge(challenge, { answers: { responses, matching } }).score !== 100) {
      issues.push(`${at}: configured inline answer key does not score 100`);
    }
  }
}

console.log(`Challenge scenarios: ${CHALLENGES.length}`);
console.log(`Deterministically checked: ${CHALLENGES.filter(c => c.rubric.some(r => r.grading === 'deterministic')).length}`);
console.log(`With reflection criteria: ${CHALLENGES.filter(c => c.rubric.some(r => r.grading !== 'deterministic')).length}`);

if (issues.length > 0) {
  console.error(`\n${issues.length} scenario issue(s):`);
  for (const issue of issues) console.error(`  - ${issue}`);
  process.exit(1);
}

console.log('validate:scenarios passed');
