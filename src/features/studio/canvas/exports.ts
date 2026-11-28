import { EDGE_DEF, edgeRestatesContainment, isContainer, NODE_DEF, NODE_H, NODE_W, nodeSize, type GraphDoc, type OrgGraph } from '@/domain/studio/graph';

/**
 * Downloads of a design: JSON (the data), SVG (a vector picture drawn from the model, so it is crisp and
 * theme-coloured), and PDF (the same picture rasterised and wrapped in a one-page PDF — no library needed).
 */

const fileBase = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'design';

function download(name: string, data: BlobPart, mime: string): void {
  const url = URL.createObjectURL(new Blob([data], { type: mime }));
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}

export function exportJson(doc: GraphDoc): void {
  download(`${fileBase(doc.name)}.json`, JSON.stringify(doc, null, 2), 'application/json');
}

// ── SVG ──────────────────────────────────────────────────────────────────

const root = () => (typeof document !== 'undefined' ? getComputedStyle(document.documentElement) : null);
/** Resolve a `var(--x)` colour expression against the live theme, with a light-theme fallback for standalone files. */
function colour(expr: string, fallback: string): string {
  const m = /var\((--[a-z0-9-]+)\)/i.exec(expr);
  const v = m ? root()?.getPropertyValue(m[1]!).trim() : expr.trim();
  return v || fallback;
}
const xml = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const ellipsis = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s);

type Side = 'L' | 'R' | 'T' | 'B';
/** Which side a contact point leans toward, for the curve's end tangent. */
function leanSide(cx: number, cy: number, hw: number, hh: number, px: number, py: number): Side {
  const dx = (px - cx) / (hw || 1), dy = (py - cy) / (hh || 1);
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? 'R' : 'L';
  return dy >= 0 ? 'B' : 'T';
}

/** Where the line from a node's centre toward a point crosses the node's border, and which side it crosses.
 *  `round` nodes (the circle primitive, person) meet the line on their ellipse so the arc touches the round edge. */
function border(cx: number, cy: number, hw: number, hh: number, tx: number, ty: number, round = false): { x: number; y: number; side: Side } {
  const dx = tx - cx, dy = ty - cy;
  if (!dx && !dy) return { x: cx, y: cy, side: 'B' };
  if (round) {
    const t = 1 / Math.hypot(dx / hw, dy / hh);
    const x = cx + dx * t, y = cy + dy * t;
    return { x, y, side: leanSide(cx, cy, hw, hh, x, y) };
  }
  const s = 1 / Math.max(Math.abs(dx) / hw, Math.abs(dy) / hh);
  const x = cx + dx * s, y = cy + dy * s;
  let side: Side = 'B';
  if (Math.abs(x - (cx - hw)) < 0.5) side = 'L';
  else if (Math.abs(x - (cx + hw)) < 0.5) side = 'R';
  else if (Math.abs(y - (cy - hh)) < 0.5) side = 'T';
  return { x, y, side };
}

interface Pt { x: number; y: number }
/** The cubic-bezier control points between two border points, curving out of each side — matches the canvas.
 *  `offset` lanes the curve perpendicular to the canonical axis so reciprocal/parallel edges run side by side. */
