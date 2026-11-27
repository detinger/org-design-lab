import { ALL_ARTICLES, ARTICLE_BY_ID, TIMELINE_EVENTS } from './encyclopedia/index';
import { ALL_LESSONS, ALL_PATHS, LESSON_BY_ID } from './learning/paths';
import { VISUALIZATION_BY_ID } from './visualizations';
import { CHALLENGES } from './challenges';
import { FIGURE_IDS } from '@/features/visualizations/ids';

/** Sections that no longer exist; content must not link into them. */
const REMOVED_ROUTES = ['/studio', '/simulation', '/work', '/explore'];

/** Shared by the unit test and `npm run validate:content`. Returns human-readable issues. */
export function checkContent(): string[] {
  const issues: string[] = [];
  const seen = new Set<string>();
  const challengeIdSet = new Set(CHALLENGES.map(c => c.id));

  const figureIds = new Set<string>(FIGURE_IDS);
  for (const v of VISUALIZATION_BY_ID.values()) {
    if (REMOVED_ROUTES.some(prefix => v.to.startsWith(prefix))) issues.push(`visualization ${v.id}: points at removed route ${v.to}`);
    if (v.kind === 'figure') {
      if (!figureIds.has(v.id)) issues.push(`figure ${v.id}: has no view component (add it to FIGURE_IDS and VIZ_COMPONENTS)`);
      if (!v.caption.trim()) issues.push(`figure ${v.id}: empty caption`);
      if (v.asText.length < 3) issues.push(`figure ${v.id}: needs at least 3 "As text" lines (has ${v.asText.length})`);
      if (v.to !== `/viz/${v.id}`) issues.push(`figure ${v.id}: route should be /viz/${v.id}`);
    }
  }
  for (const id of FIGURE_IDS) {
    if (VISUALIZATION_BY_ID.get(id)?.kind !== 'figure') issues.push(`figure view ${id}: not registered as a figure`);
  }

  for (const a of ALL_ARTICLES) {
    const at = `article ${a.id}`;
    if (seen.has(a.id)) issues.push(`${at}: duplicate id`);
    seen.add(a.id);

    const words = a.summary.trim().split(/\s+/).length;
    if (words < 30 || words > 100) issues.push(`${at}: summary is ${words} words (expected ~40–80)`);
    if (a.primarySources.length === 0) issues.push(`${at}: no primary sources`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(a.lastReviewed)) issues.push(`${at}: lastReviewed not ISO date`);
    if (a.provenance.length === 0) issues.push(`${at}: no provenance label`);

    const s = a.sections;
    for (const key of ['problem', 'mechanism', 'itExample', 'howToApply'] as const) {
      if (s[key].trim().length < 80) issues.push(`${at}: section "${key}" too short`);
    }
    for (const key of ['strengths', 'limits', 'whenNotToUse'] as const) {
      if (s[key].length === 0) issues.push(`${at}: section "${key}" empty`);
    }
    if (a.linkedConceptIds.length === 0) issues.push(`${at}: no linked concepts`);

    for (const id of a.linkedConceptIds) {
      if (!ARTICLE_BY_ID.has(id)) issues.push(`${at}: linked concept "${id}" does not exist`);
      if (id === a.id) issues.push(`${at}: links to itself`);
    }
    for (const id of a.visualizations) {
      if (!VISUALIZATION_BY_ID.has(id)) issues.push(`${at}: visualization "${id}" is not registered`);
    }
    for (const id of a.exercises) {
      const lesson = LESSON_BY_ID.get(id);
      if (!lesson) issues.push(`${at}: exercise "${id}" is not a lesson`);
      else if (!lesson.quiz?.length) issues.push(`${at}: exercise "${id}" has no quiz`);
    }
  }

  for (const e of TIMELINE_EVENTS) {
    if (e.conceptId && !ARTICLE_BY_ID.has(e.conceptId)) {
      issues.push(`timeline ${e.id}: concept "${e.conceptId}" does not exist`);
    }
  }

  for (const l of ALL_LESSONS) {
    for (const id of l.conceptIds) {
      if (!ARTICLE_BY_ID.has(id)) issues.push(`lesson ${l.id}: concept "${id}" does not exist`);
    }
    for (const block of l.body) {
      if (block.kind === 'concept-link' && !ARTICLE_BY_ID.has(block.conceptId)) {
        issues.push(`lesson ${l.id}: concept-link "${block.conceptId}" does not exist`);
      }
      if (block.kind === 'studio-link') {
        if (!block.to.startsWith('/')) issues.push(`lesson ${l.id}: studio-link "${block.label}" must link to an app route`);
        if (REMOVED_ROUTES.some(prefix => block.to.startsWith(prefix))) {
          issues.push(`lesson ${l.id}: studio-link "${block.label}" points at removed route ${block.to}`);
        }
        const challenge = block.to.match(/^\/challenges\/([^/?#]+)/)?.[1];
        if (challenge && !challengeIdSet.has(challenge)) issues.push(`lesson ${l.id}: studio-link "${block.label}" points at unknown challenge "${challenge}"`);
        const viz = block.to.match(/^\/viz\/([^/?#]+)/)?.[1];
        if (viz && !VISUALIZATION_BY_ID.has(viz)) issues.push(`lesson ${l.id}: studio-link "${block.label}" points at unknown visualization "${viz}"`);
      }
      if (block.kind === 'interactive' && VISUALIZATION_BY_ID.get(block.vizId)?.kind !== 'figure') {
        issues.push(`lesson ${l.id}: interactive "${block.vizId}" is not a registered figure`);
      }
    }
    if (l.body.length < 7) issues.push(`lesson ${l.id}: only ${l.body.length} blocks (expected ≥ 7)`);
    if (!l.quiz?.length) issues.push(`lesson ${l.id}: no quiz`);
    if (l.challengeId && !CHALLENGES.some(c => c.id === l.challengeId)) issues.push(`lesson ${l.id}: challenge "${l.challengeId}" does not exist`);
    for (const q of l.quiz ?? []) {
      if (q.correctIndex < 0 || q.correctIndex >= q.options.length) {
        issues.push(`lesson ${l.id}: quiz ${q.id} correctIndex out of range`);
      }
    }
  }

  for (const p of ALL_PATHS) {
    for (const id of p.lessonIds) {
      if (!LESSON_BY_ID.has(id)) issues.push(`path ${p.id}: lesson "${id}" does not exist`);
    }
    for (const id of p.prerequisitePathIds) {
      if (!ALL_PATHS.some(x => x.id === id)) issues.push(`path ${p.id}: prerequisite "${id}" does not exist`);
    }
    if (p.capstoneConceptId && !ARTICLE_BY_ID.has(p.capstoneConceptId)) {
      issues.push(`path ${p.id}: capstone concept "${p.capstoneConceptId}" does not exist`);
    }
    if (p.capstoneChallengeId && !CHALLENGES.some(c => c.id === p.capstoneChallengeId)) {
      issues.push(`path ${p.id}: capstone challenge "${p.capstoneChallengeId}" does not exist`);
    }
  }

  const challengeIds = new Set<string>();
  const challengeCodes = new Set<string>();
  for (const challenge of CHALLENGES) {
    const at = `challenge ${challenge.code}`;
    if (challengeIds.has(challenge.id)) issues.push(`${at}: duplicate id "${challenge.id}"`);
    if (challengeCodes.has(challenge.code)) issues.push(`${at}: duplicate code`);
    challengeIds.add(challenge.id);
    challengeCodes.add(challenge.code);

    for (const id of challenge.expectedConceptIds) {
      if (!ARTICLE_BY_ID.has(id)) issues.push(`${at}: related concept "${id}" does not exist`);
    }

    const deterministic = challenge.rubric.filter(r => r.grading === 'deterministic');
    if (deterministic.length > 0) {
      const weight = deterministic.reduce((sum, criterion) => sum + criterion.weight, 0);
      if (weight !== 100) issues.push(`${at}: deterministic rubric weights total ${weight}, expected 100`);
      for (const criterion of deterministic) {
        if (!criterion.evaluator) issues.push(`${at}: deterministic criterion "${criterion.id}" has no evaluator`);
      }
    }

    if (challenge.exerciseData?.kind === 'quiz') {
      const questionIds = new Set<string>();
      for (const question of challenge.exerciseData.questions) {
        if (questionIds.has(question.id)) issues.push(`${at}: duplicate question id "${question.id}"`);
        questionIds.add(question.id);
        const optionIds = question.options.map(option => option.id);
        if (new Set(optionIds).size !== optionIds.length) issues.push(`${at}: question "${question.id}" has duplicate option ids`);
      }
    }

    if (challenge.exerciseData?.kind === 'matching') {
      const leftIds = challenge.exerciseData.leftItems.map(item => item.id);
      const rightIds = challenge.exerciseData.rightItems.map(item => item.id);
      if (new Set(leftIds).size !== leftIds.length) issues.push(`${at}: duplicate left-side matching ids`);
      if (new Set(rightIds).size !== rightIds.length) issues.push(`${at}: duplicate right-side matching ids`);
    }
  }

  return issues;
}
