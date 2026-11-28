import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, Maximize, Minus, Plus, RotateCcw } from 'lucide-react';
import type { ConceptArticle, ConceptCategory, ConceptKind } from '@/domain/encyclopedia/schema';
import { CATEGORY, KIND_LABEL } from './categories';
import { ALL_ARTICLES, TIMELINE_EVENTS } from '@/data/encyclopedia/index';
import { deriveOriginYear } from '@/domain/encyclopedia/originYear';

// ─── Timeline ─────────────────────────────────────────────────────────────────

/** A timeline marker derived from an encyclopedia concept. */
interface TimelineMarker {
  id: string;
  conceptId: string;
  year: number;
  decade: string;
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
    decade: `${Math.floor(year / 10) * 10}s`,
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

/** Decades actually present among the dated concepts, in chronological order. */
const DECADE_LABELS = [...new Set(ALL_MARKERS.map(m => m.decade))];

// ─── Fixed decade ruler geometry ────────────────────────────────────────────
// The ruler spans a FIXED range regardless of the data. Decade ticks fall at
// 1890, 1900, … 2030, evenly spaced across the full track width. A year maps to
// an x-position with: (year - RULER_MIN) / (RULER_MAX - RULER_MIN) * trackWidth.
const RULER_MIN = 1890;
const RULER_MAX = 2030;
const DECADE_TICKS: number[] = [];
for (let y = RULER_MIN; y <= RULER_MAX; y += 10) DECADE_TICKS.push(y);

// Layout constants (px). Cards are TIME-ANCHORED: each card's target x is near its
// exact-year x on the ruler. ROWS_PER_SIDE stacked rows sit ABOVE the line and the
// same number BELOW. A greedy first-fit assignment (see assignRows) drops each
// year-sorted card into the nearest-to-line free row, nudging x right by the minimum
// needed when a dense cluster fills every row. This keeps cards next to their real
// year with ZERO overlaps. Each card then drops a STRAIGHT vertical connector from
// its own centre-x to the line — because same-lane cards never horizontally overlap,
// a vertical connector below/above a card always lands in clear space and can never
// pass through ANOTHER card. The exact year rides each connector on a small pill.
const ROWS_PER_SIDE = 2; // stacked card rows on EACH side of the line (2 → 4 total)
const TILE_W = 236; // concept tile width (matches --ref-tl-card-w)
const CARD_GAP = 26; // minimum horizontal gap between two cards in the SAME row
// The smallest horizontal distance two same-row card CENTRES may have (card + gap).
const SAME_ROW_MIN_STEP = TILE_W + CARD_GAP;
// Horizontal px budget per decade at zoom 1. Sized so a sparse decade isn't cramped
// and the default track (~15 decades) is a comfortable width; dense decades spill
// into the rows rather than widening the ruler. The time scale is intentionally wide
// so decades/years spread out and concepts sit close to their exact year with few/no
// stacked collisions needing a nudge.
const DECADE_W = 720; // px per decade on the ruler at zoom 1
// Breathing room at each end of the track. ≥ half a card so an edge card (sitting at
// the first/last year, centred on its x via translateX(-50%)) is never clipped.
const EDGE_PAD = TILE_W / 2 + 20;
// Vertical bands (top → bottom): ROWS_PER_SIDE card rows → connector gap → LINE
// (decade labels ride ON it) → connector gap → ROWS_PER_SIDE card rows. Card height
// + row gap are tuned so a 2-line title + icon + 3-line text + meta all FIT with
// padding, and 2 + 2 rows + connectors + line fit the full-window band at 1440×900.
const CARD_TOP = 10; // y of the top of the OUTERMOST above card row
// CARD_H reserves enough height for: 14px top pad + 34px icon + 6 gap + 2-line title
// (~40) + 6 gap + 3-line clamped text (~57) + 6 gap + meta row (~18) + 14px bottom pad
// ≈ 195, rounded up to 200 so a full 2-line title AND 3-line description both render
// without clipping (the earlier 162 cut the last line or two of dense cards).
const CARD_H = 200; // reserved height for a concept tile (both sides)
const ROW_GAP = 22; // vertical gap between two stacked card rows on one side
// Vertical step between adjacent rows on a side (card + the gap). ≥ CARD_H so two
// rows on the same side can NEVER vertically overlap.
const ROW_STEP = CARD_H + ROW_GAP;
const LINE_GAP = 40; // gap between the INNERMOST card row's inner edge and the line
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
/** A card's auto (un-dragged) top-left-centre position for its assigned slot. */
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

/** The order in which rows are TRIED for each card: nearest the line first, and
 *  alternating sides (above-0, below-0, above-1, below-1 …). This keeps the common
 *  case tight to the line and balances the two sides. */
const ROW_TRY_ORDER: Slot[] = [];
for (let row = 0; row < ROWS_PER_SIDE; row++) {
  ROW_TRY_ORDER.push({ above: true, row });
  ROW_TRY_ORDER.push({ above: false, row });
}

/** A placed card: the marker, its slot and its final (possibly nudged) centre x. */
interface Placed extends Slot { x: number; marker: TimelineMarker }

// Half a card + a small margin: the minimum centre-to-centre distance that keeps a
// vertical CONNECTOR column (which sits at the card's own centre-x) clear of another
// card's box. A connector dropped at x clears an inner-row card at cx iff
// |x - cx| ≥ TILE_W/2 + CONNECTOR_CLEAR.
const CONNECTOR_CLEAR = 8;
const CONNECTOR_MIN_DX = TILE_W / 2 + CONNECTOR_CLEAR;

/** Time-anchored row assignment. Markers MUST be year-sorted. Each card's target x is
 *  its exact-year x (yearToX). Processing left→right, a card is placed in the FIRST
 *  row (in ROW_TRY_ORDER) that can hold it AT its target x, where "can hold" means two
 *  things, so the layout has ZERO card overlaps AND every straight vertical connector
 *  stays clear of all OTHER cards:
 *    1. Same-row spacing: ≥ SAME_ROW_MIN_STEP from the row's last card (no overlap).
 *    2. Connector clearance: because this card will drop a straight vertical connector
 *       from its own centre-x to the line, that column passes through every INNER row
 *       on the same side. So the card's x must be ≥ CONNECTOR_MIN_DX from the last
 *       card in each inner row on its side (else the connector would cut that card),
 *       AND — symmetrically — placing an inner card later must not sit under an outer
 *       connector; we enforce that by also keeping this card ≥ CONNECTOR_MIN_DX from
 *       the last OUTER-row card on its side.
 *  If no row fits at the target x (dense cluster), the card goes in the row needing the
 *  smallest rightward nudge and is pushed just enough to satisfy both rules — keeping
 *  displacement minimal so it stays close to its true year. */
function assignRows(markers: TimelineMarker[], yearToX: (y: number) => number): Placed[] {
  // Rightmost occupied centre-x per (side,row); -Infinity = empty.
  const lastX = ROW_TRY_ORDER.map(() => -Infinity);
  // The minimum x at which a card in slot k could be placed given current occupancy.
  const minXForSlot = (k: number): number => {
    const slot = ROW_TRY_ORDER[k]!;
    let need = (lastX[k] ?? -Infinity) + SAME_ROW_MIN_STEP; // same-row no-overlap
    // Connector clearance vs EVERY OTHER row on the SAME side (inner connectors cross
    // this card; this card's connector crosses outer cards — both need the gap).
    ROW_TRY_ORDER.forEach((s, j) => {
      if (j === k || s.above !== slot.above) return;
      need = Math.max(need, (lastX[j] ?? -Infinity) + CONNECTOR_MIN_DX);
    });
    return need;
  };
  return markers.map(m => {
    const targetX = yearToX(m.year);
    // First row whose minimum placement x is still ≤ the target (fits without nudging).
    let idx = ROW_TRY_ORDER.findIndex((_, k) => minXForSlot(k) <= targetX);
    let x = targetX;
    if (idx === -1) {
      // No row fits at the target → pick the row needing the least rightward nudge and
      // place the card at exactly that row's minimum x (minimal displacement).
      idx = 0;
      let best = minXForSlot(0);
      for (let k = 1; k < ROW_TRY_ORDER.length; k++) {
        const mx = minXForSlot(k);
        if (mx < best) { best = mx; idx = k; }
      }
      x = best;
    }
    lastX[idx] = x;
    const slot = ROW_TRY_ORDER[idx] ?? { above: true, row: 0 };
    return { above: slot.above, row: slot.row, x, marker: m };
  });
}

/** A card's FINAL position: its hand-dragged override if any, else its auto slot. */
type CardPos = { x: number; y: number };
const cardPosFor = (p: Placed, overrides: Record<string, CardPos>): CardPos =>
  overrides[p.marker.id] ?? autoCardPos(p.above, p.row, p.x);

/** The ruler is rendered as an SVG overlay sized to the full track; the concept
 *  tiles are HTML (reusing the Concepts-tab `.tile` look) absolutely positioned
 *  above it. Clicking a tile NAVIGATES to the concept page; dragging a tile moves
 *  it (recorded in `overrides`) and the click is suppressed. Pure renderer — all
 *  layout/zoom/pan/drag state is owned by the caller (TimelineTab). */
function TimelineRuler({ placed, overrides, onCardDown, justDraggedRef }: {
  placed: Placed[];
  overrides: Record<string, CardPos>;
  onCardDown: (id: string, e: React.PointerEvent, pos: CardPos) => void;
  justDraggedRef: React.MutableRefObject<string | null>;
}) {
  const trackW = TRACK_W;
  const h = CONTENT_H;
  const lineY = LINE_Y;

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
            year rides the curve's midpoint on a small pill, in the category tone. */}
        {placed.map(p => {
          const m = p.marker;
          const cat = CATEGORY[m.category];
          const pos = cardPosFor(p, overrides);
          // Which card edge faces the line, from the card's live centre.
          const above = pos.y + CARD_H / 2 <= lineY;
          const sx = pos.x;
          const sy = above ? pos.y + CARD_H : pos.y;
          const ex = yearToX(m.year); // the concept's true year on the line
          const ey = lineY;
          const dir = above ? 1 : -1;
          const offV = Math.max(28, Math.abs(ey - sy) * 0.45);
          const c1x = sx, c1y = sy + dir * offV;
          const c2x = ex, c2y = ey - dir * offV;
          const d = `M ${sx} ${sy} C ${c1x} ${c1y} ${c2x} ${c2y} ${ex} ${ey}`;
          // Year pill rides the bezier midpoint (t = 0.5): (p0 + 3c1 + 3c2 + p3) / 8.
          const mx = (sx + 3 * c1x + 3 * c2x + ex) / 8;
          const my = (sy + 3 * c1y + 3 * c2y + ey) / 8;
          const yearLabel = String(m.year);
          const pillW = yearLabel.length * 7.5 + 12;
          return (
            <g key={m.id} className={`ref-tl-arc ${cat.tone}`}>
              <path className="ref-tl-arc-path" d={d} fill="none" />
              <circle className="ref-tl-arc-end" cx={ex} cy={ey} r={3.5} />
              <rect className="ref-tl-arc-pill" x={mx - pillW / 2} y={my - 10} width={pillW} height={20} rx={10} />
              <text x={mx} y={my + 4} textAnchor="middle" className="ref-tl-arc-year">{yearLabel}</text>
            </g>
          );
        })}
        {/* Fixed decade ticks + the year label riding ON the line. */}
        {DECADE_TICKS.map(year => {
          const x = yearToX(year);
          const label = String(year);
          const w = label.length * 8.5 + 12;
          return (
            <g key={year} className="ref-tl-tick">
              <line x1={x} y1={lineY - 7} x2={x} y2={lineY + 7} />
              <rect className="ref-tl-tick-bg" x={x - w / 2} y={lineY - 11} width={w} height={22} rx={6} />
              <text x={x} y={lineY + 5} textAnchor="middle" className="ref-tl-tick-label">{year}</text>
            </g>
          );
        })}
      </svg>

      {/* Concept tiles: HTML, absolutely positioned at their FINAL (auto or dragged)
          position. Pointer-down starts a drag (handled by the caller); a plain click
          with no drag NAVIGATES to the concept page. */}
      {placed.map(p => {
        const m = p.marker;
        const cat = CATEGORY[m.category];
        const Icon = cat.icon;
        const pos = cardPosFor(p, overrides);
        const moved = !!overrides[m.id];
        const above = pos.y + CARD_H / 2 <= LINE_Y;
        return (
          <Link
            key={m.id}
            to={`/encyclopedia/${m.conceptId}`}
            draggable={false}
            className={`tile ref-tl-tile ${cat.tone}${m.major ? ' is-major' : ''}${above ? ' is-above' : ' is-below'}${moved ? ' is-moved' : ''}`}
            style={{ left: pos.x, top: pos.y, width: TILE_W, height: CARD_H, zIndex: moved ? 3 : undefined }}
            aria-label={`${m.year}: ${m.title}. ${cat.label}. Drag to arrange, or click to open.`}
            onPointerDown={e => onCardDown(m.id, e, pos)}
            onClickCapture={e => {
              if (justDraggedRef.current === m.id) { e.preventDefault(); e.stopPropagation(); justDraggedRef.current = null; }
            }}
          >
            <span className="tile-icon"><Icon size={20} aria-hidden="true" /></span>
            <span className="tile-title">{m.title}</span>
            <span className="tile-text">{m.description}</span>
            <span className="tile-meta">
              {KIND_LABEL[m.kind]} · {cat.label} <ArrowRight size={12} aria-hidden="true" />
            </span>
          </Link>
        );
      })}
    </div>
  );
}

