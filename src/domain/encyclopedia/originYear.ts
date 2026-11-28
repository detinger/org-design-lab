import type { ConceptArticle } from './schema';

/**
 * Parse the earliest year referenced by a free-text `historicalPeriod` string.
 *
 * Handles the formats seen in the data:
 *  - exact year:        "1961"                       → 1961
 *  - decade:            "1980s"                       → 1980
 *  - ranges:            "1890s–1920s", "2008–present" → first token
 *  - annotated strings: "1950s–1990s (Toyota); 1990s–present (…)" → 1950
 *
 * Rule: scan left→right and take whichever comes first — a 4-digit year
 * (`1961`) or a decade token (`1980s`). A decade maps to its first year.
 * Returns null when no year/decade token is present.
 */
export function parseHistoricalPeriod(period: string | undefined | null): number | null {
  if (!period) return null;
  // Match a decade token (`1980s`) or a bare 4-digit year, left-to-right.
  const match = period.match(/\b(\d{3}0s|\d{4})\b/);
  const token = match?.[1];
  if (!token) return null;
  if (token.endsWith('s')) {
    // Decade → that decade's first year.
    return Number.parseInt(token.slice(0, -1), 10);
  }
  return Number.parseInt(token, 10);
}

/** Earliest `year` among a list of source references, or null. */
function earliestSourceYear(sources: Array<{ year?: number }>): number | null {
  const years = sources
    .map(s => s.year)
    .filter((y): y is number => typeof y === 'number' && Number.isFinite(y));
  return years.length ? Math.min(...years) : null;
}

/**
 * Derive a concept's origin year (a number) for timeline placement.
 *
 * Priority:
 *  1. The earliest year/decade mentioned in `historicalPeriod`.
 *  2. Else the earliest `year` among `primarySources`.
 *  3. Else the earliest `year` among `supplementalSources`.
 *  4. Else null (the concept is "undated").
 */
export function deriveOriginYear(article: ConceptArticle): number | null {
  const fromPeriod = parseHistoricalPeriod(article.historicalPeriod);
  if (fromPeriod !== null) return fromPeriod;

  const fromPrimary = earliestSourceYear(article.primarySources ?? []);
  if (fromPrimary !== null) return fromPrimary;

  const fromSupplemental = earliestSourceYear(article.supplementalSources ?? []);
  if (fromSupplemental !== null) return fromSupplemental;

  return null;
}
