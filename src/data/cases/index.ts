import type { CaseStudy } from '@/domain/cases/schema';

export { CASE_LIBRARY, CASE_BY_ID } from './library';

/** Progress-tracked steps of a case: each decision, then the debrief. The brief is not tracked. */
export function caseStepIds(c: CaseStudy): string[] {
  return [...c.decisions.map(d => d.id), 'debrief'];
}