export function TimelineTab() {
  const [selectedDecade, setSelectedDecade] = useState<string | null>(null);
  const events = useMemo(
    () => (selectedDecade ? ALL_MARKERS.filter(m => m.decade === selectedDecade) : ALL_MARKERS),
    [selectedDecade],
  );
  // Time-anchored auto placement (at scale 1). The canvas transform does the zooming.
  const placed = useMemo(() => assignRows(events, yearToX), [events]);

  const viewportRef = useRef<HTMLDivElement>(null);
  const [trackHeight, setTrackHeight] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  // Hand-dragged card positions (content coords), keyed by marker id. Empty = all auto.
  const [overrides, setOverrides] = useState<Record<string, CardPos>>({});
  const [grabbing, setGrabbing] = useState(false);

  // Live mirrors so the window-level drag/wheel handlers read fresh values without
  // being torn down and re-added on every pan tick.
  const zoomRef = useRef(zoom); zoomRef.current = zoom;
  const panRef = useRef(pan); panRef.current = pan;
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

  // Window-level drag move/up — read refs, so they survive re-renders mid-drag.
  const onMove = useCallback((e: PointerEvent) => {
    const d = drag.current; if (!d) return;
    const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    d.moved = true;
    if (d.kind === 'pane') {
      setPan(clampPan(d.ox + dx, d.oy + dy, zoomRef.current));
    } else {
      const z = zoomRef.current;
      justDragged.current = d.id!; // suppress the card's click-through after a drag
      setOverrides(o => ({ ...o, [d.id!]: { x: d.ox + dx / z, y: d.oy + dy / z } }));
    }
  }, [clampPan]);

  const onUp = useCallback(() => {
    const d = drag.current;
    drag.current = null;
    setGrabbing(false);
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

  // Re-centre horizontally when the decade filter changes the visible set.
  useEffect(() => { setPan(p => clampPan(0, p.y, zoomRef.current)); }, [events, clampPan]);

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
    const payload = { kind: 'org-design-lab/timeline', version: 1, filter: selectedDecade, cards };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `timeline-arrangement${selectedDecade ? `-${selectedDecade}` : ''}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  }, [placed, overrides, selectedDecade]);

  return (
    <div className="ref-tl">
      {UNDATED_COUNT > 0 && (
        <p className="muted">{UNDATED_COUNT} concept{UNDATED_COUNT === 1 ? '' : 's'} without a known date {UNDATED_COUNT === 1 ? "isn't" : "aren't"} shown.</p>
      )}
      <div className="ref-tl-toolbar">
        <div className="ref-chips" role="group" aria-label="Filter by decade">
          <button type="button" className="lrn-chip tone-teal" aria-pressed={!selectedDecade} onClick={() => setSelectedDecade(null)}>All</button>
          {DECADE_LABELS.map(d => (
            <button key={d} type="button" className="lrn-chip tone-teal" aria-pressed={selectedDecade === d} onClick={() => setSelectedDecade(d === selectedDecade ? null : d)}>{d}</button>
          ))}
        </div>
        <div className="ref-tl-acts">
          {hasOverrides && (
            <button type="button" className="ref-tl-act" onClick={resetLayout} title="Snap every card back to its auto position">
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
          aria-label="Historical timeline — drag to pan, scroll or ⌘-scroll to zoom, drag a card to arrange"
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
            className="ref-tl-scale"
            style={{ width: TRACK_W, height: CONTENT_H, transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`, transformOrigin: 'top left' }}
          >
            <TimelineRuler placed={placed} overrides={overrides} onCardDown={onCardDown} justDraggedRef={justDragged} />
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
