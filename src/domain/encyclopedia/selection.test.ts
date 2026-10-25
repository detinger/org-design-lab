import { describe, expect, it } from 'vitest';
import { selectFrameworks } from './selection';

describe('transparent framework selection', () => {
  it('prioritizes governance lenses for regulated enterprise governance', () => {
    const ids = selectFrameworks({ problem: 'governance', scope: 'enterprise', environment: 'stable', regulated: true }).map(x => x.conceptId);
    expect(ids.slice(0, 3)).toEqual(expect.arrayContaining(['cobit', 'iso-38500']));
  });

  it('prioritizes human–AI guidance for team-level AI work', () => {
    const result = selectFrameworks({ problem: 'ai', scope: 'team', environment: 'uncertain', regulated: false });
    const humanAi = result.find(item => item.conceptId === 'human-ai-teaming');
    expect(humanAi).toBeDefined();
    expect(humanAi?.reasons.length).toBeGreaterThan(1);
    expect(humanAi?.caution).toBeTruthy();
  });

  it('is deterministic', () => {
    const answers = { problem: 'flow', scope: 'multi-team', environment: 'mixed', regulated: false } as const;
    expect(selectFrameworks(answers)).toEqual(selectFrameworks(answers));
  });
});
