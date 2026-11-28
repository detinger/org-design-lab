import { useRef, type PointerEvent as RPE } from 'react';
import { BaseEdge, EdgeLabelRenderer, Position, useInternalNode, useReactFlow, type EdgeProps, type InternalNode } from '@xyflow/react';
import { NODE_DEF, type OrgNodeType } from '@/domain/studio/graph';

/**
 * Floating edges: instead of pinning to fixed handles, a connection attaches to the point on each node's
 * border that faces the other node. The line then takes the short, direct route between the two cards and
 * re-routes itself as they move — a reporting line can run top-to-bottom or side-to-side, whichever is nearer.
 * Geometry adapted from the React Flow "floating edges" example. Rectangular nodes meet the line on their
 * bounding box; round nodes (shape 'circle') meet it on the ellipse of their half-width/half-height, so the
 * arc touches the actual round border at every angle — including diagonals — even after the circle is resized.
 */

function centre(node: InternalNode) {
  const w = node.measured?.width ?? 0, h = node.measured?.height ?? 0;
  const p = node.internals.positionAbsolute;
  return { x: p.x + w / 2, y: p.y + h / 2, w, h };
}

const modelType = (node: InternalNode): OrgNodeType | undefined =>
  (node.data as { node?: { type?: OrgNodeType } } | undefined)?.node?.type;

/** True when a node is drawn as a round shape (circle primitive, person) — so edges meet it on an ellipse. */
function isRound(node: InternalNode): boolean {
  const type = modelType(node);
  return !!type && NODE_DEF[type]?.shape === 'circle';
}

/** The point where the line from `node`'s centre to `other`'s centre crosses `node`'s rectangular border. */
function rectIntersection(node: InternalNode, other: InternalNode) {
  const n = centre(node), o = centre(other);
  const w = n.w / 2, h = n.h / 2;
  if (!w || !h) return { x: n.x, y: n.y };
  const xx = (o.x - n.x) / (2 * w) - (o.y - n.y) / (2 * h);
  const yy = (o.x - n.x) / (2 * w) + (o.y - n.y) / (2 * h);
  const a = 1 / (Math.abs(xx) + Math.abs(yy) || 1);
  const bx = a * xx, by = a * yy;
  return { x: w * (bx + by) + n.x, y: h * (-bx + by) + n.y };
}

/** The point where the line from `node`'s centre toward `other`'s centre crosses `node`'s ellipse border. */
function ellipseIntersection(node: InternalNode, other: InternalNode) {
  const n = centre(node), o = centre(other);
  const rx = n.w / 2, ry = n.h / 2;
  if (!rx || !ry) return { x: n.x, y: n.y };
  const dx = o.x - n.x, dy = o.y - n.y;
  if (!dx && !dy) return { x: n.x + rx, y: n.y };
  // Scale the direction so (dx·t/rx)² + (dy·t/ry)² = 1 — t is where the ray meets the ellipse.
  const t = 1 / Math.hypot(dx / rx, dy / ry);
  return { x: n.x + dx * t, y: n.y + dy * t };
}

function intersection(node: InternalNode, other: InternalNode) {
  return isRound(node) ? ellipseIntersection(node, other) : rectIntersection(node, other);
}

function sideAt(node: InternalNode, point: { x: number; y: number }): Position {
  const c = centre(node);
  // Round nodes have no flat sides; pick the side the contact point leans toward so the arc's end tangent
  // still peels off sensibly (left/right when more horizontal, top/bottom when more vertical).
  if (isRound(node)) {
    const dx = (point.x - c.x) / (c.w / 2 || 1), dy = (point.y - c.y) / (c.h / 2 || 1);
    if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? Position.Right : Position.Left;
    return dy >= 0 ? Position.Bottom : Position.Top;
  }
  const left = Math.round(c.x - c.w / 2), top = Math.round(c.y - c.h / 2);
  const px = Math.round(point.x), py = Math.round(point.y);
  if (px <= left + 1) return Position.Left;
  if (px >= left + c.w - 1) return Position.Right;
  if (py <= top + 1) return Position.Top;
  return Position.Bottom;
}

export function getEdgeParams(source: InternalNode, target: InternalNode) {
  const sp = intersection(source, target);
  const tp = intersection(target, source);
  return { sx: sp.x, sy: sp.y, tx: tp.x, ty: tp.y, sourcePos: sideAt(source, sp), targetPos: sideAt(target, tp) };
}

const offsetAlong = (p: { x: number; y: number }, side: Position, dist: number) =>
  side === Position.Left ? { x: p.x - dist, y: p.y } : side === Position.Right ? { x: p.x + dist, y: p.y }
    : side === Position.Top ? { x: p.x, y: p.y - dist } : { x: p.x, y: p.y + dist };

type Bend = { x: number; y: number };
interface EdgeExtra { offset?: number; bend?: Bend; onBend?: (id: string, o: Bend) => void; onStraighten?: (id: string) => void }

