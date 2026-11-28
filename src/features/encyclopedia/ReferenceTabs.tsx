import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, Maximize, Minus, Plus, RotateCcw } from 'lucide-react';
import type { ConceptArticle, ConceptCategory, ConceptKind } from '@/domain/encyclopedia/schema';
import { CATEGORY, KIND_LABEL } from './categories';
import { ALL_ARTICLES, TIMELINE_EVENTS } from '@/data/encyclopedia/index';
import { deriveOriginYear } from '@/domain/encyclopedia/originYear';
import SAVED_LAYOUT from '@/data/encyclopedia/timelineLayout.json';

// ─── Timeline ─────────────────────────────────────────────────────────────────

/** A timeline marker derived from an encyclopedia concept. */
interface TimelineMarker {
  id: string;
  conceptId: string;
  year: number;
  title: string;
  description: string;
  category: ConceptCategory;
  kind: ConceptKind;
  major: boolean;
}

/** Curated events indexed by the concept they describe — used to enrich markers. */
const EVENT_BY_CONCEPT = new Map(
  TIMELINE_EVENTS.filter(e => e.conceptId).map(e => [e.conceptId as string, e]),
);

/** Clip a summary to a short card-friendly length on a word boundary. */
function clip(text: string, max = 150): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

function toMarker(article: ConceptArticle, year: number): TimelineMarker {
  const event = EVENT_BY_CONCEPT.get(article.id);
  return {
    id: article.id,
    conceptId: article.id,
    year,
    title: article.title,
    // Prefer a curated event description when one exists; else the clipped summary.
    description: event?.description ?? clip(article.summary),
    category: article.category,
    kind: article.kind,
    major: event?.significance === 'major',
  };
}

/** All concepts that have a derivable origin year, sorted chronologically. */
const ALL_MARKERS: TimelineMarker[] = ALL_ARTICLES
  .map(a => {
    const year = deriveOriginYear(a);
    return year === null ? null : toMarker(a, year);
  })
  .filter((m): m is TimelineMarker => m !== null)
  .sort((a, b) => a.year - b.year || a.title.localeCompare(b.title));

/** Concepts without any derivable date — surfaced as a visible count, not dropped silently. */
const UNDATED_COUNT = ALL_ARTICLES.length - ALL_MARKERS.length;

// ─── Fixed decade ruler geometry ────────────────────────────────────────────
// The ruler spans a FIXED range regardless of the data. Decade ticks fall at
// 1890, 1900, … 2030, evenly spaced across the full track width. A year maps to
// an x-position with: (year - RULER_MIN) / (RULER_MAX - RULER_MIN) * trackWidth.
const RULER_MIN = 1890;
const RULER_MAX = 2030;
const DECADE_TICKS: number[] = [];
for (let y = RULER_MIN; y <= RULER_MAX; y += 10) DECADE_TICKS.push(y);

// Layout constants (px). ROWS_PER_SIDE stacked card rows sit ABOVE the line and the same
// number BELOW. Where each card sits comes from the saved arrangement, else the nearest-year
// rule (see layoutCards). Each card's connector curves to its exact year on the line.
const ROWS_PER_SIDE = 2; // stacked card rows on EACH side of the line (2 → 4 total)
const TILE_W = 236; // concept tile width (matches --ref-tl-card-w)
const CARD_GAP = 26; // minimum horizontal gap between two cards in the SAME row
// The smallest horizontal distance two same-row card CENTRES may have (card + gap).
const SAME_ROW_MIN_STEP = TILE_W + CARD_GAP;
// Horizontal px per decade at zoom 1. Wide enough that the dense decades (the 1990s
// onward) keep every card close to its date and their connectors short.
const DECADE_W = 1440; // px per decade on the ruler at zoom 1
// Breathing room at each end of the track. ≥ half a card so an edge card (sitting at
// the first/last year, centred on its x via translateX(-50%)) is never clipped.
const EDGE_PAD = TILE_W / 2 + 20;
// Vertical bands (top → bottom): ROWS_PER_SIDE card rows → connector gap → LINE
// (decade labels ride ON it) → connector gap → ROWS_PER_SIDE card rows. Card height is
// tuned so a 2-line title + icon + 3-line text + meta all FIT with padding; the gaps are
// generous so the rows read apart (zoom out to see all four rows on a short window).
const CARD_TOP = 10; // y of the top of the OUTERMOST above card row
// CARD_H reserves enough height for: 14px top pad + 34px icon + 6 gap + 2-line title
// (~40) + 6 gap + 3-line clamped text (~57) + 6 gap + meta row (~18) + 14px bottom pad
// ≈ 195, rounded up to 200 so a full 2-line title AND 3-line description both render
// without clipping (the earlier 162 cut the last line or two of dense cards).
const CARD_H = 200; // reserved height for a concept tile (both sides)
const ROW_GAP = 60; // vertical gap between two stacked card rows on one side
// Vertical step between adjacent rows on a side (card + the gap). ≥ CARD_H so two
// rows on the same side can NEVER vertically overlap.
const ROW_STEP = CARD_H + ROW_GAP;
// Gap between the INNERMOST card row's inner edge and the line.
const LINE_GAP = 110;
// Total height of one side's card stack (all ROWS_PER_SIDE rows).
const SIDE_STACK_H = CARD_H + (ROWS_PER_SIDE - 1) * ROW_STEP;
// The line sits below the whole above stack + the inner gap; the below mirror is
// symmetric. Total content height fits the two-sided multi-row stack at scale 1.
const CONTENT_H = CARD_TOP + SIDE_STACK_H + LINE_GAP + LINE_GAP + SIDE_STACK_H;
// The ruler's natural (scale-1) width: the fixed 1890–2030 span + both end pads.
const INNER_W = ((RULER_MAX - RULER_MIN) / 10) * DECADE_W;
const TRACK_W = INNER_W + EDGE_PAD * 2;
// A year → x on the fixed ruler (card targets, arc endpoints & ticks). Constant at
// scale 1; the canvas transform does the zooming, so this never depends on zoom.
const yearToX = (year: number) => EDGE_PAD + ((year - RULER_MIN) / (RULER_MAX - RULER_MIN)) * INNER_W;
// The ruler line's y and a card row's top y (row 0 = innermost, nearest the line).
const LINE_Y = CARD_TOP + SIDE_STACK_H + LINE_GAP;
const aboveCardTopY = (row: number) => CARD_TOP + (ROWS_PER_SIDE - 1 - row) * ROW_STEP;
const belowCardTopY = (row: number) => LINE_Y + LINE_GAP + row * ROW_STEP;
/** A card's default (un-dragged) top-left-centre position for its slot. */
const autoCardPos = (above: boolean, row: number, x: number) => ({ x, y: above ? aboveCardTopY(row) : belowCardTopY(row) });

