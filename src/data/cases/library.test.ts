import { describe, expect, it } from 'vitest';
import { CASE_BY_ID, CASE_LIBRARY, caseStepIds } from './index';
import { ARTICLE_BY_ID } from '@/data/encyclopedia';
import { LESSON_BY_ID } from '@/data/learning/paths';

describe('case library', () => {
  it('has six cases with unique ids, ecommerce first', () => {
    expect(CASE_LIBRARY).toHaveLength(6);
    expect(new Set(CASE_LIBRARY.map(c => c.id)).size).toBe(6);
    expect(CASE_LIBRARY[0]!.id).toBe('ecommerce-platform');
    expect(CASE_BY_ID.get('campus-it')).toBeDefined();
  });

  it.each(CASE_LIBRARY)('$id has a readable brief and structure', c => {
    expect(c.context.length).toBeGreaterThan(100);
    expect(c.strategy.length).toBeGreaterThan(0);
    expect(c.constraints.length).toBeGreaterThan(0);
    expect(c.symptoms.length).toBeGreaterThan(0);
    expect(c.structure.units.length).toBeGreaterThanOrEqual(5);
    const names = new Set(c.structure.units.map(u => u.name));
    for (const u of c.structure.units) for (const w of u.waitsFor ?? []) expect(names.has(w), `${c.id}: ${u.name} waits for unknown ${w}`).toBe(true);
  });

  it.each(CASE_LIBRARY)('$id has 3–4 well-formed decisions', c => {
    expect(c.decisions.length).toBeGreaterThanOrEqual(3);
    expect(c.decisions.length).toBeLessThanOrEqual(4);
    expect(new Set(c.decisions.map(d => d.id)).size).toBe(c.decisions.length);
    expect(c.decisions.map(d => d.id)).not.toContain('brief');
    expect(c.decisions.map(d => d.id)).not.toContain('debrief');
    for (const d of c.decisions) {
      expect(d.options.length, `${c.id}/${d.id}`).toBeGreaterThanOrEqual(3);
      expect(new Set(d.options.map(o => o.id)).size).toBe(d.options.length);
      expect(d.options.some(o => o.verdict === 'strong'), `${c.id}/${d.id} strong`).toBe(true);
      expect(d.options.some(o => o.verdict === 'weak'), `${c.id}/${d.id} weak`).toBe(true);
      for (const o of d.options) expect(o.feedback.trim().length, `${c.id}/${d.id}/${o.id}`).toBeGreaterThan(40);
      expect(d.takeaway.trim().length).toBeGreaterThan(20);
    }
    expect(caseStepIds(c)).toEqual([...c.decisions.map(d => d.id), 'debrief']);
  });

  it.each(CASE_LIBRARY)('$id has a debrief and resolvable links', c => {
    expect(c.debrief.paragraphs.length).toBeGreaterThan(0);
    expect(c.debrief.limits.length).toBeGreaterThan(0);
    expect(c.debrief.prompts.length).toBeGreaterThan(0);
    const concepts = [...c.conceptIds, ...c.decisions.flatMap(d => d.conceptIds ?? [])];
    for (const id of concepts) expect(ARTICLE_BY_ID.has(id), `${c.id}: concept ${id}`).toBe(true);
    for (const id of c.lessonIds ?? []) expect(LESSON_BY_ID.has(id), `${c.id}: lesson ${id}`).toBe(true);
  });
});
