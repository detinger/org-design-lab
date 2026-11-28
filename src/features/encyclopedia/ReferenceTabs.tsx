import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Maximize, Minus, Plus, RotateCcw } from 'lucide-react';
import type { ConceptArticle, ConceptCategory } from '@/domain/encyclopedia/schema';
import { CATEGORY } from './categories';
import { ALL_ARTICLES, TIMELINE_EVENTS } from '@/data/encyclopedia/index';
import { deriveOriginYear } from '@/domain/encyclopedia/originYear';
import SAVED_MAP from '@/data/encyclopedia/mapLayout.json';

// ─── Timeline: a map of organisation design ─────────────────────────────────
// Drawn in the manner of a "map of the sciences" poster: decades as alternating green and white columns,
// one horizontal track (with an arrow) per stream of thought, and each concept as a shaded bubble on its
// track at its year — sized by how connected it is — with thin lines to the earlier ideas it builds on, and
// its authors beside it. Bubbles can be dragged; Export JSON saves the arrangement, which (put in
// src/data/encyclopedia/mapLayout.json) becomes the map's default.

/** A concept placed on the map. */
interface MapConcept {
  id: string;
  year: number;
  title: string;
  /** The name shown in the bubble (a shorter form of long titles). */
  name: string;
  description: string;
  category: ConceptCategory;
  /** Who it comes from (the label beside the bubble, in bold). */
  people: string;
  /** Their key work (in italics under the names). */
  work: string;
  /** Concepts it links to (both directions), among the dated ones. */
  links: string[];
  major: boolean;
}

/** Curated events indexed by the concept they describe — used for descriptions and significance. */
const EVENT_BY_CONCEPT = new Map(
  TIMELINE_EVENTS.filter(e => e.conceptId).map(e => [e.conceptId as string, e]),
);

/** Clip a summary to a short length on a word boundary. */
function clip(text: string, max = 170): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

/** Bubble names for long titles — what the concept is usually called in conversation. */
const SHORT_NAME: Record<string, string> = {
  'administrative-principles-fayol': 'Administrative Principles',
  'bureaucracy-weber': 'Bureaucracy',
  'knowledge-worker': 'Knowledge Work',
  'mintzberg-structures': 'Structural Configurations',
  'senge-learning-organization': 'Learning Organization',
  'ashby-requisite-variety': 'Requisite Variety',
  'vsm-beer': 'Viable System Model',
  'platform-engineering': 'Platform Engineering',
  'agile-manifesto': 'Agile Manifesto',
  'site-reliability-engineering': 'Site Reliability Engineering',
  'schein-culture': "Schein's Culture Model",
  'cvf-culture': 'Competing Values',
  'westrum-culture': 'Westrum Typology',
  okr: 'OKR',
  'hawthorne-studies': 'Hawthorne Studies',
  'follett-power-with': 'Power-With',
  'barnard-cooperative-system': 'Cooperative System',
  'mcgregor-theory-x-y': 'Theory X & Y',
  'span-and-layers': 'Span of Control',
  'queueing-variability': 'Queueing & Variability',
  'safe-framework': 'SAFe',
  devsecops: 'DevSecOps',
  'iso-38500': 'ISO/IEC 38500',
  'ai-governance-nist': 'NIST AI RMF',
  'decision-rights-raci': 'Decision Rights & RACI',
  'wip-limits': 'WIP Limits',
  'developer-experience': 'Developer Experience',
  'maslow-needs': "Maslow's Hierarchy",
  'herzberg-two-factor': 'Two-Factor Theory',
  'meadows-leverage': 'Leverage Points',
  less: 'LeSS',
  'star-model': 'Star Model',
};
const nameOf = (a: ConceptArticle) => SHORT_NAME[a.id] ?? a.title.replace(/\s*\([^)]*\)\s*$/, '');

/** Author labels where the listed authors don't read well as names. */
const PEOPLE: Record<string, string> = {
  'agile-manifesto': 'Beck, Fowler, Schwaber et al.',
  'platform-engineering': 'Luca Galante et al.',
  devops: 'Patrick Debois & Gene Kim',
  'site-reliability-engineering': 'Ben Treynor Sloss',
  'lean-thinking': 'Taiichi Ohno; Womack & Jones',
  nexus: 'Ken Schwaber',
  'iso-38500': 'ISO/IEC',
};
/** One or two names in full ("A & B"); more as "A et al.". */
function peopleOf(a: ConceptArticle): string {
  if (PEOPLE[a.id]) return PEOPLE[a.id]!;
  const names = a.authors.map(x => x.name);
  if (names.length <= 1) return names[0] ?? '';
  return names.length === 2 ? `${names[0]} & ${names[1]}` : `${names[0]} et al.`;
}
/** The key work: the first primary source's title, without its subtitle, clipped. */
function workOf(a: ConceptArticle): string {
  const t = (a.primarySources[0]?.title ?? '').split(':')[0]!.replace(/\s*\([^)]*\)\s*$/, '').trim();
  return t.length > 40 ? `${t.slice(0, 39).trimEnd()}…` : t;
}

const DATED = ALL_ARTICLES
  .map(a => ({ a, year: deriveOriginYear(a) }))
  .filter((d): d is { a: ConceptArticle; year: number } => d.year !== null);
const DATED_IDS = new Set(DATED.map(d => d.a.id));

