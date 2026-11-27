/* global console, process */
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const dist = path.resolve('dist');
const forbiddenFiles = /(?:^|\/)(?:\.env(?:\.|$)|.*\.(?:pem|key|p12|pfx|map)$)/i;
const forbiddenContent = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\bsk-[A-Za-z0-9_-]{20,}\b/,
  /\bAIza[0-9A-Za-z_-]{30,}\b/,
  /\b(?:GEMINI|OPENAI|ANTHROPIC)_API_KEY\b/,
  /\bVITE_[A-Z0-9_]*(?:SECRET|TOKEN|PASSWORD|PRIVATE_KEY)\b/,
  // Build-time-only libraries (see scripts/audit-licenses.mjs) must never reach the bundle: elkjs identifies itself so.
  /org\.eclipse\.elk/,
];

async function filesBelow(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await filesBelow(absolute));
    else if (entry.isFile()) files.push(absolute);
  }
  return files;
}

const files = await filesBelow(dist);
const findings = [];
let totalBytes = 0;
for (const file of files) {
  const relative = path.relative(dist, file);
  totalBytes += (await stat(file)).size;
  if (forbiddenFiles.test(relative)) findings.push(`${relative}: forbidden artifact name`);
  const content = await readFile(file);
  if (content.includes(0)) continue;
  const text = content.toString('utf8');
  for (const pattern of forbiddenContent) {
    if (pattern.test(text)) findings.push(`${relative}: matched ${pattern}`);
  }
}

if (findings.length) {
  console.error(`Bundle audit failed:\n${findings.map(item => `- ${item}`).join('\n')}`);
  process.exit(1);
}

console.log(`Bundle audit passed for ${files.length} files (${(totalBytes / 1024).toFixed(1)} KiB); no source maps, private-key blocks, or common browser-exposed secret patterns found.`);