// ─── Zoom ─────────────────────────────────────────────────────────────────────
// A GLOBAL uniform zoom: the layout math runs ONCE at scale 1 and the whole timeline
// content (cards, text, icons, connectors, ruler, spacing) is scaled together with a
// CSS `transform: scale(z)` anchored top-left — like zooming a map. The scroll
// viewport's scrollable area is sized to the SCALED dimensions so both horizontal and
// vertical scroll work and zooming in never clips.
const ZOOM_MAX = 2.5;
const ZOOM_MIN = 0.5;
const ZOOM_STEP = 0.2; // + / − increment
const clampZoom = (z: number) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));

/** The side + row a card was assigned to (row 0 = innermost, nearest the line). */
interface Slot { above: boolean; row: number }

/** A placed card: the marker, its slot and its centre x. */
interface Placed extends Slot { x: number; marker: TimelineMarker }

/** A card's FINAL position: its hand-dragged override if any, else its default slot. */
type CardPos = { x: number; y: number };
const cardPosFor = (p: Placed, overrides: Record<string, CardPos>): CardPos =>
  overrides[p.marker.id] ?? autoCardPos(p.above, p.row, p.x);

// ─── Snapping ─────────────────────────────────────────────────────────────────
// A dragged card can't land just anywhere: it snaps into one of the card rows (the same
// rows the default layout uses, top to bottom) and, across, to one of: a half-year on the
// ruler, another card's column (to line cards up between rows), or flush beside a card in
// that row (the standard gap). It never overlaps a card: it takes the free spot nearest
// the pointer, which may be in the next row when the pointed-at row is full there.
const SNAP_ROWS_Y: number[] = [
  ...Array.from({ length: ROWS_PER_SIDE }, (_, i) => aboveCardTopY(ROWS_PER_SIDE - 1 - i)),
  ...Array.from({ length: ROWS_PER_SIDE }, (_, i) => belowCardTopY(i)),
];
const HALF_YEAR_SNAP_X: number[] = Array.from({ length: (RULER_MAX - RULER_MIN) * 2 + 1 }, (_, i) => yearToX(RULER_MIN + i / 2));

function snapCard(raw: CardPos, others: CardPos[]): CardPos {
  const lo = TILE_W / 2, hi = TRACK_W - TILE_W / 2;
  const columns = [...HALF_YEAR_SNAP_X, ...others.map(o => o.x)];
  let best = raw, bestD = Infinity;
  for (const y of SNAP_ROWS_Y) {
    const rowXs = others.filter(o => Math.abs(o.y - y) < 1).map(o => o.x);
    const dy = y - raw.y;
    for (const x of [...columns, ...rowXs.flatMap(ox => [ox - SAME_ROW_MIN_STEP, ox + SAME_ROW_MIN_STEP])]) {
      if (x < lo || x > hi) continue;
      const d = Math.hypot(x - raw.x, dy);
      if (d >= bestD || rowXs.some(ox => Math.abs(ox - x) < SAME_ROW_MIN_STEP - 0.5)) continue;
      bestD = d; best = { x, y };
    }
  }
  return best;
}