/** All concepts with a derivable origin year, oldest first. */
const CONCEPTS: MapConcept[] = DATED.map(({ a, year }) => {
  const event = EVENT_BY_CONCEPT.get(a.id);
  const back = DATED.filter(d => d.a.linkedConceptIds.includes(a.id)).map(d => d.a.id);
  return {
    id: a.id, year, title: a.title, name: nameOf(a),
    description: event?.description ?? clip(a.summary),
    category: a.category,
    people: peopleOf(a),
    work: workOf(a),
    links: [...new Set([...a.linkedConceptIds.filter(id => DATED_IDS.has(id) && id !== a.id), ...back])],
    major: event?.significance === 'major',
  };
}).sort((a, b) => a.year - b.year || a.title.localeCompare(b.title));

/** Concepts without any derivable date — surfaced as a visible count, not dropped silently. */
const UNDATED_COUNT = ALL_ARTICLES.length - CONCEPTS.length;

// ─── Streams (the horizontal tracks) ─────────────────────────────────────────

interface Stream { id: string; label: string; categories: ConceptCategory[] }
const STREAMS: Stream[] = [
  { id: 'structure', label: 'Structure & governance', categories: ['classic', 'governance'] },
  { id: 'people', label: 'People & culture', categories: ['human', 'culture'] },
  { id: 'systems', label: 'Systems & measurement', categories: ['systems', 'measurement'] },
  { id: 'design', label: 'Organisation design & strategy', categories: ['org-design', 'strategy'] },
  { id: 'agile', label: 'Agile, DevOps & AI', categories: ['agile', 'it-operations', 'ai'] },
];
const STREAM_OF = new Map<ConceptCategory, number>(STREAMS.flatMap((s, i) => s.categories.map(c => [c, i] as const)));

// ─── Geometry (world px at zoom 1) ───────────────────────────────────────────

const RULER_MIN = 1890;
const RULER_MAX = 2030;
const DECADES: number[] = [];
for (let y = RULER_MIN; y < RULER_MAX; y += 10) DECADES.push(y);
// Each decade column is as wide as it is busy (like the poster merging its sparse early decades): a quiet decade
// is narrow, the crowded 1990s–2010s get room for their bubbles to sit near their year.
const DECADE_W = new Map(DECADES.map(d => [d, 200 + 72 * CONCEPTS.filter(c => c.year >= d && c.year < d + 10).length]));
const DECADE_X = new Map<number, number>();
const EDGE_PAD = 450; // white room left of the first decade, wide enough for the longest stream name
{ let x = EDGE_PAD; for (const d of DECADES) { DECADE_X.set(d, x); x += DECADE_W.get(d)!; } }
const RIGHT_PAD = 300; // room after the last decade for the arrows and the stream names again
const INNER_W = [...DECADE_W.values()].reduce((a, b) => a + b, 0);
const TRACK_W = EDGE_PAD + INNER_W + RIGHT_PAD;
const TITLE_H = 6; // margin above the decade labels
const LABEL_H = 44; // the decade labels across the top of the columns
const TRACK_GAP = 172; // vertical distance between streams
const FIRST_TRACK = TITLE_H + LABEL_H + TRACK_GAP / 2;
// Below the last track: room for its bubbles' author labels, which sit underneath like everyone else's.
const CONTENT_H = FIRST_TRACK + (STREAMS.length - 1) * TRACK_GAP + TRACK_GAP / 2 + 62;
const trackY = (i: number) => FIRST_TRACK + i * TRACK_GAP;
const decadeOf = (year: number) => Math.min(RULER_MAX - 10, Math.max(RULER_MIN, Math.floor(year / 10) * 10));
const yearToX = (year: number) => {
  const d = decadeOf(year);
  return DECADE_X.get(d)! + ((year - d) / 10) * DECADE_W.get(d)!;
};

// ─── Bubbles: size and place ─────────────────────────────────────────────────

interface Bubble { c: MapConcept; stream: number; r: number; x: number; y: number; fontSize: number; label: string }

/** The saved arrangement (an Export JSON file): bubble centres by concept id. */
const SAVED_AT = new Map(
  (SAVED_MAP as { bubbles: Array<{ id: string; x: number; y: number }> }).bubbles.map(b => [b.id, { x: b.x, y: b.y }]),
);

const SOFT_HYPHEN = '\u00AD';
const VOWEL = /[aeiouyAEIOUY]/;
/**
 * Lets a long word break inside a small bubble with a soft hyphen at a syllable-like boundary near its middle:
 * between two consonants that sit between vowels ("Objec-tives", "Charac-teristics"), else before a single
 * consonant ("Organi-zation"); twice for very long words. Possessives and short words are left whole. Soft hyphens
 * only show when the line actually breaks there.
 */
/** Where the heuristic would break awkwardly, the proper breaks (a '-' marks each). */
const BREAKS: Record<string, string> = {
  Administrative: 'Admin-istra-tive', Bureaucracy: 'Bureau-cracy', Sociocracy: 'Socio-cracy', Cooperative: 'Coop-erative',
  Rationality: 'Ration-ality', Sociotechnical: 'Socio-tech-nical', Functional: 'Func-tional', Configurations: 'Config-ura-tions',
  Characteristics: 'Charac-teris-tics', Engineering: 'Engi-neer-ing',
};

