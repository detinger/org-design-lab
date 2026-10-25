#!/usr/bin/env tsx
/** Build-time content validation — run via `npm run validate:content`. Exits non-zero on any issue. */
import { checkContent } from '../src/data/contentChecks';
import { ALL_ARTICLES } from '../src/data/encyclopedia/index';
import { ALL_LESSONS, ALL_PATHS } from '../src/data/learning/paths';

const issues = checkContent();
const byStatus = ALL_ARTICLES.reduce<Record<string, number>>((acc, a) => {
  acc[a.reviewStatus] = (acc[a.reviewStatus] ?? 0) + 1;
  return acc;
}, {});

console.log(`Articles: ${ALL_ARTICLES.length} (${Object.entries(byStatus).map(([k, v]) => `${v} ${k}`).join(', ')})`);
console.log(`Learning paths: ${ALL_PATHS.length}, lessons: ${ALL_LESSONS.length}`);

if (issues.length > 0) {
  console.error(`\n${issues.length} content issue(s):`);
  for (const issue of issues) console.error(`  - ${issue}`);
  process.exit(1);
}
console.log('validate:content passed');