/** Which row (0 = top … 3 = bottom) has its top nearest to y. */
const laneOfY = (y: number) =>
  SNAP_ROWS_Y.reduce((best, ry, i) => (Math.abs(ry - y) < Math.abs(SNAP_ROWS_Y[best]! - y) ? i : best), 0);

/** The slot (side + row) of row k, counted 0 = top … 3 = bottom. */
const slotOfLane = (k: number): Slot =>
  k < ROWS_PER_SIDE ? { above: true, row: ROWS_PER_SIDE - 1 - k } : { above: false, row: k - ROWS_PER_SIDE };

/** How far a connector bulges from its ends: the vertical offset of its two bezier control
 *  points. Shared by the drawing and by the layout rule, so the rule sees the real curves. */
const connectorBend = (sy: number, ey: number) => Math.max(28, Math.abs(ey - sy) * 0.45);

// ─── Default arrangement: the nearest-year rule ────────────────────────────────
// Every card sits in one of the card rows, as close to its own year as it can without
// overlapping a card in that row, and so that, where possible, no connector runs behind
// another card on its way to the line. Within a row cards keep their year order, at least a
// card plus a gap apart, at the least-squares closest positions to their years. Rows are
// picked greedily in year order (the row where the card lands closest to its year, rows next
// to the line first), then improved by moving a card, or swapping two neighbours, to another
// row while that lowers:
//   Σ distance from the year (px) + CROSSING_COST per connector behind a card
//   + OUTER_ROW_COST per card in an outer row.
const CROSSING_COST = 300; // a connector behind a card weighs as much as ~2 years off its date
const OUTER_ROW_COST = 10; // on a tie, prefer the rows next to the line (shorter connectors)
const LANE_COUNT = ROWS_PER_SIDE * 2;
const lanes = (from: number, to: number) => Array.from({ length: Math.max(0, to - from) }, (_, i) => from + i);

/** For a card in row k: the rows its connector passes on the way to the line, each with the
 *  fractions s of the connector's horizontal run (x = sx + (ex − sx)·s) at which it enters
 *  and leaves that row. These depend only on the rows, so they're worked out once. */
const CONNECTOR_CROSSES: Array<Array<{ lane: number; s: [number, number] }>> = SNAP_ROWS_Y.map((top, k) => {
  const above = k < ROWS_PER_SIDE;
  const sy = above ? top + CARD_H : top, ey = LINE_Y, dir = above ? 1 : -1, bend = connectorBend(sy, ey);
  const c1 = sy + dir * bend, c2 = ey - dir * bend;
  const yAt = (t: number) => (1 - t) ** 3 * sy + 3 * (1 - t) ** 2 * t * c1 + 3 * (1 - t) * t * t * c2 + t ** 3 * ey;
  const sAt = (y: number) => { // y(t) runs monotonically from sy to ey: bisect for t, return s(t) = 3t² − 2t³
    let a = 0, b = 1;
    for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if ((yAt(m) - y) * dir < 0) a = m; else b = m; }
    const t = (a + b) / 2;
    return 3 * t * t - 2 * t ** 3;
  };
  return (above ? lanes(k + 1, ROWS_PER_SIDE) : lanes(ROWS_PER_SIDE, k)).map(m => {
    const [p, q] = [sAt(SNAP_ROWS_Y[m]!), sAt(SNAP_ROWS_Y[m]! + CARD_H)];
    return { lane: m, s: [Math.min(p, q), Math.max(p, q)] as [number, number] };
  });
});

/** Cards in one row at the least-squares closest positions to their years, in year order and
 *  at least SAME_ROW_MIN_STEP apart, within the track (pool-adjacent-violators on t_k − step·k). */
function placeRow(cards: number[], target: number[], x: number[]) {
  cards.sort((a, b) => target[a]! - target[b]! || a - b);
  const blocks: Array<{ sum: number; n: number }> = [];
  cards.forEach((c, k) => {
    blocks.push({ sum: target[c]! - SAME_ROW_MIN_STEP * k, n: 1 });
    while (blocks.length > 1 && blocks[blocks.length - 2]!.sum / blocks[blocks.length - 2]!.n > blocks[blocks.length - 1]!.sum / blocks[blocks.length - 1]!.n) {
      const b2 = blocks.pop()!, b1 = blocks.pop()!;
      blocks.push({ sum: b1.sum + b2.sum, n: b1.n + b2.n });
    }
  });
  const lo = TILE_W / 2, hi = TRACK_W - TILE_W / 2 - SAME_ROW_MIN_STEP * (cards.length - 1);
  let k = 0;
  for (const b of blocks) {
    for (let i = 0; i < b.n; i++, k++) x[cards[k]!] = Math.min(hi, Math.max(lo, b.sum / b.n)) + SAME_ROW_MIN_STEP * k;
  }
}

