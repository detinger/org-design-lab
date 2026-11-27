import { describe, expect, it } from 'vitest';
import ELK from 'elkjs/lib/elk.bundled.js';
import stored from './layouts.generated.json';
import { allVariants } from './graphDefs';
import { computeLayout } from './layoutCore';

describe('stored figure layouts', () => {
  it('cover every graph variant and match the layout engine (run `npm run gen:layouts` if this fails)', async () => {
    const elk = new ELK();
    const table = stored as Record<string, unknown>;
    for (const v of allVariants()) {
      expect(table[v.key], `${v.name} ${v.dir} missing`).toBeDefined();
      expect(table[v.key]).toEqual(await computeLayout(elk, v.def, v.dir));
    }
  }, 60_000);
});