function hyphenate(word: string): string {
  // A compound already breaks at its own hyphen; only its long parts need more.
  if (word.includes('-')) return word.split('-').map(hyphenate).join('-');
  if (BREAKS[word]) return BREAKS[word]!.replace(/-/g, SOFT_HYPHEN);
  if (word.length < 10 || /['’]/.test(word)) return word;
  const isVowel = (ch: string | undefined) => !!ch && VOWEL.test(ch);
  const isLetter = (ch: string | undefined) => !!ch && /[a-z]/i.test(ch);
  const cut = (w: string): [string, string] | null => {
    let best = -1, bestScore = Infinity;
    const mid = w.length / 2;
    for (let i = 3; i <= w.length - 3; i++) {
      const a = w[i - 1], b = w[i];
      if (!isLetter(a) || !isLetter(b)) continue;
      const vccv = !isVowel(a) && !isVowel(b) && isVowel(w[i - 2]) && isVowel(w[i + 1]);
      const vcv = isVowel(a) && !isVowel(b) && isVowel(w[i + 1]);
      if (!vccv && !vcv) continue;
      const score = Math.abs(i - mid) + (vccv ? 0 : 1) - (i > mid ? 0.1 : 0);
      if (score < bestScore) { bestScore = score; best = i; }
    }
    return best > 0 ? [w.slice(0, best), w.slice(best)] : null;
  };
  const halves = cut(word);
  if (!halves) return word;
  return halves.map(h => (h.length >= 9 ? (cut(h) ?? [h]).join(SOFT_HYPHEN) : h)).join(SOFT_HYPHEN);
}
const hyphenateName = (name: string) => name.split(' ').map(hyphenate).join(' ');
/** The pieces a word can wrap into — at soft hyphens and after real ones — each with the width it takes in
 *  characters when a line ends on it (a soft-hyphen break adds its hyphen). */
const piecesOf = (word: string): Array<{ chars: number; last: number }> => {
  const out: Array<{ chars: number; last: number }> = [];
  const soft = word.split(SOFT_HYPHEN);
  soft.forEach((part, i) => {
    const hard = part.split(/(?<=-)/);
    hard.forEach((h, j) => out.push({ chars: h.length, last: h.length + (i < soft.length - 1 && j === hard.length - 1 ? 1 : 0) }));
  });
  return out;
};
/** The longest piece a name can be broken into, in characters. */
const longestPiece = (label: string) => Math.max(...label.split(' ').flatMap(w => piecesOf(w).map(p => p.last)));

/**
 * Bubble radius by importance: from 40 for a concept with few links up to ~72 for the most connected (links counted
 * up to 12, on a square-root scale so the middle still differs), plus 10 for a landmark on the timeline — and
 * always big enough for its name.
 */
const radiusOf = (c: MapConcept) => {
  const linked = Math.max(0, Math.min(12, c.links.length) - 2) / 10;
  const importance = 40 + 32 * Math.sqrt(linked) + (c.major ? 10 : 0);
  return Math.round(Math.min(84, Math.max(importance, c.name.length * 1.8)));
};

/** Average width of a bold character, in ems, for estimating how a bubble's name wraps. */
const CHAR_W = 0.67;

/** How many lines `label` wraps to at `font` px within `width` (greedy, breaking at spaces or soft hyphens). */
function lineCount(label: string, font: number, width: number): number {
  const ch = font * CHAR_W;
  let lines = 1, used = 0;
  for (const word of label.split(' ')) {
    piecesOf(word).forEach((piece, i) => {
      const w = piece.last * ch; // a broken piece carries its hyphen
      const gap = used && i === 0 ? ch : 0;
      if (used && used + gap + w > width) { lines++; used = w; } else used += gap + piece.chars * ch;
    });
  }
  return lines;
}

/** The largest font (11.5–24px) at which the (hyphenated) name fits inside the circle, across and down. */
function fitFont(label: string, r: number): number {
  for (let f = 24; f > 11.5; f -= 0.5) {
    if (longestPiece(label) * f * CHAR_W <= 1.5 * r && lineCount(label, f, 1.5 * r) * f * 1.14 <= 1.3 * r) return f;
  }
  return 11.5;
}

/**
 * Places every bubble on its stream at its year, then relaxes them so none overlap: each step pulls a bubble
 * toward its own year and stream, then pushes overlapping pairs apart; a final pass only separates. Bubbles stay
 * within their stream's band. A bubble with a saved position is pinned there and only nudges the others.
 * Deterministic, so the map is the same every time.
 */
function placeBubbles(concepts: MapConcept[], saved: Map<string, { x: number; y: number }>): Bubble[] {
  const bs: Bubble[] = concepts.map((c, i) => {
    const stream = STREAM_OF.get(c.category) ?? 0;
    const label = hyphenateName(c.name);
    // Big enough for the name: its longest piece across the circle at a readable size.
    const r = Math.max(radiusOf(c), Math.ceil((longestPiece(label) * CHAR_W * 12) / 1.5));
    const at = saved.get(c.id);
    return { c, stream, r, x: at?.x ?? yearToX(c.year) + ((i % 5) - 2) * 2, y: at?.y ?? trackY(stream) + ((i % 3) - 1) * 3, fontSize: fitFont(label, r), label };
  });
  const pinned = (b: Bubble) => saved.has(b.c.id);
  if (bs.every(pinned)) return bs.sort((a, b) => a.c.year - b.c.year || a.c.title.localeCompare(b.c.title));
  const band = (b: Bubble) => TRACK_GAP / 2 - b.r - 4;
  // Each bubble reserves its circle plus room for its author label underneath (the label's width, centred), so
  // bubbles spread along their track far enough apart that every label fits below its own bubble. Time on the map
  // is approximate, so a bubble may drift a few years from its date to make that room.
  const foot = new Map(bs.map(b => {
    const z = b.c.people ? labelSize(b.c) : { w: 0, h: 0 };
    return [b, { hw: Math.max(b.r, z.w / 2) + 7, above: b.r + 3, below: b.r + 5 + z.h + 4 }] as const;
  }));
  const maxHw = Math.max(...[...foot.values()].map(f => f.hw));
  const separate = () => {
    bs.sort((a, b) => a.x - b.x);
    for (let i = 0; i < bs.length; i++) {
      const a = bs[i]!, fa = foot.get(a)!;
      for (let j = i + 1; j < bs.length; j++) {
        const b = bs[j]!, fb = foot.get(b)!;
        if (b.x - a.x >= fa.hw + maxHw) break;
        const ox = fa.hw + fb.hw - (b.x - a.x);
        if (ox <= 0) continue;
        const oy = Math.min(a.y + fa.below, b.y + fb.below) - Math.max(a.y - fa.above, b.y - fb.above);
        if (oy <= 0 || (pinned(a) && pinned(b))) continue;
        const pa = pinned(a) ? 0 : pinned(b) ? 1 : 0.5, pb = 1 - pa;
        if (oy < ox * 0.3) {
          // Cheaper to part them vertically: the upper one up, the lower one down.
          const dir = a.y <= b.y ? 1 : -1;
          a.y -= dir * oy * pa; b.y += dir * oy * pb;
        } else {
          a.x -= ox * pa; b.x += ox * pb;
        }
      }
    }
    for (const b of bs) {
      if (pinned(b)) continue;
      const ty = trackY(b.stream), lim = Math.max(0, band(b));
      b.y = Math.min(ty + lim, Math.max(ty - lim, b.y));
    }
  };
  for (let step = 0; step < 260; step++) {
    for (const b of bs) {
      if (pinned(b)) continue;
      b.x += (yearToX(b.c.year) - b.x) * 0.08;
      b.y += (trackY(b.stream) - b.y) * 0.08;
    }
    separate();
  }
  for (let step = 0; step < 80; step++) separate();
  return bs.sort((a, b) => a.c.year - b.c.year || a.c.title.localeCompare(b.c.title));
}

/** Lines join ideas close in time; a link across more years than this would cross most of the map. */
const LINEAGE_MAX_YEARS = 30;

/** Each concept's line back to the ideas it builds on: its most recent earlier linked concept, if it is recent. */
function lineagePairs(concepts: MapConcept[]): Array<[string, string]> {
  const byId = new Map(concepts.map(c => [c.id, c]));
  const seen = new Set<string>();
  const out: Array<[string, string]> = [];
  for (const c of concepts) {
    const parent = c.links
      .map(id => byId.get(id)!)
      .filter(p => p.year < c.year || (p.year === c.year && p.id < c.id))
      .sort((a, b) => b.year - a.year || a.id.localeCompare(b.id))[0];
    if (!parent || c.year - parent.year > LINEAGE_MAX_YEARS) continue;
    const key = [c.id, parent.id].sort().join('|');
    if (seen.has(key)) continue;
    seen.add(key);
    out.push([parent.id, c.id]);
  }
  return out;
}

// ─── Author labels ───────────────────────────────────────────────────────────
// Beside each bubble, like the poster: the people in bold, their key work in italics beneath. Each label takes the
// first spot around its bubble (below, above, beside, diagonal) that overlaps no bubble and no other label; the
// most connected concepts choose first.

interface Label { id: string; x: number; y: number; w: number; h: number; align: 'left' | 'center' | 'right'; people: string[]; work: string[] }

const LABEL_MAX_W = 176;
const NAME_FONT = 12.5;
const WORK_FONT = 11.5;
const LINE_H = 1.18;

/** Text width in px for a font — measured on a canvas when there is one, else estimated. */
const measurer = (() => {
  let ctx: CanvasRenderingContext2D | null = null;
  let family = 'Inter, system-ui, sans-serif';
  if (typeof document !== 'undefined') {
    ctx = document.createElement('canvas').getContext('2d');
    family = getComputedStyle(document.body).fontFamily || family;
  }
  return (text: string, font: string) => {
    if (!ctx) return text.length * (parseFloat(font.split(' ').find(p => p.endsWith('px')) ?? '12') * 0.56);
    ctx.font = `${font} ${family}`;
    return ctx.measureText(text).width;
  };
})();

/** Greedy word wrap to `max` px; returns the lines. */
function wrap(text: string, font: string, max: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && measurer(next, font) > max) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** A label's lines and box size, measured once per concept. */
const labelSizes = new Map<string, { people: string[]; work: string[]; w: number; h: number }>();
function labelSize(c: MapConcept) {
  let z = labelSizes.get(c.id);
  if (!z) {
    const nameFont = `700 ${NAME_FONT}px`, workFont = `italic 400 ${WORK_FONT}px`;
    const people = wrap(c.people, nameFont, LABEL_MAX_W);
    const work = c.work ? wrap(`(${c.work})`, workFont, LABEL_MAX_W) : [];
    const w = Math.ceil(Math.max(...people.map(t => measurer(t, nameFont)), ...work.map(t => measurer(t, workFont)))) + 2;
    const h = Math.ceil(people.length * NAME_FONT * LINE_H + work.length * WORK_FONT * LINE_H);
    z = { people, work, w, h };
    labelSizes.set(c.id, z);
  }
  return z;
}

/** Where the streams are drawn — each track (with its arrowhead) and its name at both ends — as rectangles a
 *  label should keep off. */
function streamObstacles(): Array<{ x: number; y: number; w: number; h: number }> {
  const out: Array<{ x: number; y: number; w: number; h: number }> = [];
  const x0 = 26, x1 = TRACK_W - 46;
  STREAMS.forEach((st, i) => {
    const y = trackY(i);
    out.push({ x: x0, y: y - 7, w: x1 - x0, h: 14 }); // the track
    out.push({ x: x1 - 32, y: y - 17, w: 34, h: 34 }); // its arrowhead
    const nameW = measurer(st.label.toUpperCase(), '800 15px') + st.label.length * 15 * 0.06;
    out.push({ x: x0 + 12, y: y - 38, w: nameW + 4, h: 20 }); // the name at the start
    out.push({ x: x1 - 42 - nameW, y: y - 38, w: nameW + 4, h: 20 }); // and before the arrow
  });
  return out;
}

function placeLabels(bubbles: Bubble[]): Label[] {
  const placed: Label[] = [];
  const top = TITLE_H + LABEL_H - 6, bottom = CONTENT_H - 22, left = 24, right = TRACK_W - 24;
  const blocked = streamObstacles();
  const hitsBubble = (x: number, y: number, w: number, h: number) => bubbles.some(b => {
    const cx = Math.max(x, Math.min(b.x, x + w)), cy = Math.max(y, Math.min(b.y, y + h));
    return Math.hypot(b.x - cx, b.y - cy) < b.r + 3;
  });
  const hitsLabel = (x: number, y: number, w: number, h: number) =>
    placed.some(l => x < l.x + l.w + 4 && l.x < x + w + 4 && y < l.y + l.h + 2 && l.y < y + h + 2);
  const hitsStream = (x: number, y: number, w: number, h: number) =>
    blocked.some(o => x < o.x + o.w && o.x < x + w && y < o.y + o.h && o.y < y + h);
  for (const b of [...bubbles].sort((p, q) => q.r - p.r || p.c.year - q.c.year)) {
    if (!b.c.people) continue;
    const { people, work, w, h } = labelSize(b.c);
    const g = 5, d = b.r * 0.72, ty = trackY(b.stream);
    // Beside the bubble, but above or below its track rather than across it.
    const sideAbove = Math.min(b.y - h / 2, ty - 9 - h), sideBelow = Math.max(b.y - h / 2, ty + 9);
    const spots: Array<[number, number, Label['align']]> = [
      [b.x - w / 2, b.y + b.r + g, 'center'], [b.x - w / 2, b.y - b.r - g - h, 'center'],
      [b.x + b.r + g, b.y - h / 2, 'left'], [b.x - b.r - g - w, b.y - h / 2, 'right'],
      [b.x + b.r * 0.85 + g, sideBelow, 'left'], [b.x + b.r * 0.85 + g, sideAbove, 'left'],
      [b.x - b.r * 0.85 - g - w, sideBelow, 'right'], [b.x - b.r * 0.85 - g - w, sideAbove, 'right'],
      [b.x + d, b.y + d, 'left'], [b.x + d, b.y - d - h, 'left'], [b.x - d - w, b.y + d, 'right'], [b.x - d - w, b.y - d - h, 'right'],
      [b.x - w / 2 + w / 3, b.y + b.r + g, 'center'], [b.x - w / 2 - w / 3, b.y + b.r + g, 'center'],
      [b.x - w / 2 + w / 3, b.y - b.r - g - h, 'center'], [b.x - w / 2 - w / 3, b.y - b.r - g - h, 'center'],
      [b.x - w / 2, b.y + b.r + g + 16, 'center'], [b.x - w / 2, b.y - b.r - g - h - 16, 'center'],
    ];
    // Last resort: two wider rings of spots around the bubble, every 30°.
    for (const extra of [10, 34]) {
      for (let deg = 0; deg < 360; deg += 30) {
        const c = Math.cos((deg * Math.PI) / 180), sn = Math.sin((deg * Math.PI) / 180);
        const cx = b.x + c * (b.r + g + w / 2 + extra), cy = b.y + sn * (b.r + g + h / 2 + extra);
        spots.push([cx - w / 2, cy - h / 2, c > 0.3 ? 'left' : c < -0.3 ? 'right' : 'center']);
      }
    }
    const inFrame = (x: number, y: number) => x >= left && x + w <= right && y >= top && y + h <= bottom;
    const ok = (x: number, y: number) => inFrame(x, y) && !hitsBubble(x, y, w, h);
    // Best: clear of bubbles, labels and the streams; then give way on another label before covering a track.
    const free = spots.find(([x, y]) => ok(x, y) && !hitsLabel(x, y, w, h) && !hitsStream(x, y, w, h))
      ?? spots.find(([x, y]) => ok(x, y) && !hitsStream(x, y, w, h))
      ?? spots.find(([x, y]) => ok(x, y) && !hitsLabel(x, y, w, h))
      ?? spots.find(([x, y]) => ok(x, y))
      ?? spots[0]!;
    placed.push({ id: b.c.id, x: free[0], y: free[1], w, h, align: free[2], people, work });
  }
  return placed;
}

let cached: { bubbles: Bubble[]; lines: Array<[string, string]>; labels: Label[] } | null = null;
const getMap = () => {
  if (!cached) {
    const bubbles = placeBubbles(CONCEPTS, SAVED_AT);
    cached = { bubbles, lines: lineagePairs(CONCEPTS), labels: placeLabels(bubbles) };
  }
  return cached;
};

// ─── Zoom ─────────────────────────────────────────────────────────────────────

const ZOOM_MAX = 2.5;
const ZOOM_MIN = 0.3;
const ZOOM_STEP = 0.15;
const clampZoom = (z: number) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));
/** The zoom at which the map's height exactly fills a viewport `vh` px tall. */
const heightZoom = (vh: number) => clampZoom(vh / CONTENT_H || 1);