/** Positions for a row assignment, and its cost (see the rule above). */
function layoutCost(lane: number[], target: number[]) {
  const x = new Array<number>(lane.length).fill(0);
  for (let r = 0; r < LANE_COUNT; r++) placeRow(lane.flatMap((l, i) => (l === r ? [i] : [])), target, x);
  let cost = 0, crossings = 0;
  lane.forEach((l, i) => {
    cost += Math.abs(x[i]! - target[i]!) + (CONNECTOR_CROSSES[l]!.length ? OUTER_ROW_COST : 0);
    for (const { lane: m, s } of CONNECTOR_CROSSES[l]!) {
      const a = x[i]! + (target[i]! - x[i]!) * s[0], b = x[i]! + (target[i]! - x[i]!) * s[1];
      const left = Math.min(a, b), right = Math.max(a, b);
      lane.forEach((l2, j) => { if (l2 === m && right > x[j]! - TILE_W / 2 && left < x[j]! + TILE_W / 2) crossings++; });
    }
  });
  return { x, crossings, cost: cost + CROSSING_COST * crossings };
}

/** The default layout: every card placed by the nearest-year rule. */
function arrangeByYear(markers: TimelineMarker[]): Placed[] {
  const cards = [...markers].sort((a, b) => a.year - b.year || a.category.localeCompare(b.category) || a.title.localeCompare(b.title));
  const target = cards.map(m => yearToX(m.year));
  // Greedy start: each card, in year order, to the row where it lands closest to its year.
  const preference = [...lanes(0, LANE_COUNT)].sort((a, b) => CONNECTOR_CROSSES[a]!.length - CONNECTOR_CROSSES[b]!.length || a - b);
  const last = new Array<number>(LANE_COUNT).fill(-Infinity);
  const lane = target.map(t => {
    let best = preference[0]!, bestD = Infinity, bestX = t;
    for (const r of preference) {
      const x = Math.max(t, last[r]! + SAME_ROW_MIN_STEP);
      const d = x - t + (CONNECTOR_CROSSES[r]!.length ? OUTER_ROW_COST : 0);
      if (d < bestD) { bestD = d; best = r; bestX = x; }
    }
    last[best] = bestX;
    return best;
  });
  // Improve: move one card, or swap two near neighbours, to other rows while the cost drops.
  let cur = layoutCost(lane, target);
  const tryLanes = () => { const next = layoutCost(lane, target); if (next.cost < cur.cost - 1e-6) { cur = next; return true; } return false; };
  for (let pass = 0, improved = true; improved && pass < 30; pass++) {
    improved = false;
    for (let i = 0; i < cards.length; i++) {
      for (let r = 0; r < LANE_COUNT; r++) {
        if (r === lane[i]) continue;
        const was = lane[i]!; lane[i] = r;
        if (tryLanes()) improved = true; else lane[i] = was;
      }
      for (let j = i + 1; j < Math.min(cards.length, i + 6); j++) {
        if (lane[i] === lane[j]) continue;
        [lane[i], lane[j]] = [lane[j]!, lane[i]!];
        if (tryLanes()) improved = true; else [lane[i], lane[j]] = [lane[j]!, lane[i]!];
      }
    }
  }
  return cards.map((m, i) => ({ ...slotOfLane(lane[i]!), x: Math.round(cur.x[i]!), marker: m }));
}

/** The saved arrangement (src/data/encyclopedia/timelineLayout.json, the same shape as an
 *  Export JSON file, so an export can replace it), keyed by card id. */
const SAVED_POS = new Map<string, CardPos>(SAVED_LAYOUT.cards.map(c => [c.id, { x: c.x, y: c.y }]));

/** The default layout: cards at their saved positions, each in the row nearest its saved y.
 *  A card the saved arrangement doesn't have (a newly added concept) takes the free spot
 *  nearest its year. With no saved arrangement at all, the nearest-year rule lays out every card. */
function layoutCards(markers: TimelineMarker[]): Placed[] {
  if (SAVED_POS.size === 0) return arrangeByYear(markers);
  const placed: Placed[] = [];
  const unsaved: TimelineMarker[] = [];
  for (const m of markers) {
    const pos = SAVED_POS.get(m.id);
    if (pos) placed.push({ ...slotOfLane(laneOfY(pos.y)), x: pos.x, marker: m });
    else unsaved.push(m);
  }
  for (const m of unsaved) {
    const pos = snapCard({ x: yearToX(m.year), y: aboveCardTopY(0) }, placed.map(p => autoCardPos(p.above, p.row, p.x)));
    placed.push({ ...slotOfLane(laneOfY(pos.y)), x: pos.x, marker: m });
  }
  return placed;
}

/** The default layout of every dated concept, worked out once on first use. */
let defaultLayout: Placed[] | null = null;
const getDefaultLayout = () => (defaultLayout ??= layoutCards(ALL_MARKERS));

