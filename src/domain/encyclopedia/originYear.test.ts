import { describe, expect, it } from 'vitest';
import type { ConceptArticle } from './schema';
import { deriveOriginYear, parseHistoricalPeriod } from './originYear';

describe('parseHistoricalPeriod', () => {
  it('parses an exact year', () => {
    expect(parseHistoricalPeriod('1961')).toBe(1961);
  });

  it('parses a decade token to its first year', () => {
    expect(parseHistoricalPeriod('1980s')).toBe(1980);
    expect(parseHistoricalPeriod('1950s')).toBe(1950);
  });

  it('takes the first token of a decade range', () => {
    expect(parseHistoricalPeriod('1890s–1920s')).toBe(1890);
    expect(parseHistoricalPeriod('1960s–1980s')).toBe(1960);
  });

  it('takes the first token of a year–present range', () => {
    expect(parseHistoricalPeriod('2008–present')).toBe(2008);
    expect(parseHistoricalPeriod('1951–present')).toBe(1951);
  });

  it('handles a hyphen as well as an en-dash', () => {
    expect(parseHistoricalPeriod('1970s-1990s')).toBe(1970);
  });

  it('parses the earliest token from an annotated multi-clause string', () => {
    expect(
      parseHistoricalPeriod('1950s–1990s (Toyota); 1990s–present (generalisation)'),
    ).toBe(1950);
    expect(
      parseHistoricalPeriod('1970s (Intel); 1999–present (Google popularisation)'),
    ).toBe(1970);
  });

  it('returns null for missing or unparseable input', () => {
    expect(parseHistoricalPeriod(undefined)).toBeNull();
    expect(parseHistoricalPeriod('')).toBeNull();
    expect(parseHistoricalPeriod('ancient history')).toBeNull();
  });
});

function makeArticle(partial: Partial<ConceptArticle>): ConceptArticle {
  return {
    id: 'x',
    title: 'X',
    aliases: [],
    summary: '',
    category: 'classic',
    kind: 'theory',
    authors: [],
    primarySources: [],
    supplementalSources: [],
    evidenceClass: 'theory',
    sections: {
      problem: '', mechanism: '', itExample: '', howToApply: '',
      strengths: [], limits: [], comparisons: [], whenNotToUse: [], misconceptions: [],
    },
    linkedConceptIds: [],
    visualizations: [],
    exercises: [],
    lastReviewed: '2024-01-01',
    provenance: [],
    reviewStatus: 'draft',
    ...partial,
  };
}

describe('deriveOriginYear', () => {
  it('prefers historicalPeriod over sources', () => {
    const a = makeArticle({
      historicalPeriod: '1980s–1990s',
      primarySources: [{ title: 'p', authorOrOrganization: 'a', sourceType: 'book', year: 1900 }],
    });
    expect(deriveOriginYear(a)).toBe(1980);
  });

  it('falls back to earliest primary source year', () => {
    const a = makeArticle({
      primarySources: [
        { title: 'p1', authorOrOrganization: 'a', sourceType: 'book', year: 1999 },
        { title: 'p2', authorOrOrganization: 'a', sourceType: 'book', year: 1987 },
      ],
    });
    expect(deriveOriginYear(a)).toBe(1987);
  });

  it('falls back to supplemental sources when primaries lack years', () => {
    const a = makeArticle({
      primarySources: [{ title: 'p', authorOrOrganization: 'a', sourceType: 'book' }],
      supplementalSources: [
        { title: 's', authorOrOrganization: 'a', sourceType: 'paper', year: 2012 },
      ],
    });
    expect(deriveOriginYear(a)).toBe(2012);
  });

  it('returns null when nothing is dated', () => {
    const a = makeArticle({
      primarySources: [{ title: 'p', authorOrOrganization: 'a', sourceType: 'book' }],
    });
    expect(deriveOriginYear(a)).toBeNull();
  });
});