function bezierCurve(sp: { x: number; y: number; side: Side }, tp: { x: number; y: number; side: Side }, offset = 0, forward = true): { s: Pt; c1: Pt; c2: Pt; t: Pt } {
  const offH = Math.max(40, Math.abs(tp.x - sp.x) * 0.5), offV = Math.max(40, Math.abs(tp.y - sp.y) * 0.5);
  const ctrl = (p: { x: number; y: number; side: Side }): Pt =>
    p.side === 'L' ? { x: p.x - offH, y: p.y } : p.side === 'R' ? { x: p.x + offH, y: p.y } : p.side === 'T' ? { x: p.x, y: p.y - offV } : { x: p.x, y: p.y + offV };
  let s: Pt = { x: sp.x, y: sp.y }, t: Pt = { x: tp.x, y: tp.y }, c1 = ctrl(sp), c2 = ctrl(tp);
  if (offset) {
    const ax = forward ? tp.x - sp.x : sp.x - tp.x, ay = forward ? tp.y - sp.y : sp.y - tp.y;
    const len = Math.hypot(ax, ay) || 1, px = -ay / len, py = ax / len;
    const end = offset * 13, mid = offset * 46;
    s = { x: sp.x + px * end, y: sp.y + py * end }; t = { x: tp.x + px * end, y: tp.y + py * end };
    c1 = { x: ctrl({ ...s, side: sp.side }).x + px * mid, y: ctrl({ ...s, side: sp.side }).y + py * mid };
    c2 = { x: ctrl({ ...t, side: tp.side }).x + px * mid, y: ctrl({ ...t, side: tp.side }).y + py * mid };
  }
  return { s, c1, c2, t };
}
const pathD = (b: { s: Pt; c1: Pt; c2: Pt; t: Pt }) =>
  `M ${b.s.x.toFixed(1)} ${b.s.y.toFixed(1)} C ${b.c1.x.toFixed(1)} ${b.c1.y.toFixed(1)} ${b.c2.x.toFixed(1)} ${b.c2.y.toFixed(1)} ${b.t.x.toFixed(1)} ${b.t.y.toFixed(1)}`;

/** A closed arrowhead at the curve's end, aligned to its end tangent (c2 → t) so it meets the node cleanly. */
function arrowHead(b: { c2: Pt; t: Pt }, colour: string): string {
  let dx = b.t.x - b.c2.x, dy = b.t.y - b.c2.y;
  const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
  const L = 12, half = 5.5;
  const bx = b.t.x - dx * L, by = b.t.y - dy * L, nx = -dy, ny = dx;
  const p1x = bx + nx * half, p1y = by + ny * half, p2x = bx - nx * half, p2y = by - ny * half;
  return `<polygon points="${b.t.x.toFixed(1)},${b.t.y.toFixed(1)} ${p1x.toFixed(1)},${p1y.toFixed(1)} ${p2x.toFixed(1)},${p2y.toFixed(1)}" fill="${colour}"/>`;
}

const RADIUS: Record<string, number> = { box: 8, round: 16, pill: 36, circle: 36, hex: 3, dashed: 12, folder: 10, frame: 14 };