/** A card drag in progress: where the card is under the pointer, and where it will snap. */
interface DragPreview { id: string; raw: CardPos; target: CardPos }

/** The ruler is rendered as an SVG overlay sized to the full track; the concept
 *  tiles are HTML (reusing the Concepts-tab `.tile` look) absolutely positioned
 *  above it. Clicking a tile NAVIGATES to the concept page; dragging a tile moves
 *  it (recorded in `overrides`) and the click is suppressed. Pure renderer — all
 *  layout/zoom/pan/drag state is owned by the caller (TimelineTab). */
function TimelineRuler({ placed, overrides, preview, onCardDown, justDraggedRef }: {
  placed: Placed[];
  overrides: Record<string, CardPos>;
  preview: DragPreview | null;
  onCardDown: (id: string, e: React.PointerEvent, pos: CardPos) => void;
  justDraggedRef: React.MutableRefObject<string | null>;
}) {
  const trackW = TRACK_W;
  const h = CONTENT_H;
  const lineY = LINE_Y;
  // The card being dragged follows the pointer; every other card sits at its final spot.
  const posOf = (p: Placed) => (preview?.id === p.marker.id ? preview.raw : cardPosFor(p, overrides));

  return (
    <div className="ref-tl-ruler" style={{ width: trackW, height: h }}>
      {/* SVG overlay: the ruler line, decade ticks + labels, and the bezier
          connectors with the exact year riding each one. Drawn behind the HTML tiles. */}
      <svg
        className="ref-tl-svg"
        width={trackW}
        height={h}
        viewBox={`0 0 ${trackW} ${h}`}
        aria-hidden="true"
      >
        {/* While a card is dragged, the rows it can snap into show as faint lanes. */}
        {preview && SNAP_ROWS_Y.map(y => (
          <rect key={y} className="ref-tl-lane" x={8} y={y - 6} width={trackW - 16} height={CARD_H + 12} rx={18} />
        ))}
        {/* The fixed decade ruler line, spanning the full track width. */}
        <line
          className="ref-tl-axis"
          x1={EDGE_PAD}
          y1={lineY}
          x2={trackW - EDGE_PAD}
          y2={lineY}
        />
        {/* One connector per concept, drawn as a Studio-style floating cubic bezier:
            it leaves the card edge NEAREST the line and curves to the concept's EXACT
            year point on the ruler. The nearest edge is chosen from the card's CURRENT
            position, so a hand-dragged card (even dragged across the line) still arcs
            cleanly to its true year — the same smooth arc the canvas edges use. The
            year itself sits in the card's top-right corner. */}
        {placed.map(p => {
          const m = p.marker;
          const cat = CATEGORY[m.category];
          const pos = posOf(p);
          // Which card edge faces the line, from the card's live centre.
          const above = pos.y + CARD_H / 2 <= lineY;
          const sx = pos.x;
          const sy = above ? pos.y + CARD_H : pos.y;
          const ex = yearToX(m.year); // the concept's true year on the line
          const ey = lineY;
          const dir = above ? 1 : -1;
          const offV = connectorBend(sy, ey);
          const c1x = sx, c1y = sy + dir * offV;
          const c2x = ex, c2y = ey - dir * offV;
          const d = `M ${sx} ${sy} C ${c1x} ${c1y} ${c2x} ${c2y} ${ex} ${ey}`;
          return (
            <g key={m.id} className={`ref-tl-arc ${cat.tone}`}>
              <path className="ref-tl-arc-path" d={d} fill="none" />
              <circle className="ref-tl-arc-end" cx={ex} cy={ey} r={3.5} />
            </g>
          );
        })}
        {/* Fixed decade ticks + the year label riding ON the line. */}
        {DECADE_TICKS.map(year => {
          const x = yearToX(year);
          const label = String(year);
          const w = label.length * 14 + 28;
          return (
            <g key={year} className="ref-tl-tick">
              <rect className="ref-tl-tick-bg" x={x - w / 2} y={lineY - 16} width={w} height={32} rx={9} />
              <text x={x} y={lineY} dominantBaseline="central" textAnchor="middle" className="ref-tl-tick-label">{year}</text>
            </g>
          );
        })}
      </svg>

      {/* Where the dragged card will land when released. */}
      {preview && (
        <div className="ref-tl-ghost" aria-hidden="true" style={{ left: preview.target.x, top: preview.target.y, width: TILE_W, height: CARD_H }} />
      )}

      {/* Concept tiles: HTML, absolutely positioned at their FINAL (auto or dragged)
          position. Pointer-down starts a drag (handled by the caller); a plain click
          with no drag NAVIGATES to the concept page. */}
      {placed.map(p => {
        const m = p.marker;
        const cat = CATEGORY[m.category];
        const Icon = cat.icon;
        const pos = posOf(p);
        const moved = !!overrides[m.id];
        const dragging = preview?.id === m.id;
        const above = pos.y + CARD_H / 2 <= LINE_Y;
        return (
          <Link
            key={m.id}
            to={`/encyclopedia/${m.conceptId}`}
            draggable={false}
            className={`tile ref-tl-tile ${cat.tone}${m.major ? ' is-major' : ''}${above ? ' is-above' : ' is-below'}${moved ? ' is-moved' : ''}${dragging ? ' is-dragging' : ''}`}
            style={{ left: pos.x, top: pos.y, width: TILE_W, height: CARD_H, zIndex: dragging ? 4 : moved ? 3 : undefined }}
            aria-label={`${m.year}: ${m.title}. ${cat.label}. Drag to arrange, or click to open.`}
            onPointerDown={e => onCardDown(m.id, e, pos)}
            onClickCapture={e => {
              if (justDraggedRef.current === m.id) { e.preventDefault(); e.stopPropagation(); justDraggedRef.current = null; }
            }}
          >
            <span className="ref-tl-tile-body">
              <span className="ref-tl-tile-badges">
                <span className="ref-tl-tile-year">{m.year}</span>
                <span className="tile-icon"><Icon size={20} aria-hidden="true" /></span>
              </span>
              <span className="tile-title">{m.title}</span>
              <span className="tile-text">{m.description}</span>
            </span>
            <span className="tile-meta">
              {KIND_LABEL[m.kind]} · {cat.label} <ArrowRight size={12} aria-hidden="true" />
            </span>
          </Link>
        );
      })}
    </div>
  );
}

