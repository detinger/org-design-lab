import { describe, expect, it } from 'vitest';
import { CASE_LIBRARY } from '@/data/cases';
import { ARTICLE_BY_ID } from '@/data/encyclopedia';
import { cloneScenario, totalHeadcount, type Scenario } from './model';
import { addDependency, addUnit, moveRefusal, moveUnit, removeUnit, toggleOwner, updateUnit } from './ops';
import { findings, metrics, waitChains } from './insights';
import { compareMetrics, diffScenarios } from './diff';
import { layoutTree, NODE_H, NODE_W } from './layout';
import { scenarioFromCase, TEMPLATES } from './templates';

const functional = () => TEMPLATES.find(t => t.id === 'functional-it')!.build();

describe('studio model and edits', () => {
  it('totals headcount over descendants', () => {
    const s = functional();
    expect(totalHeadcount(s, 'cio')).toBe(55);
    expect(totalHeadcount(s, 'apps')).toBe(22);
  });

  it('refuses moves that would create a loop or move the top', () => {
    const s = functional();
    expect(moveRefusal(s, 'apps', 'dev')).toMatch(/loop/);
    expect(moveRefusal(s, 'cio', 'apps')).toMatch(/top/);
    expect(moveUnit(s, 'apps', 'dev')).toBe(s);
    expect(moveUnit(s, 'qa', 'infra').units.find(u => u.id === 'qa')!.parentId).toBe('infra');
    // Teams and groups may report to a role (a team reporting to the CIO is the normal case)
    expect(moveRefusal(s, 'qa', 'cio')).toBeNull();
  });

  it('removing a unit lifts its children and drops its links and ownerships', () => {
    const s = removeUnit(functional(), 'infra');
    expect(s.units.filter(u => u.parentId === 'cio').map(u => u.id)).toEqual(expect.arrayContaining(['ops', 'desk', 'dba', 'net']));
    const t = removeUnit(functional(), 'sec');
    expect(t.dependencies.some(d => d.to === 'sec')).toBe(false);
    expect(t.accountabilities.find(a => a.id === 'acc-access')!.ownerIds).toEqual(['desk']);
  });

  it('does not add duplicate or self dependencies', () => {
    const s = functional();
    expect(addDependency(s, 'dev', 'dev').id).toBeNull();
    expect(addDependency(s, 'dev', 'ba').id).toBeNull();
    expect(addDependency(s, 'net', 'ops').id).not.toBeNull();
  });
});

describe('insights', () => {
  it('counts layers, spans, waits and accountability gaps', () => {
    const m = metrics(functional());
    expect(m).toMatchObject({ headcount: 55, layers: 3, waits: 8, accountabilityGaps: 2, accountabilityOverlaps: 2 });
    expect(m.widestSpan).toEqual({ unitId: 'cio', span: 4 });
  });

  it('finds the longest chain of waits', () => {
    // Service Desk → Development → Testing → Operations → Security
    expect(waitChains(functional()).longest).toEqual(['desk', 'dev', 'qa', 'ops', 'sec']);
    expect(metrics(functional()).longestWaitChain).toBe(4);
  });

  it('flags gaps, overlaps, queues and long chains, problems first', () => {
    const f = findings(functional());
    expect(f[0]!.level).toBe('problem');
    expect(f.map(x => x.id)).toEqual(expect.arrayContaining(['gap:acc-user-satisfaction', 'overlap:acc-access', 'chain']));
    // Two units wait for Security: below the queue threshold, so no queue finding yet
    expect(f.some(x => x.id === 'queue:sec')).toBe(false);
  });

  it('flags a unit many others wait for', () => {
    let s = functional();
    s = addDependency(s, 'net', 'sec').scenario;
    expect(findings(s).find(x => x.id === 'queue:sec')?.title).toBe('Information Security is a queue for 3 units');
  });

  it('detects loops of waits', () => {
    const s = addDependency(functional(), 'sec', 'desk').scenario;
    expect(findings(s).find(x => x.id === 'cycle')?.level).toBe('problem');
  });

  it('flags a stream-aligned team that waits for two others', () => {
    const s = updateUnit(functional(), 'dev', { teamType: 'stream-aligned' });
    expect(findings(s).some(x => x.id === 'stream:dev')).toBe(true);
  });

  it('only links to concepts that exist', () => {
    for (const t of TEMPLATES) for (const x of findings(t.build())) expect(ARTICLE_BY_ID.has(x.conceptId), x.conceptId).toBe(true);
  });
});

describe('scenario comparison', () => {
  it('reports moves, renames, new owners and removed waits as single changes', () => {
    const a = functional();
    let b: Scenario = cloneScenario(a, 'Proposed');
    b = moveUnit(b, 'qa', 'infra');
    b = updateUnit(b, 'dev', { name: 'Product Team', teamType: 'stream-aligned' });
    b = toggleOwner(b, 'acc-user-satisfaction', 'desk');
    b = { ...b, dependencies: b.dependencies.filter(d => !(d.from === 'dev' && d.to === 'qa')) };
    b = addUnit(b, 'cio', 'team', 'Platform').scenario;
    const texts = diffScenarios(a, b).map(c => c.text);
    expect(texts).toEqual(expect.arrayContaining([
      '“Testing” moves from Applications to Infrastructure & Operations.',
      '“Product Team”: renamed from “Development”; type none → Stream-aligned.',
      '“User satisfaction with IT”: nobody → Service Desk.',
      'Product Team no longer waits for Testing.',
      'New team “Platform” under CIO (5 people).',
    ]));
    const rows = compareMetrics(a, b);
    expect(rows.find(r => r.key === 'waits')).toMatchObject({ a: 8, b: 7 });
    expect(rows.find(r => r.key === 'accountabilityGaps')).toMatchObject({ a: 2, b: 1 });
  });

  it('identical scenarios have no changes', () => {
    const a = functional();
    expect(diffScenarios(a, cloneScenario(a, 'Copy'))).toEqual([]);
  });
});

describe('layout', () => {
  it('places every unit without overlap', () => {
    for (const t of TEMPLATES) {
      const s = t.build();
      const pos = [...layoutTree(s).values()];
      expect(pos).toHaveLength(s.units.length);
      for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) {
        const a = pos[i]!, b = pos[j]!;
        const overlap = Math.abs(a.x - b.x) < NODE_W && Math.abs(a.y - b.y) < NODE_H;
        expect(overlap, `${a.id} overlaps ${b.id}`).toBe(false);
      }
    }
  });
});

describe('cases as starting points', () => {
  it.each(CASE_LIBRARY)('$id converts into a valid tree with its waits', c => {
    const s = scenarioFromCase(c);
    expect(s.units.filter(u => u.parentId === null)).toHaveLength(1);
    const ids = new Set(s.units.map(u => u.id));
    for (const u of s.units) if (u.parentId) expect(ids.has(u.parentId)).toBe(true);
    for (const d of s.dependencies) { expect(ids.has(d.from)).toBe(true); expect(ids.has(d.to)).toBe(true); }
    const declared = c.structure.units.filter(x => x.kind !== 'service' && x.kind !== 'group').flatMap(x => (x.waitsFor ?? []).filter(t => c.structure.units.some(y => y.name === t && y.kind !== 'service')));
    expect(s.dependencies.length).toBe(declared.length);
  });
});