export function graphToSvg(doc: GraphDoc): string {
  const g: OrgGraph = doc.graph;
  const pad = 48;
  const minX = g.nodes.length ? Math.min(...g.nodes.map(n => n.x)) : 0;
  const minY = g.nodes.length ? Math.min(...g.nodes.map(n => n.y)) : 0;
  const maxX = g.nodes.length ? Math.max(...g.nodes.map(n => n.x + nodeSize(n).w)) : NODE_W;
  const maxY = g.nodes.length ? Math.max(...g.nodes.map(n => n.y + nodeSize(n).h)) : NODE_H;
  const w = Math.round(maxX - minX + pad * 2), h = Math.round(maxY - minY + pad * 2);
  const ox = pad - minX, oy = pad - minY;

  const cText = colour('var(--text)', '#1a2230');
  const cMuted = colour('var(--text-muted)', '#5a6779');
  const cBg = colour('var(--bg-elevated)', '#ffffff');

  const byId = new Map(g.nodes.map(n => [n.id, n]));
  const parts: string[] = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif">`);
  parts.push(`<rect x="0" y="0" width="${w}" height="${h}" fill="${cBg}"/>`);

  // Containers first, so leaves and edges sit on top of them.
  const draw = (containers: boolean) => {
    for (const n of g.nodes) {
      if (isContainer(n.type) !== containers) continue;
      const def = NODE_DEF[n.type];
      const line = colour(def.tone.line, '#1f5f8b'), soft = colour(def.tone.soft, '#e3eef7');
      const sz = nodeSize(n), x = n.x + ox, y = n.y + oy, r = RADIUS[def.shape] ?? 8;
      const dashed = def.shape === 'dashed' || def.shape === 'frame' ? ' stroke-dasharray="6 4"' : '';
      const fill = containers ? soft : cBg, op = containers ? ' fill-opacity="0.5"' : '';
      const round = def.shape === 'circle';
      parts.push(`<g>`);
      if (round) {
        // An ellipse, drawn to match the canvas so edges (which meet the ellipse) touch the border.
        const cx = x + sz.w / 2, cy = y + sz.h / 2;
        parts.push(`<ellipse cx="${cx}" cy="${cy}" rx="${sz.w / 2}" ry="${sz.h / 2}" fill="${fill}"${op} stroke="${line}" stroke-width="2"/>`);
        // Badge + kind + name, near the top inside the round shape (matches the canvas).
        parts.push(`<circle cx="${cx}" cy="${y + 26}" r="6" fill="${soft}"/>`);
        parts.push(`<text x="${cx}" y="${y + 42}" fill="${line}" font-size="10" font-weight="700" letter-spacing="0.4" text-anchor="middle">${xml(def.label.toUpperCase())}</text>`);
        parts.push(`<text x="${cx}" y="${y + 60}" fill="${cText}" font-size="14" font-weight="650" text-anchor="middle">${xml(ellipsis(n.label.trim() || 'Unnamed', 18))}</text>`);
      } else {
        parts.push(`<rect x="${x}" y="${y}" width="${sz.w}" height="${sz.h}" rx="${r}" fill="${fill}"${op} stroke="${line}" stroke-width="2"${dashed}/>`);
        parts.push(`<rect x="${x + 11}" y="${y + 11}" width="12" height="12" rx="6" fill="${soft}"/>`);
        parts.push(`<text x="${x + 30}" y="${y + 21}" fill="${line}" font-size="10" font-weight="700" letter-spacing="0.4">${xml(def.label.toUpperCase())}</text>`);
        parts.push(`<text x="${x + 12}" y="${y + 40}" fill="${cText}" font-size="14" font-weight="650">${xml(ellipsis(n.label.trim() || 'Unnamed', 22))}</text>`);
      }
      parts.push(`</g>`);
    }
  };
  draw(true);

  // Edges (curved, like the canvas), laned so reciprocal/parallel links sit side by side.
  const total = new Map<string, number>(), seen = new Map<string, number>();
  for (const e of g.edges) { const k = e.from < e.to ? `${e.from}|${e.to}` : `${e.to}|${e.from}`; total.set(k, (total.get(k) ?? 0) + 1); }
  for (const e of g.edges) {
    const a = byId.get(e.from), b = byId.get(e.to);
    if (!a || !b) continue;
    if (edgeRestatesContainment(g, e)) continue; // hidden on the canvas; keep the picture in sync
    const as = nodeSize(a), bs = nodeSize(b);
    const acx = a.x + as.w / 2 + ox, acy = a.y + as.h / 2 + oy;
    const bcx = b.x + bs.w / 2 + ox, bcy = b.y + bs.h / 2 + oy;
    const sp = border(acx, acy, as.w / 2, as.h / 2, bcx, bcy, NODE_DEF[a.type].shape === 'circle');
    const tp = border(bcx, bcy, bs.w / 2, bs.h / 2, acx, acy, NODE_DEF[b.type].shape === 'circle');
    const k = e.from < e.to ? `${e.from}|${e.to}` : `${e.to}|${e.from}`;
    const n = total.get(k) ?? 1, i = seen.get(k) ?? 0; seen.set(k, i + 1);
    const offset = n > 1 ? i - (n - 1) / 2 : 0;
    const def = EDGE_DEF[e.kind];
    const col = colour(def.colour, '#5a6779');
    const dash = def.dash ? ` stroke-dasharray="${def.dash}"` : '';
    let bz: { s: Pt; c1: Pt; c2: Pt; t: Pt };
    if (e.bend) {
      // A manually stretched arc: a quadratic through the control point, like the canvas.
      const ctrl: Pt = { x: (acx + bcx) / 2 + e.bend.x, y: (acy + bcy) / 2 + e.bend.y };
      bz = { s: { x: sp.x, y: sp.y }, c1: ctrl, c2: ctrl, t: { x: tp.x, y: tp.y } };
      parts.push(`<path d="M ${sp.x.toFixed(1)} ${sp.y.toFixed(1)} Q ${ctrl.x.toFixed(1)} ${ctrl.y.toFixed(1)} ${tp.x.toFixed(1)} ${tp.y.toFixed(1)}" fill="none" stroke="${col}" stroke-width="2"${dash}/>`);
    } else {
      bz = bezierCurve(sp, tp, offset, e.from < e.to);
      parts.push(`<path d="${pathD(bz)}" fill="none" stroke="${col}" stroke-width="2"${dash}/>`);
    }
    if (def.arrow) parts.push(arrowHead(bz, col));
    if (e.label) {
      parts.push(`<text x="${((bz.s.x + bz.t.x) / 2).toFixed(1)}" y="${((bz.s.y + bz.t.y) / 2).toFixed(1)}" fill="${cMuted}" font-size="11" text-anchor="middle" dy="-3">${xml(e.label)}</text>`);
    }
  }

  draw(false); // leaf nodes on top
  parts.push(`</svg>`);
  return parts.join('\n');
}