/** The slider above the timeline: a miniature of the whole timeline (each card a small mark
 *  in its category colour, in its row; the decades along the line) with a window showing the
 *  part on screen. Dragging the window, or pressing anywhere on the slider, moves the
 *  timeline; panning or zooming the timeline moves the window. */
function TimelineScrubber({ placed, overrides, viewLeft, viewSpan, onScrub }: {
  placed: Placed[];
  overrides: Record<string, CardPos>;
  viewLeft: number; // world x at the viewport's left edge
  viewSpan: number; // world width the viewport shows
  onScrub: (worldLeft: number, smooth?: boolean) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const grab = useRef<null | { offset: number }>(null);
  const pct = (v: number) => `${(v / TRACK_W) * 100}%`;
  const span = Math.min(TRACK_W, viewSpan);
  const left = Math.min(Math.max(0, viewLeft), TRACK_W - span);
  const xToYear = (x: number) => RULER_MIN + ((x - EDGE_PAD) / INNER_W) * (RULER_MAX - RULER_MIN);
  const from = Math.max(RULER_MIN, Math.round(xToYear(left)));
  const to = Math.min(RULER_MAX, Math.round(xToYear(left + span)));
  const toWorld = (clientX: number) => {
    const r = trackRef.current!.getBoundingClientRect();
    return ((clientX - r.left) / r.width) * TRACK_W;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const onWindow = (e.target as HTMLElement).closest('.ref-tl-scrub-window');
    const at = toWorld(e.clientX);
    grab.current = { offset: onWindow ? at - left : span / 2 };
    if (!onWindow) onScrub(at - span / 2, true); // jump so the pressed spot is centred
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (grab.current) onScrub(toWorld(e.clientX) - grab.current.offset);
  };
  const onPointerUp = () => { grab.current = null; };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const year = DECADE_W / 10;
    const target = ({ ArrowLeft: left - 2 * year, ArrowRight: left + 2 * year, PageUp: left - DECADE_W, PageDown: left + DECADE_W, Home: 0, End: TRACK_W } as Record<string, number>)[e.key];
    if (target === undefined) return;
    e.preventDefault();
    onScrub(target, true);
  };

  return (
    <div
      className="ref-tl-scrub"
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
    >
      <span className="ref-tl-scrub-axis" aria-hidden="true" />
      <div className="ref-tl-scrub-track" ref={trackRef}>
        {placed.map(p => {
          const pos = cardPosFor(p, overrides);
          return (
            <span
              key={p.marker.id} aria-hidden="true"
              className={`ref-tl-scrub-card lane-${laneOfY(pos.y)} ${CATEGORY[p.marker.category].tone}`}
              style={{ left: pct(pos.x - TILE_W / 2), width: pct(TILE_W) }}
            />
          );
        })}
        {DECADE_TICKS.map(year => (
          <span key={year} className={`ref-tl-scrub-tick${(year - RULER_MIN) % 20 ? ' is-odd' : ''}`} style={{ left: pct(yearToX(year)) }} aria-hidden="true">{year}</span>
        ))}
        <div
          className="ref-tl-scrub-window" style={{ left: pct(left), width: pct(span) }}
          role="slider" tabIndex={0}
          aria-label="Timeline position"
          aria-valuemin={RULER_MIN} aria-valuemax={RULER_MAX} aria-valuenow={Math.round((from + to) / 2)}
          aria-valuetext={`Showing ${from} to ${to}`}
          onKeyDown={onKeyDown}
        >
          <span className="ref-tl-scrub-range" aria-hidden="true">{from}–{to}</span>
        </div>
      </div>
    </div>
  );
}

