/* global console, process, URL */
import { readFile } from 'node:fs/promises';

const lock = JSON.parse(await readFile(new URL('../package-lock.json', import.meta.url), 'utf8'));
const root = lock.packages?.[''];
if (!root) throw new Error('package-lock.json has no root package');

const direct = [...Object.keys(root.dependencies ?? {}), ...Object.keys(root.devDependencies ?? {})].sort();
const allowed = new Set(['0BSD', 'Apache-2.0', 'BSD-2-Clause', 'BSD-3-Clause', 'CC0-1.0', 'ISC', 'MIT', 'MPL-2.0']);
/**
 * Build-time-only tools may carry a licence outside the allow-list when they are devDependencies and their code is
 * never shipped: only their output is. Each entry states why. The bundle audit checks that none of them reaches dist/.
 */
const buildOnly = {
  elkjs: 'runs only in scripts/gen-layouts.ts at build time; the app ships the generated layouts JSON, not the library.',
};
const failures = [];

for (const name of direct) {
  const license = lock.packages?.[`node_modules/${name}`]?.license;
  if (buildOnly[name] && root.devDependencies?.[name] && !root.dependencies?.[name]) {
    console.log(`Build-time only, not shipped: ${name} (${license}) — ${buildOnly[name]}`);
    continue;
  }
  if (typeof license !== 'string' || !allowed.has(license)) {
    failures.push(`${name}: ${license ?? 'missing license metadata'}`);
  }
}

if (failures.length) {
  console.error(`Direct dependency license audit failed:\n${failures.map(item => `- ${item}`).join('\n')}`);
  process.exit(1);
}

console.log(`License audit passed for ${direct.length} direct dependencies (${[...allowed].join(', ')} allow-list).`);