export function exportSvg(doc: GraphDoc): void {
  download(`${fileBase(doc.name)}.svg`, `<?xml version="1.0" encoding="UTF-8"?>\n${graphToSvg(doc)}\n`, 'image/svg+xml');
}

// ── PDF (rasterise the SVG, embed as a JPEG in a one-page PDF) ─────────────

async function svgToJpeg(svg: string, scale = 2): Promise<{ bytes: Uint8Array; w: number; h: number }> {
  const m = /width="(\d+(?:\.\d+)?)" height="(\d+(?:\.\d+)?)"/.exec(svg);
  const w = Math.round(Number(m?.[1] ?? 1200)), h = Math.round(Number(m?.[2] ?? 800));
  const img = new Image();
  img.decoding = 'async';
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  const k = Math.min(scale, 6000 / Math.max(w, h));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w * k));
  canvas.height = Math.max(1, Math.round(h * k));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No drawing surface.');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>(res => canvas.toBlob(res, 'image/jpeg', 0.92));
  if (!blob) throw new Error('The picture could not be drawn.');
  return { bytes: new Uint8Array(await blob.arrayBuffer()), w: canvas.width, h: canvas.height };
}

/** A minimal single-page PDF that places one JPEG image, fitted to an A4 landscape page. */
function jpegToPdf(jpeg: Uint8Array, iw: number, ih: number): Uint8Array {
  const pageW = 842, pageH = 595, margin = 24;
  const k = Math.min((pageW - margin * 2) / iw, (pageH - margin * 2) / ih);
  const dw = iw * k, dh = ih * k, tx = (pageW - dw) / 2, ty = (pageH - dh) / 2;
  const content = `q\n${dw.toFixed(2)} 0 0 ${dh.toFixed(2)} ${tx.toFixed(2)} ${ty.toFixed(2)} cm\n/Im0 Do\nQ\n`;
  const enc = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [];
  let offset = 0;
  const push = (c: string | Uint8Array) => { const u = typeof c === 'string' ? enc.encode(c) : c; chunks.push(u); offset += u.length; };
  const obj = (n: number, dict: string, stream?: Uint8Array) => {
    offsets[n] = offset;
    push(`${n} 0 obj\n${dict}\n`);
    if (stream) { push('stream\n'); push(stream); push('\nendstream\n'); }
    push('endobj\n');
  };
  push('%PDF-1.3\n');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
  obj(4, `<< /Type /XObject /Subtype /Image /Width ${iw} /Height ${ih} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`, jpeg);
  const contentBytes = enc.encode(content);
  obj(5, `<< /Length ${contentBytes.length} >>`, contentBytes);
  const xrefAt = offset;
  const count = 6;
  let xref = `xref\n0 ${count}\n0000000000 65535 f \n`;
  for (let i = 1; i < count; i++) xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  push(xref);
  push(`trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${xrefAt}\n%%EOF\n`);
  const total = chunks.reduce((s, u) => s + u.length, 0);
  const out = new Uint8Array(total);
  let o = 0;
  for (const u of chunks) { out.set(u, o); o += u.length; }
  return out;
}

export async function exportPdf(doc: GraphDoc): Promise<void> {
  const { bytes, w, h } = await svgToJpeg(graphToSvg(doc));
  download(`${fileBase(doc.name)}.pdf`, jpegToPdf(bytes, w, h), 'application/pdf');
}