/**
 * A floating bezier. `data.offset` (a signed lane index) shifts the whole curve perpendicular to the pair's
 * axis, so two nodes joined both ways run side by side. When selected, a handle appears at the arc's middle:
 * drag it to stretch the arc (stored as `data.bend`, a control-point offset from the node-centre midpoint);
 * double-click it to straighten. A manually bent arc ignores the lane offset — the user is in charge of it.
 */
export function FloatingEdge({ id, source, target, markerEnd, style, label, interactionWidth, selected, data }: EdgeProps) {
  const rf = useReactFlow();
  const dragging = useRef(false);
  const s = useInternalNode(source);
  const t = useInternalNode(target);
  if (!s || !t) return null;
  const d = (data ?? {}) as EdgeExtra;
  const { sx, sy, tx, ty, sourcePos, targetPos } = getEdgeParams(s, t);
  const cs = centre(s), ct = centre(t);
  const cmx = (cs.x + ct.x) / 2, cmy = (cs.y + ct.y) / 2;

  let path: string, handleX: number, handleY: number, labelX: number, labelY: number;
  if (d.bend) {
    // Manual arc: a quadratic through the dragged control point.
    const ctrlX = cmx + d.bend.x, ctrlY = cmy + d.bend.y;
    path = `M ${sx} ${sy} Q ${ctrlX} ${ctrlY} ${tx} ${ty}`;
    handleX = (sx + 2 * ctrlX + tx) / 4; handleY = (sy + 2 * ctrlY + ty) / 4;
    labelX = handleX; labelY = handleY;
  } else {
    const offset = typeof d.offset === 'number' ? d.offset : 0;
    let sStart = { x: sx, y: sy }, tEnd = { x: tx, y: ty };
    const offH = Math.max(40, Math.abs(tx - sx) * 0.5), offV = Math.max(40, Math.abs(ty - sy) * 0.5);
    let c1 = offsetAlong(sStart, sourcePos, offH), c2 = offsetAlong(tEnd, targetPos, offV);
    if (offset) {
      const forward = source < target;
      const ax = (forward ? tx - sx : sx - tx), ay = (forward ? ty - sy : sy - ty);
      const len = Math.hypot(ax, ay) || 1, px = -ay / len, py = ax / len;
      const end = offset * 13, mid = offset * 46;
      sStart = { x: sx + px * end, y: sy + py * end };
      tEnd = { x: tx + px * end, y: ty + py * end };
      c1 = { x: offsetAlong(sStart, sourcePos, offH).x + px * mid, y: offsetAlong(sStart, sourcePos, offH).y + py * mid };
      c2 = { x: offsetAlong(tEnd, targetPos, offV).x + px * mid, y: offsetAlong(tEnd, targetPos, offV).y + py * mid };
    }
    path = `M ${sStart.x} ${sStart.y} C ${c1.x} ${c1.y} ${c2.x} ${c2.y} ${tEnd.x} ${tEnd.y}`;
    handleX = (sStart.x + 3 * c1.x + 3 * c2.x + tEnd.x) / 8; handleY = (sStart.y + 3 * c1.y + 3 * c2.y + tEnd.y) / 8;
    labelX = (sStart.x + tEnd.x) / 2 + (c1.x + c2.x - sStart.x - tEnd.x) * 0.25;
    labelY = (sStart.y + tEnd.y) / 2 + (c1.y + c2.y - sStart.y - tEnd.y) * 0.25;
  }

  // Pointer capture keeps the moves coming to this element even as the store re-renders the edge mid-drag.
  const onDown = (e: RPE<HTMLDivElement>) => {
    e.stopPropagation(); e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragging.current = true;
  };
  const onMove = (e: RPE<HTMLDivElement>) => {
    if (!dragging.current) return;
    const f = rf.screenToFlowPosition({ x: e.clientX, y: e.clientY });
    d.onBend?.(id, { x: f.x - cmx, y: f.y - cmy });
  };
  const onUp = (e: RPE<HTMLDivElement>) => {
    dragging.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };

  return (
    <>
      <BaseEdge id={id} path={path} markerEnd={markerEnd} style={style} interactionWidth={interactionWidth ?? 18} />
      {label && (
        <EdgeLabelRenderer>
          <div className="og-edge-label" style={{ transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)` }}>{label}</div>
        </EdgeLabelRenderer>
      )}
      {selected && (
        <EdgeLabelRenderer>
          <div
            className={`og-edge-handle nodrag nopan${d.bend ? ' is-bent' : ''}`}
            style={{ transform: `translate(-50%, -50%) translate(${handleX}px, ${handleY}px)`, pointerEvents: 'all' }}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onDoubleClick={e => { e.stopPropagation(); d.onStraighten?.(id); }}
            title="Drag to stretch the arc · double-click to straighten"
          />
        </EdgeLabelRenderer>
      )}
    </>
  );
}

export const edgeTypes = { floating: FloatingEdge };
