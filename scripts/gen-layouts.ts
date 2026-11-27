/**
 * Computes the figure layouts with elkjs and stores them in src/ui/figure/graph/layouts.generated.json.
 * Run `npm run gen:layouts` after changing a graph in src/ui/figure/graph/graphDefs.ts or the layout options.
 * The browser never downloads elkjs: it looks layouts up by key.
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import ELK from 'elkjs/lib/elk.bundled.js';
import { allVariants } from '../src/ui/figure/graph/graphDefs';
import { computeLayout, type StoredLayout } from '../src/ui/figure/graph/layoutCore';

const elk = new ELK();
const out: Record<string, StoredLayout> = {};
const variants = allVariants();
for (const v of variants) out[v.key] = await computeLayout(elk, v.def, v.dir);
const file = fileURLToPath(new URL('../src/ui/figure/graph/layouts.generated.json', import.meta.url));
writeFileSync(file, JSON.stringify(out) + '\n');
console.log(`${variants.length} layouts written to ${file}`);