// ─── Drawing ──────────────────────────────────────────────────────────────────

/** The map itself, at zoom 1: frame, title, decade columns, stream tracks, lineage lines and bubbles. */
function ConceptMap({ bubbles, lines, labels, dragging, onHover, onBubbleDown }: {
  bubbles: Bubble[];
  lines: Array<[string, string]>;
  labels: Label[];
  dragging: string | null;
  onHover: (b: Bubble | null) => void;
  onBubbleDown: (b: Bubble, e: React.PointerEvent) => void;
}) {
  const at = new Map(bubbles.map(b => [b.c.id, b]));
  return (
    <div className="ref-map" style={{ width: TRACK_W, height: CONTENT_H }}>
      <svg className="ref-map-svg" width={TRACK_W} height={CONTENT_H} viewBox={`0 0 ${TRACK_W} ${CONTENT_H}`} aria-hidden="true">
        {/* The board fills the whole window; decade columns run its full height. */}
        <rect className="ref-map-frame-fill" x="0" y="0" width={TRACK_W} height={CONTENT_H} />
        {DECADES.map((d, i) => (
          <g key={d}>
            {i % 2 === 0 && <rect className="ref-map-column" x={yearToX(d)} y="0" width={DECADE_W.get(d)} height={CONTENT_H} />}
            <text className={`ref-map-decade${i % 2 === 0 ? ' on-green' : ''}`} x={yearToX(d) + DECADE_W.get(d)! / 2} y={TITLE_H + 32} textAnchor="middle">{d}s</text>
          </g>
        ))}
        {/* Streams: a thick grey track with an arrowhead, named at both ends — at the start and just before the arrow. */}
        {STREAMS.map((s, i) => {
          const y = trackY(i), x0 = 26, x1 = TRACK_W - 46;
          return (
            <g key={s.id}>
              <line className="ref-map-track-edge" x1={x0} y1={y} x2={x1 - 18} y2={y} />
              <line className="ref-map-track" x1={x0} y1={y} x2={x1 - 18} y2={y} />
              <polygon className="ref-map-arrow" points={`${x1},${y} ${x1 - 30},${y - 15} ${x1 - 30},${y + 15}`} />
              <text className="ref-map-stream" x={x0 + 14} y={y - 22}>{s.label}</text>
              <text className="ref-map-stream" x={x1 - 40} y={y - 22} textAnchor="end">{s.label}</text>
            </g>
          );
        })}
        {/* Lineage: thin lines from each concept back to the idea it most recently builds on. */}
        {lines.map(([from, to]) => {
          const a = at.get(from), b = at.get(to);
          return a && b ? <line key={`${from}|${to}`} className="ref-map-link" x1={a.x} y1={a.y} x2={b.x} y2={b.y} /> : null;
        })}
      </svg>

      {labels.map(l => (
        <div key={l.id} className={`ref-map-label is-${l.align}`} style={{ left: l.x, top: l.y, width: l.w, fontSize: NAME_FONT }} aria-hidden="true">
          {l.people.map((t, i) => <b key={i}>{t}</b>)}
          {l.work.map((t, i) => <i key={i} style={{ fontSize: WORK_FONT }}>{t}</i>)}
        </div>
      ))}

      {bubbles.map(b => (
        <Link
          key={b.c.id}
          to={`/encyclopedia/${b.c.id}`}
          draggable={false}
          className={`ref-map-bubble cat-${b.c.category}${b.c.major ? ' is-major' : ''}${dragging === b.c.id ? ' is-dragging' : ''}`}
          style={{ left: b.x - b.r, top: b.y - b.r, width: b.r * 2, height: b.r * 2, fontSize: b.fontSize }}
          aria-label={`${b.c.year}: ${b.c.title}${b.c.people ? `, ${b.c.people}` : ''}. ${CATEGORY[b.c.category].label}.`}
          onPointerDown={e => onBubbleDown(b, e)}
          onPointerEnter={() => onHover(b)}
          onPointerLeave={() => onHover(null)}
          onFocus={() => onHover(b)}
          onBlur={() => onHover(null)}
        >
          <span lang="en">{b.label}</span>
        </Link>
      ))}
    </div>
  );
}

