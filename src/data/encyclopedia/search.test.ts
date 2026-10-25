import { describe, expect, it } from 'vitest';
import { ALL_ARTICLES, searchArticles } from './index';

const ids = (q: string) => searchArticles(q).map(a => a.id);

describe('searchArticles', () => {
  it('returns everything for an empty query', () => {
    expect(searchArticles('  ')).toHaveLength(ALL_ARTICLES.length);
  });

  it('ranks a title match first', () => {
    expect(ids('team topologies')[0]).toBe('team-topologies');
  });

  it('matches aliases and abbreviations', () => {
    expect(ids('VSM')).toContain('vsm-beer');
    expect(ids('SRE')[0]).toBe('site-reliability-engineering');
  });

  it('ignores accents and case (Croatian aliases)', () => {
    expect(ids('organizacijska kultura')).toContain('schein-culture');
    expect(ids('upravljanje it')).toContain('it-governance');
  });

  it('tolerates prefixes and small typos', () => {
    expect(ids('conwa')).toContain('conways-law');
    expect(ids('bureacracy')).toContain('bureaucracy-weber');
  });

  it('finds articles by author', () => {
    expect(ids('Weber')).toContain('bureaucracy-weber');
  });
});
