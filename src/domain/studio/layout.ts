import type { Scenario, Unit } from './model';

/**
 * Deterministic org-chart layout (a tidy tree), so the chart never jumps between edits.
 * A parent whose children are all leaves and that has many of them stacks them in a compact grid,
 * the way org-chart tools do, instead of one very wide row.
 */

export const NODE_W = 208;
export const NODE_H = 84;
const GAP_X = 28;
const GAP_Y = 64;
const STACK_GAP_Y = 16;
const STACK_FROM = 5;

export interface Placed { id: string; x: number; y: number }

export function layoutTree(s: Scenario): Map<string, Placed> {
  const kids = new Map<string, Unit[]>();
  for (const u of s.units) if (u.parentId) kids.set(u.parentId, [...(kids.get(u.parentId) ?? []), u]);
  const root = s.units.find(u => u.parentId === null);
  const out = new Map<string, Placed>();
  if (!root) return out;

  const isLeaf = (id: string) => !(kids.get(id)?.length);
  const stackCols = (id: string) => {
    const c = kids.get(id) ?? [];
    if (c.length < STACK_FROM || !c.every(k => isLeaf(k.id))) return 0;
    return c.length > 8 ? 3 : 2;
  };

  const widthMemo = new Map<string, number>();
  const width = (id: string, guard = new Set<string>()): number => {
    if (widthMemo.has(id)) return widthMemo.get(id)!;
    if (guard.has(id)) return NODE_W;
    guard.add(id);
    const c = kids.get(id) ?? [];
    let w = NODE_W;
    const cols = stackCols(id);
    if (cols) w = Math.max(NODE_W, cols * NODE_W + (cols - 1) * GAP_X);
    else if (c.length) w = Math.max(NODE_W, c.reduce((sum, k) => sum + width(k.id, guard), 0) + GAP_X * (c.length - 1));
    widthMemo.set(id, w);
    return w;
  };

  const place = (id: string, left: number, top: number, guard = new Set<string>()) => {
    if (guard.has(id)) return;
    guard.add(id);
    const w = width(id);
    out.set(id, { id, x: left + (w - NODE_W) / 2, y: top });
    const c = kids.get(id) ?? [];
    const cols = stackCols(id);
    if (cols) {
      const gridW = cols * NODE_W + (cols - 1) * GAP_X;
      const x0 = left + (w - gridW) / 2;
      c.forEach((k, i) => out.set(k.id, { id: k.id, x: x0 + (i % cols) * (NODE_W + GAP_X), y: top + NODE_H + GAP_Y + Math.floor(i / cols) * (NODE_H + STACK_GAP_Y) }));
      return;
    }
    let x = left;
    for (const k of c) { place(k.id, x, top + NODE_H + GAP_Y, guard); x += width(k.id) + GAP_X; }
  };
  place(root.id, 0, 0);
  return out;
}