/** The Timeline tab: the map fills the height; the page's Concepts/Timeline chooser (`chooser`) floats over its
 *  top-right corner, with the arrangement actions beside it. */
type Moves = Record<string, { x: number; y: number }>;
const NO_MOVES: Moves = {};
/** The map's geometry, as a key: what hand-moved (and exported) positions are measured against. */
const GEOMETRY = `${EDGE_PAD}/${TRACK_W}/${CONTENT_H}/${TRACK_GAP}`;

export function TimelineTab({ chooser }: { chooser?: React.ReactNode }) {
  const base = useMemo(getMap, []);
  const lines = base.lines;
  // Bubbles moved by hand (centres, map coords), by concept id; empty = the default arrangement.
  // Hand-moved positions only apply to the geometry they were made in: if the map's layout changes (margins,
  // decade widths), they are dropped and every bubble goes back to its default place.
  const [movedState, setMovedState] = useState<{ geometry: string; at: Moves }>({ geometry: GEOMETRY, at: NO_MOVES });
  const moved = movedState.geometry === GEOMETRY ? movedState.at : NO_MOVES;
  const setMoved = useCallback((next: (m: Moves) => Moves) => setMovedState(s => ({ geometry: GEOMETRY, at: next(s.geometry === GEOMETRY ? s.at : NO_MOVES) })), []);
  const [dragging, setDragging] = useState<string | null>(null);
  const bubbles = useMemo(
    () => base.bubbles.map(b => (moved[b.c.id] ? { ...b, ...moved[b.c.id] } : b)),
    [base, moved],
  );
  // Labels re-place themselves around the arrangement once a bubble is let go; while it is dragged, only its own
  // label travels with it (the others hold still where they were when the drag began).
  const settled = useRef(base.labels);
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const labels = useMemo(() => {
    if (!dragging) {
      settled.current = Object.keys(moved).length ? placeLabels(bubbles) : base.labels;
      return settled.current;
    }
    const b = bubbles.find(x => x.c.id === dragging), from = dragStart.current;
    if (!b || !from) return settled.current;
    return settled.current.map(l => (l.id === dragging ? { ...l, x: l.x + b.x - from.x, y: l.y + b.y - from.y } : l));
  }, [bubbles, dragging, moved, base]);

  const viewportRef = useRef<HTMLDivElement>(null);
  const [trackHeight, setTrackHeight] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [grabbing, setGrabbing] = useState(false);
  const [hover, setHover] = useState<Bubble | null>(null);

  // Live mirrors so the window-level drag/wheel handlers read fresh values without being torn down and re-added.
  const zoomRef = useRef(zoom); zoomRef.current = zoom;
  const panRef = useRef(pan); panRef.current = pan;
  const drag = useRef<null | { kind: 'pane' | 'bubble'; id?: string; r?: number; sx: number; sy: number; ox: number; oy: number; moved: boolean }>(null);
  const justPanned = useRef(false);

  // Clamp a pan offset so the (scaled) map can't be dragged out of view: centre it on an axis where it's smaller
  // than the viewport, otherwise bound it to the edges.
  const clampPan = useCallback((x: number, y: number, z: number) => {
    const el = viewportRef.current;
    const vw = el?.clientWidth ?? 0, vh = el?.clientHeight ?? 0;
    const cw = TRACK_W * z, ch = CONTENT_H * z;
    const nx = cw <= vw ? (vw - cw) / 2 : Math.min(0, Math.max(vw - cw, x));
    const ny = ch <= vh ? (vh - ch) / 2 : Math.min(0, Math.max(vh - ch, y));
    return { x: nx, y: ny };
  }, []);

  // Zoom while keeping the world point under (cx, cy) — a viewport-relative pixel — fixed.
  const zoomAtPoint = useCallback((nz: number, cx: number, cy: number) => {
    const z = zoomRef.current, p = panRef.current;
    const wx = (cx - p.x) / z, wy = (cy - p.y) / z;
    setZoom(nz);
    setPan(clampPan(cx - wx * nz, cy - wy * nz, nz));
  }, [clampPan]);

  const zoomByButton = useCallback((dir: 1 | -1) => {
    const el = viewportRef.current; if (!el) return;
    const nz = clampZoom(Math.round((zoomRef.current + dir * ZOOM_STEP) * 100) / 100);
    zoomAtPoint(nz, el.clientWidth / 2, el.clientHeight / 2);
  }, [zoomAtPoint]);

  // Fit: the whole height of the map (every stream) in view, starting from the left edge.
  // Fit: the map exactly fills the window's height (every stream in view), starting from its left edge.
  const fit = useCallback(() => {
    const z = heightZoom(viewportRef.current?.clientHeight ?? 0);
    setZoom(z);
    setPan(clampPan(0, 0, z));
  }, [clampPan]);

  // Dragging the background pans; dragging a bubble moves it (window-level move/up, reading refs, so it survives
  // re-renders).
  const onMove = useCallback((e: PointerEvent) => {
    const d = drag.current; if (!d) return;
    const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    if (!d.moved && d.kind === 'bubble') { setDragging(d.id!); dragStart.current = { x: d.ox, y: d.oy }; }
    d.moved = true;
    justPanned.current = true; // the click that ends a drag must not open a concept
    setHover(null);
    if (d.kind === 'pane') { setPan(clampPan(d.ox + dx, d.oy + dy, zoomRef.current)); return; }
    const z = zoomRef.current, r = d.r ?? 30;
    const x = Math.min(TRACK_W - r - 14, Math.max(r + 14, d.ox + dx / z));
    const y = Math.min(CONTENT_H - r - 18, Math.max(TITLE_H + LABEL_H + r, d.oy + dy / z));
    setMoved(m => ({ ...m, [d.id!]: { x, y } }));
  }, [clampPan, setMoved]);

  const onUp = useCallback(() => {
    drag.current = null;
    dragStart.current = null;
    setGrabbing(false);
    setDragging(null);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
  }, [onMove]);

  const beginDrag = useCallback((d: NonNullable<typeof drag.current>) => {
    justPanned.current = false;
    setGrabbing(true);
    drag.current = d;
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }, [onMove, onUp]);

  const onPanePointerDown = useCallback((e: React.PointerEvent) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest('.ref-tl-controls, .ref-map-bubble')) return;
    beginDrag({ kind: 'pane', sx: e.clientX, sy: e.clientY, ox: panRef.current.x, oy: panRef.current.y, moved: false });
  }, [beginDrag]);

  const onBubbleDown = useCallback((b: Bubble, e: React.PointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault(); // no native link drag
    beginDrag({ kind: 'bubble', id: b.c.id, r: b.r, sx: e.clientX, sy: e.clientY, ox: b.x, oy: b.y, moved: false });
  }, [beginDrag]);

  const resetLayout = useCallback(() => setMoved(() => NO_MOVES), [setMoved]);

  // Export the arrangement on screen (moved and unmoved bubbles) as JSON — the file the map can be given back.
  const exportJson = useCallback(() => {
    const payload = {
      kind: 'org-design-lab/map', version: 1, geometry: GEOMETRY,
      bubbles: bubbles.map(b => ({ id: b.c.id, title: b.c.title, year: b.c.year, x: Math.round(b.x), y: Math.round(b.y), moved: !!moved[b.c.id] })),
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'map-layout.json';
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  }, [bubbles, moved]);

  // A drag (of the map or a bubble) must not also open the concept under the pointer.
  const onClickCapture = useCallback((e: React.MouseEvent) => {
    if (justPanned.current) { e.preventDefault(); e.stopPropagation(); justPanned.current = false; }
  }, []);

  // Measure the viewport band height from the window, so it never depends on content height.
  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const measure = () => {
      const top = el.getBoundingClientRect().top;
      setTrackHeight(Math.max(0, Math.round(window.innerHeight - top)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el.parentElement ?? el);
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); };
  }, []);

  // The map always fills the window's height: it opens fitted, and re-fits whenever the height changes (keeping
  // the same part of the map at the left edge).
  const didFit = useRef(false);
  useEffect(() => {
    if (!trackHeight) return;
    const z = heightZoom(trackHeight);
    const worldLeft = didFit.current ? -panRef.current.x / zoomRef.current : 0;
    didFit.current = true;
    setZoom(z);
    setPan(clampPan(-worldLeft * z, 0, z));
  }, [trackHeight, clampPan]);

  // Keep the pan valid when the band resizes or the zoom changes elsewhere.
  useEffect(() => { setPan(p => clampPan(p.x, p.y, zoomRef.current)); }, [trackHeight, zoom, clampPan]);

  // Wheel: ⌘/Ctrl zooms toward the cursor, a plain wheel pans. Both keep the page behind from scrolling.
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setHover(null);
      if (e.ctrlKey || e.metaKey) {
        const nz = clampZoom(Math.round((zoomRef.current + (e.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP)) * 100) / 100);
        const r = el.getBoundingClientRect();
        zoomAtPoint(nz, e.clientX - r.left, e.clientY - r.top);
      } else {
        const p = panRef.current;
        setPan(clampPan(p.x - e.deltaX, p.y - e.deltaY, zoomRef.current));
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [clampPan, zoomAtPoint]);

  // The hover card sits above the bubble, in screen space so it reads at any zoom.
  const tip = hover && {
    left: pan.x + hover.x * zoom,
    top: pan.y + (hover.y - hover.r) * zoom - 10,
    below: pan.y + (hover.y - hover.r) * zoom < 170,
    bottom: pan.y + (hover.y + hover.r) * zoom + 10,
  };

  return (
    <div className="ref-tl">
      {UNDATED_COUNT > 0 && (
        <p className="muted">{UNDATED_COUNT} concept{UNDATED_COUNT === 1 ? '' : 's'} without a known date {UNDATED_COUNT === 1 ? "isn't" : "aren't"} shown.</p>
      )}
      <div className="ref-map-bar">
        <div className="ref-tl-acts">
          {Object.keys(moved).length > 0 && (
            <button type="button" className="ref-tl-act" onClick={resetLayout} title="Put every bubble back where it was">
              <RotateCcw size={14} aria-hidden="true" /> Reset layout
            </button>
          )}
          <button type="button" className="ref-tl-act" onClick={exportJson} title="Download this arrangement as JSON">
            <Download size={14} aria-hidden="true" /> Export JSON
          </button>
        </div>
        {chooser}
      </div>

      <div className="ref-tl-viewport">
        <div
          className="ref-tl-pane"
          role="region"
          aria-label="Map of organisation design — drag to pan, drag a concept to move it, scroll or ⌘-scroll to zoom; select a concept to open it"
          tabIndex={0}
          ref={viewportRef}
          data-grabbing={grabbing || undefined}
          onPointerDown={onPanePointerDown}
          onClickCapture={onClickCapture}
          style={trackHeight ? { height: trackHeight } : undefined}
        >
          {/* The whole map is translated and scaled together (transform-origin top-left); pan/zoom are applied
              purely by this transform. */}
          <div
            className="ref-tl-scale"
            style={{ width: TRACK_W, height: CONTENT_H, transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transformOrigin: 'top left' }}
          >
            <ConceptMap bubbles={bubbles} lines={lines} labels={labels} dragging={dragging} onHover={b => { if (!drag.current) setHover(b); }} onBubbleDown={onBubbleDown} />
          </div>
          {hover && tip && (
            <div className={`ref-map-tip${tip.below ? ' is-below' : ''}`} style={{ left: tip.left, top: tip.below ? tip.bottom : tip.top }} role="tooltip">
              <span className="ref-map-tip-meta"><i className={`cat-${hover.c.category}`} />{hover.c.year} · {CATEGORY[hover.c.category].label}</span>
              <strong>{hover.c.title}</strong>
              <span className="ref-map-tip-text">{hover.c.description}</span>
            </div>
          )}
        </div>
        {/* Controls: fit, zoom out, % (click to fit), zoom in. */}
        <div className="ref-tl-controls" role="group" aria-label="Zoom map">
          <button type="button" className="ref-tl-ctl" aria-label="Fit to view" title="Fit to view" onClick={fit}>
            <Maximize size={16} aria-hidden="true" />
          </button>
          <button type="button" className="ref-tl-ctl" aria-label="Zoom out" onClick={() => zoomByButton(-1)} disabled={zoom <= ZOOM_MIN + 1e-6}>
            <Minus size={16} aria-hidden="true" />
          </button>
          <button type="button" className="ref-tl-ctl is-pct" aria-label={`Zoom ${Math.round(zoom * 100)}% — click to fit`} onClick={fit}>
            {Math.round(zoom * 100)}%
          </button>
          <button type="button" className="ref-tl-ctl" aria-label="Zoom in" onClick={() => zoomByButton(1)} disabled={zoom >= ZOOM_MAX - 1e-6}>
            <Plus size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Narrow screens: the map is too wide, so the concepts are listed by stream instead. */}
      <div className="ref-map-list">
        {STREAMS.map((s, i) => (
          <section key={s.id}>
            <h3>{s.label}</h3>
            <ol>
              {bubbles.filter(b => b.stream === i).map(b => (
                <li key={b.c.id}>
                  <Link to={`/encyclopedia/${b.c.id}`}><span className={`ref-map-list-dot cat-${b.c.category}`} aria-hidden="true" /><b>{b.c.year}</b> {b.c.title}</Link>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
