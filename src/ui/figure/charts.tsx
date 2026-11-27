import { useEffect, useState, type ReactNode } from 'react';

/**
 * Theme-aware SVG charts: colours from tokens, 11px axes, zero-baseline bars, a legend with line styles,
 * and an equivalent data table for every chart. Charts are drawn at the measured width (no viewBox scaling).
 */

/** Measure the rendered width so SVG text stays at its true pixel size. Returns a callback ref. */
export function useChartWidth(fallback = 640): [(el: HTMLDivElement | null) => void, number] {
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  const [w, setW] = useState(fallback);
  useEffect(() => {
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(entries => {
      const cw = Math.round(entries[0]!.contentRect.width);
      if (cw > 0) setW(Math.max(260, cw));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [el]);
  return [setEl, w];
}

export type SeriesColor = 'baseline' | 'alternative' | 'reference';
export const SERIES_COLOR: Record<SeriesColor, string> = { baseline: 'var(--chart-1)', alternative: 'var(--chart-2)', reference: 'var(--chart-3)' };

export const fmt = (v: number, digits = 1) => (Number.isInteger(v) ? String(v) : v.toFixed(digits));

function niceMax(v: number): number {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
}

/** Round tick values (1, 2 or 5 × a power of ten apart) that lie inside [lo, hi]. */
export function niceTicks(lo: number, hi: number, target = 5): number[] {
  if (!Number.isFinite(lo) || !Number.isFinite(hi) || hi <= lo) return [lo];
  const raw = (hi - lo) / target, p = 10 ** Math.floor(Math.log10(raw)), n = raw / p;
  const step = (n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10) * p;
  const out: number[] = [];
  for (let k = Math.ceil(lo / step - 1e-9); k * step <= hi + step * 1e-9; k++) out.push(Number((k * step).toPrecision(12)));
  return out;
}

export function ChartFrame({ title, question, children, table, legend }: { title: string; question?: string; children: ReactNode; table?: ReactNode; legend?: ReactNode }) {
  return (
    <figure className="chart">
      <div className="chart-head"><h3>{title}</h3></div>
      {question && <p className="chart-q">{question}</p>}
      {children}
      {legend}
      {table && <details className="chart-table"><summary>Show data table</summary>{table}</details>}
    </figure>
  );
}

export function Legend({ items }: { items: { label: string; color: SeriesColor; dashed?: boolean }[] }) {
  return (
    <div className="chart-legend">
      {items.map(s => (
        <span key={s.label}>
          <svg viewBox="0 0 24 8" width={24} height={8} aria-hidden="true"><line x1="0" y1="4" x2="24" y2="4" stroke={SERIES_COLOR[s.color]} strokeWidth="3" strokeDasharray={s.dashed ? '5 3' : undefined} /></svg>
          {s.label}
        </span>
      ))}
    </div>
  );
}

/**
 * Grouped horizontal bars: one row per category, one bar per series. Zero baseline, value labels at the bar end.
 * Used to compare two designs (baseline vs alternative) metric by metric.
 */
export function GroupedBars({ rows, series, ariaLabel, max }: {
  rows: { label: string; values: number[] }[];
  series: { label: string; color: SeriesColor }[];
  ariaLabel: string;
  max?: number;
}) {
  const [box, W] = useChartWidth();
  const L = Math.min(180, Math.round(W * 0.34)), R = 44, barH = 14, gap = 4, rowGap = 14;
  const rowH = series.length * barH + (series.length - 1) * gap;
  const H = rows.length * (rowH + rowGap) + 6;
  const top = max ?? niceMax(Math.max(1, ...rows.flatMap(r => r.values)));
  const x = (v: number) => L + (Math.max(0, v) / top) * (W - L - R);
  return (
    <div ref={box}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={ariaLabel}>
        <line x1={L} x2={L} y1={0} y2={H - 6} stroke="var(--chart-axis)" />
        {rows.map((r, ri) => {
          const y0 = ri * (rowH + rowGap) + 3;
          return (
            <g key={r.label}>
              <text x={L - 8} y={y0 + rowH / 2 + 4} textAnchor="end" style={{ fontSize: 12, fill: 'var(--text)' }}>{r.label}</text>
              {r.values.map((v, si) => {
                const y = y0 + si * (barH + gap);
                return (
                  <g key={si}>
                    <rect x={L} y={y} width={Math.max(1, x(v) - L)} height={barH} rx={2} fill={SERIES_COLOR[series[si]!.color]} />
                    <text x={x(v) + 6} y={y + barH - 3} style={{ fontSize: 11, fill: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums' }}>{fmt(v)}</text>
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** The data table that accompanies a chart. */
export function DataTable({ columns, rows, caption }: { columns: string[]; rows: (string | number)[][]; caption?: string }) {
  return (
    <div className="chart-table-wrap" tabIndex={0} role="region" aria-label={caption ?? 'Chart data'}>
      <table className="chart-data">
        {caption && <caption>{caption}</caption>}
        <thead><tr>{columns.map((c, i) => <th key={c} scope="col" className={i > 0 ? 'num' : undefined}>{c}</th>)}</tr></thead>
        <tbody>{rows.map((r, ri) => <tr key={ri}>{r.map((v, ci) => ci === 0 ? <th key={ci} scope="row">{v}</th> : <td key={ci} className="num">{typeof v === 'number' ? fmt(v) : v}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
