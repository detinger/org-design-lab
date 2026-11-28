import { BaseEdge, EdgeLabelRenderer, Position, useInternalNode, type EdgeProps, type InternalNode } from '@xyflow/react';

/**
 * Floating edges: instead of pinning to fixed handles, a connection attaches to the point on each node's
 * border that faces the other node. The line then takes the short, direct route between the two cards and
 * re-routes itself as they move — a reporting line can run top-to-bottom or side-to-side, whichever is nearer.
 * Geometry adapted from the React Flow "floating edges" example.
 */

function centre(node: InternalNode) {
  const w = node.measured?.width ?? 0, h = node.measured?.height ?? 0;
  const p = node.internals.positionAbsolute;
  return { x: p.x + w / 2, y: p.y + h / 2, w, h };
}

/** The point where the line from `node`'s centre to `other`'s centre crosses `node`'s border. */
function intersection(node: InternalNode, other: InternalNode) {
  const n = centre(node), o = centre(other);
  const w = n.w / 2, h = n.h / 2;
  if (!w || !h) return { x: n.x, y: n.y };
  const xx = (o.x - n.x) / (2 * w) - (o.y - n.y) / (2 * h);
  const yy = (o.x - n.x) / (2 * w) + (o.y - n.y) / (2 * h);
  const a = 1 / (Math.abs(xx) + Math.abs(yy) || 1);
  const bx = a * xx, by = a * yy;
  return { x: w * (bx + by) + n.x, y: h * (-bx + by) + n.y };
}

function sideAt(node: InternalNode, point: { x: number; y: number }): Position {
  const c = centre(node);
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

/**
 * A floating bezier. `data.offset` (a signed lane index) shifts the whole curve perpendicular to the pair's
 * axis, so two nodes joined both ways — or by several links — run side by side instead of on top of each other.
 * The perpendicular is taken in a canonical direction (by node id), so reciprocal edges land on opposite sides.
 */
export function FloatingEdge({ id, source, target, markerEnd, style, label, interactionWidth, data }: EdgeProps) {
  const s = useInternalNode(source);
  const t = useInternalNode(target);
  if (!s || !t) return null;
  const { sx, sy, tx, ty, sourcePos, targetPos } = getEdgeParams(s, t);
  const offset = typeof data?.offset === 'number' ? data.offset : 0;

  let sStart = { x: sx, y: sy }, tEnd = { x: tx, y: ty };
  const offH = Math.max(40, Math.abs(tx - sx) * 0.5), offV = Math.max(40, Math.abs(ty - sy) * 0.5);
  let c1 = offsetAlong(sStart, sourcePos, offH), c2 = offsetAlong(tEnd, targetPos, offV);

  if (offset) {
    // Perpendicular to the canonical axis (lower id → higher id), the same for both directions of a pair.
    const forward = source < target;
    const ax = (forward ? tx - sx : sx - tx), ay = (forward ? ty - sy : sy - ty);
    const len = Math.hypot(ax, ay) || 1;
    const px = -ay / len, py = ax / len;
    const end = offset * 13, mid = offset * 46;
    sStart = { x: sx + px * end, y: sy + py * end };
    tEnd = { x: tx + px * end, y: ty + py * end };
    c1 = { x: offsetAlong(sStart, sourcePos, offH).x + px * mid, y: offsetAlong(sStart, sourcePos, offH).y + py * mid };
    c2 = { x: offsetAlong(tEnd, targetPos, offV).x + px * mid, y: offsetAlong(tEnd, targetPos, offV).y + py * mid };
  }

  const path = `M ${sStart.x} ${sStart.y} C ${c1.x} ${c1.y} ${c2.x} ${c2.y} ${tEnd.x} ${tEnd.y}`;
  const labelX = (sStart.x + tEnd.x) / 2 + (c1.x + c2.x - sStart.x - tEnd.x) * 0.25;
  const labelY = (sStart.y + tEnd.y) / 2 + (c1.y + c2.y - sStart.y - tEnd.y) * 0.25;
  return (
    <>
      <BaseEdge id={id} path={path} markerEnd={markerEnd} style={style} interactionWidth={interactionWidth ?? 18} />
      {label && (
        <EdgeLabelRenderer>
          <div className="og-edge-label" style={{ transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)` }}>{label}</div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

export const edgeTypes = { floating: FloatingEdge };