export function TimelineTab() {
  // Default placement (at scale 1): the saved arrangement. The canvas transform does the zooming.
  const placed = useMemo(getDefaultLayout, []);

  const viewportRef = useRef<HTMLDivElement>(null);
  const [trackHeight, setTrackHeight] = useState(0);
  const [viewW, setViewW] = useState(0);
  // True for a moment after a slider jump, so the timeline glides there instead of snapping.
  const [smooth, setSmooth] = useState(false);
  const smoothTimer = useRef<number | undefined>(undefined);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  // Hand-dragged card positions (content coords), keyed by marker id. Empty = all auto.
  const [overrides, setOverrides] = useState<Record<string, CardPos>>({});
  const [grabbing, setGrabbing] = useState(false);
  const [preview, setPreview] = useState<DragPreview | null>(null);
  const previewRef = useRef<DragPreview | null>(null);

  // Live mirrors so the window-level drag/wheel handlers read fresh values without
  // being torn down and re-added on every pan tick.
  const zoomRef = useRef(zoom); zoomRef.current = zoom;
  const panRef = useRef(pan); panRef.current = pan;
  const placedRef = useRef(placed); placedRef.current = placed;
  const overridesRef = useRef(overrides); overridesRef.current = overrides;
  const justDragged = useRef<string | null>(null);
  const drag = useRef<null | { kind: 'pane' | 'card'; id?: string; sx: number; sy: number; ox: number; oy: number; moved: boolean }>(null);

  const hasOverrides = Object.keys(overrides).length > 0;

  // Clamp a pan offset so the (scaled) content can't be dragged out of view: centre it
  // on an axis where it's smaller than the viewport, otherwise bound it to the edges.
  const clampPan = useCallback((x: number, y: number, z: number) => {
    const el = viewportRef.current;
    const vw = el?.clientWidth ?? 0, vh = el?.clientHeight ?? 0;
    const cw = TRACK_W * z, ch = CONTENT_H * z;
    const nx = cw <= vw ? (vw - cw) / 2 : Math.min(0, Math.max(vw - cw, x));
    const ny = ch <= vh ? (vh - ch) / 2 : Math.min(0, Math.max(vh - ch, y));
    return { x: nx, y: ny };
  }, []);

  // Zoom while keeping the world point under (cx, cy) — a viewport-relative pixel —
  // fixed, so zooming homes in on the cursor (wheel) or the viewport centre (buttons).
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

  // Fit = reset to 100% and centre the content (left-aligned horizontally since the
  // track is very wide; vertically centred so the line sits mid-viewport).
  const fit = useCallback(() => {
    const vh = viewportRef.current?.clientHeight ?? 0;
    setZoom(1);
    setPan(clampPan(0, (vh - CONTENT_H) / 2, 1));
  }, [clampPan]);

  const resetLayout = useCallback(() => setOverrides({}), []);

  // The slider sets which part of the timeline is on screen (world x of the left edge).
  const scrubTo = useCallback((worldLeft: number, glide = false) => {
    const z = zoomRef.current;
    setPan(p => clampPan(-worldLeft * z, p.y, z));
    window.clearTimeout(smoothTimer.current);
    setSmooth(glide);
    if (glide) smoothTimer.current = window.setTimeout(() => setSmooth(false), 320);
  }, [clampPan]);

  // Window-level drag move/up — read refs, so they survive re-renders mid-drag.
  const onMove = useCallback((e: PointerEvent) => {
    const d = drag.current; if (!d) return;
    const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    d.moved = true;
    if (d.kind === 'pane') {
      setPan(clampPan(d.ox + dx, d.oy + dy, zoomRef.current));
    } else {
      const z = zoomRef.current, id = d.id!;
      justDragged.current = id; // suppress the card's click-through after a drag
      const raw = { x: d.ox + dx / z, y: d.oy + dy / z };
      const others = placedRef.current.filter(p => p.marker.id !== id).map(p => cardPosFor(p, overridesRef.current));
      previewRef.current = { id, raw, target: snapCard(raw, others) };
      setPreview(previewRef.current);
    }
  }, [clampPan]);

  const onUp = useCallback(() => {
    const d = drag.current;
    drag.current = null;
    setGrabbing(false);
    // A dragged card drops into the spot its outline was showing.
    const dropped = previewRef.current;
    previewRef.current = null;
    setPreview(null);
    if (dropped) setOverrides(o => ({ ...o, [dropped.id]: dropped.target }));
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    if (d && d.kind === 'card' && !d.moved) justDragged.current = null; // a real click
  }, [onMove]);

  const beginDrag = useCallback((kind: 'pane' | 'card', e: { clientX: number; clientY: number }, origin: CardPos, id?: string) => {
    drag.current = { kind, id, sx: e.clientX, sy: e.clientY, ox: origin.x, oy: origin.y, moved: false };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }, [onMove, onUp]);

  const onPanePointerDown = useCallback((e: React.PointerEvent) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest('.ref-tl-tile, .ref-tl-controls')) return; // cards/controls handle themselves
    justDragged.current = null;
    setGrabbing(true);
    beginDrag('pane', e, panRef.current);
  }, [beginDrag]);

  const onCardDown = useCallback((id: string, e: React.PointerEvent, pos: CardPos) => {
    if (e.button !== 0) return;
    e.stopPropagation(); // don't also start a pane pan
    justDragged.current = null;
    beginDrag('card', e, pos, id);
  }, [beginDrag]);

  // Measure the viewport band height from the window, so it never depends on content
  // height (no measure→grow→measure loop). The pane is CSS-locked to this height.
  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const measure = () => {
      const top = el.getBoundingClientRect().top;
      setTrackHeight(Math.max(0, Math.round(window.innerHeight - top - 16)));
      setViewW(el.clientWidth);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el.parentElement ?? el);
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); };
  }, []);

  // Centre the content vertically on first measure.
  const didCentre = useRef(false);
  useEffect(() => {
    if (didCentre.current || !trackHeight) return;
    didCentre.current = true;
    const vh = viewportRef.current?.clientHeight ?? trackHeight;
    setPan(clampPan(0, (vh - CONTENT_H) / 2, 1));
  }, [trackHeight, clampPan]);

  // Keep the pan valid when the band resizes or the zoom changes elsewhere.
  useEffect(() => { setPan(p => clampPan(p.x, p.y, zoomRef.current)); }, [trackHeight, zoom, clampPan]);

  // Wheel: ⌘/Ctrl zooms toward the cursor, a plain wheel pans (canvas-style). Both
  // preventDefault so the page behind the timeline doesn't scroll/zoom.
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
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

  // Export the current arrangement (auto + hand-dragged) as JSON for download.
  const exportJson = useCallback(() => {
    const cards = placed.map(p => {
      const pos = overrides[p.marker.id] ?? autoCardPos(p.above, p.row, p.x);
      return {
        id: p.marker.id, conceptId: p.marker.conceptId, title: p.marker.title,
        year: p.marker.year, category: p.marker.category,
        x: Math.round(pos.x), y: Math.round(pos.y), moved: !!overrides[p.marker.id],
      };
    });
    const payload = { kind: 'org-design-lab/timeline', version: 1, cards };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'timeline-arrangement.json';
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  }, [placed, overrides]);

  return (
    <div className="ref-tl">
      {UNDATED_COUNT > 0 && (
        <p className="muted">{UNDATED_COUNT} concept{UNDATED_COUNT === 1 ? '' : 's'} without a known date {UNDATED_COUNT === 1 ? "isn't" : "aren't"} shown.</p>
      )}
      <div className="ref-tl-toolbar">
        <TimelineScrubber placed={placed} overrides={overrides} viewLeft={-pan.x / zoom} viewSpan={viewW / zoom} onScrub={scrubTo} />
        <div className="ref-tl-acts">
          {hasOverrides && (
            <button type="button" className="ref-tl-act" onClick={resetLayout} title="Put every card back in its default position">
              <RotateCcw size={14} aria-hidden="true" /> Reset layout
            </button>
          )}
          <button type="button" className="ref-tl-act" onClick={exportJson} title="Download this arrangement as JSON">
            <Download size={14} aria-hidden="true" /> Export JSON
          </button>
        </div>
      </div>

      <div className="ref-tl-viewport">
        <div
          className="ref-tl-pane"
          role="region"
          aria-label="Historical timeline — drag to pan, scroll or ⌘-scroll to zoom, drag a card to move it between rows; cards snap into place"
          tabIndex={0}
          ref={viewportRef}
          data-grabbing={grabbing || undefined}
          onPointerDown={onPanePointerDown}
          style={trackHeight ? { height: trackHeight } : undefined}
        >
          {/* The whole timeline — cards, text, icons, connectors, ruler — is translated
              and scaled together (transform-origin top-left). Layout math runs once at
              scale 1 inside the ruler; pan/zoom are applied purely by this transform. */}
          <div
            className={`ref-tl-scale${smooth ? ' is-gliding' : ''}`}
            style={{ width: TRACK_W, height: CONTENT_H, transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transformOrigin: 'top left' }}
          >
            <TimelineRuler placed={placed} overrides={overrides} preview={preview} onCardDown={onCardDown} justDraggedRef={justDragged} />
          </div>
        </div>
        {/* React Flow–style controls: fit, zoom out, % (click to fit), zoom in. */}
        <div className="ref-tl-controls" role="group" aria-label="Zoom timeline">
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
    </div>
  );
}
