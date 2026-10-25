import React, { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowDown, ArrowUp, Minus, Printer } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Callout } from '@/components/ui/Callout';
import { bindingStage, describeChange, METRICS, metricValue, type ExperimentReport } from '@/domain/simulation/experiment';
import { useCssTokens } from '@/hooks/useCssTokens';
import styles from './Simulation.module.css';

const TOKENS = ['--chart-1', '--chart-2', '--chart-grid', '--chart-axis', '--text-muted', '--chart-surface', '--border'] as const;

const fmt = (v: number, digits = 1) => (Number.isFinite(v) ? v.toFixed(digits) : '—');
const pct = (v: number) => `${Math.round(v * 100)}%`;

function Verdict({ delta, base, better }: { delta: number; base: number; better: 'up' | 'down' }) {
  if (Math.abs(delta) < Math.max(0.02 * Math.abs(base), 1e-6)) {
    return <Badge variant="default"><Minus size={11} aria-hidden="true" /> no meaningful change</Badge>;
  }
  const improved = better === 'up' ? delta > 0 : delta < 0;
  const Icon = delta > 0 ? ArrowUp : ArrowDown;
  return <Badge variant={improved ? 'success' : 'error'}><Icon size={11} aria-hidden="true" /> {improved ? 'better' : 'worse'}</Badge>;
}

interface Props {
  report: ExperimentReport;
  labels: { baseline: string; variant: string };
}

export function ResultsView({ report, labels }: Props) {
  const t = useCssTokens(TOKENS);
  const [showRaw, setShowRaw] = useState(false);
  const multiSeed = report.seeds.length > 1;

  const baseRuns = report.runs.map(r => r.baseline);
  const varRuns = report.runs.map(r => r.variant);
  const bindA = bindingStage(baseRuns);
  const bindB = bindingStage(varRuns);

  // Utilization per stage, median over seeds; stages may differ between designs
  const stageData = useMemo(() => {
    const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor((s.length - 1) / 2)] ?? 0; };
    const labelsInOrder = [...new Set([...report.runs[0]!.baseline.stages, ...report.runs[0]!.variant.stages].map(s => s.label))];
    return labelsInOrder.map(label => {
      const pick = (runs: typeof baseRuns, key: 'utilization' | 'meanQueue') => {
        const vals = runs.map(r => r.stages.find(s => s.label === label)?.[key]).filter((v): v is number => v !== undefined);
        return vals.length ? median(vals) : null;
      };
      return {
        stage: label,
        baselineUtil: pick(baseRuns, 'utilization'), variantUtil: pick(varRuns, 'utilization'),
        baselineQueue: pick(baseRuns, 'meanQueue'), variantQueue: pick(varRuns, 'meanQueue'),
      };
    });
  }, [report]); // eslint-disable-line react-hooks/exhaustive-deps

  const warnings = [...new Set([
    ...report.runs[0]!.baseline.warnings.map(w => `${labels.baseline}: ${w}`),
    ...report.runs[0]!.variant.warnings.map(w => `${labels.variant}: ${w}`),
  ])];

  const exportReport = () => {
    // event samples beyond the first run add bulk without adding information
    const slim = { ...report, runs: report.runs.map((r, i) => i === 0 ? r : { ...r, baseline: { ...r.baseline, eventsSample: [] }, variant: { ...r.variant, eventsSample: [] } }) };
    const url = URL.createObjectURL(new Blob([JSON.stringify(slim, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `experiment-${report.baseline.id.replace(/[^a-z0-9]/gi, '-')}-seed${report.seeds[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const axis = { stroke: t['--chart-axis'], tick: { fill: t['--text-muted'], fontSize: 12 } };
  const tooltipStyle = { background: t['--chart-surface'], border: `1px solid ${t['--border']}`, borderRadius: 6, fontSize: 12 };

  return (
    <div className={`${styles.results} print-report`} aria-live="polite">
      <section>
        <h3 className={styles.h3}>What changed</h3>
        {report.changes.length === 0 ? (
          <p className={styles.muted}>Nothing — both runs use identical parameters, so any difference would be a bug.</p>
        ) : (
          report.changes.length <= 8 ? (
            <ul className={styles.changes}>
              {report.changes.map(c => <li key={c.path}>{describeChange(c)}</li>)}
            </ul>
          ) : (
            <details>
              <summary className={styles.muted}>
                {report.changes.length} differences — the designs have different structures
                ({report.changes.filter(c => c.baseline === undefined).length} added, {report.changes.filter(c => c.variant === undefined).length} removed). Show all
              </summary>
              <ul className={styles.changes}>
                {report.changes.map(c => <li key={c.path}>{describeChange(c)}</li>)}
              </ul>
            </details>
          )
        )}
        <p className={styles.muted}>
          Same seed{multiSeed ? 's' : ''} for both designs ({multiSeed ? `${report.seeds[0]}–${report.seeds.at(-1)}` : report.seeds[0]}),
          so differences come only from the parameters above. Engine {report.engineVersion}. <Badge variant="info">simulated</Badge>
        </p>
      </section>

      <section className={styles.tiles}>
        {report.summary.map(s => {
          const meta = METRICS.find(m => m.key === s.key)!;
          return (
            <div key={s.key} className={styles.tile} title={meta.derivation}>
              <div className={styles.tileLabel}>{meta.label}</div>
              <div className={styles.tileValues}>
                <span>{fmt(s.baselineMedian)}</span>
                <span className={styles.arrow} aria-hidden="true">→</span>
                <strong>{fmt(s.variantMedian)}</strong>
                <span className={styles.unit}>{meta.unit}</span>
              </div>
              <div className={styles.tileDelta}>
                Δ {s.deltaMedian >= 0 ? '+' : ''}{fmt(s.deltaMedian)}
                {multiSeed && <span className={styles.muted}> (p10 {fmt(s.deltaP10)} … p90 {fmt(s.deltaP90)})</span>}
              </div>
              <Verdict delta={s.deltaMedian} base={s.baselineMedian} better={meta.betterDirection} />
            </div>
          );
        })}
      </section>

      {bindA && bindB && (
        <Callout variant="info" title="Binding constraint">
          {labels.baseline}: <strong>{bindA.label}</strong> ({pct(bindA.utilization)} busy). {labels.variant}: <strong>{bindB.label}</strong> ({pct(bindB.utilization)} busy).
          {bindA.label !== bindB.label && ' The constraint has moved.'}
        </Callout>
      )}

      <section>
        <h3 className={styles.h3}>Utilization by stage</h3>
        <div className={styles.chart} role="img" aria-label="Utilization by stage chart. Exact values are available in the Stage data table below.">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={stageData} barGap={2} barCategoryGap="20%" margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
              <CartesianGrid vertical={false} stroke={t['--chart-grid']} />
              <XAxis dataKey="stage" {...axis} interval={0} />
              <YAxis domain={[0, 1]} tickFormatter={pct} {...axis} width={44} />
              <Tooltip formatter={(v: number) => pct(v)} contentStyle={tooltipStyle} cursor={{ fill: t['--chart-grid'], opacity: 0.4 }} />
              <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="baselineUtil" name={labels.baseline} fill={t['--chart-1']} radius={[4, 4, 0, 0]} isAnimationActive={false} />
              <Bar dataKey="variantUtil" name={labels.variant} fill={t['--chart-2']} radius={[4, 4, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <h3 className={styles.h3}>Average queue by stage (items waiting)</h3>
        <div className={styles.chart} role="img" aria-label="Average queue by stage chart. Exact values are available in the Stage data table below.">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={stageData} barGap={2} barCategoryGap="20%" margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
              <CartesianGrid vertical={false} stroke={t['--chart-grid']} />
              <XAxis dataKey="stage" {...axis} interval={0} />
              <YAxis {...axis} width={44} />
              <Tooltip formatter={(v: number) => fmt(v)} contentStyle={tooltipStyle} cursor={{ fill: t['--chart-grid'], opacity: 0.4 }} />
              <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="baselineQueue" name={labels.baseline} fill={t['--chart-1']} radius={[4, 4, 0, 0]} isAnimationActive={false} />
              <Bar dataKey="variantQueue" name={labels.variant} fill={t['--chart-2']} radius={[4, 4, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <caption>Stage data (median over seeds)</caption>
            <thead>
              <tr><th scope="col">Stage</th><th scope="col">{labels.baseline} busy</th><th scope="col">{labels.variant} busy</th><th scope="col">{labels.baseline} queue</th><th scope="col">{labels.variant} queue</th></tr>
            </thead>
            <tbody>
              {stageData.map(d => (
                <tr key={d.stage}>
                  <th scope="row">{d.stage}</th>
                  <td>{d.baselineUtil === null ? '—' : pct(d.baselineUtil)}</td>
                  <td>{d.variantUtil === null ? '—' : pct(d.variantUtil)}</td>
                  <td>{d.baselineQueue === null ? '—' : fmt(d.baselineQueue)}</td>
                  <td>{d.variantQueue === null ? '—' : fmt(d.variantQueue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {warnings.length > 0 && (
        <Callout variant="warning" title="Read with care">
          <ul className={styles.plainList}>{warnings.map(w => <li key={w}>{w}</li>)}</ul>
        </Callout>
      )}

      <section>
        <h3 className={styles.h3}>Assumptions</h3>
        <ul className={styles.plainList}>{report.assumptions.map(a => <li key={a}>{a}</li>)}</ul>
        <p className={styles.muted}>
          This is a small teaching model. It shows how structure and capacity interact under these assumptions; it does
          not predict what would happen in a real organization.
        </p>
      </section>

      <div className={`${styles.actions} no-print`}>
        <Button size="sm" variant="ghost" onClick={() => setShowRaw(v => !v)} aria-expanded={showRaw}>
          {showRaw ? 'Hide' : 'Show'} per-seed results
        </Button>
        <Button size="sm" onClick={() => window.print()}><Printer size={14} aria-hidden="true" /> Print report</Button>
        <Button size="sm" onClick={exportReport}>Export report (JSON)</Button>
      </div>
      {showRaw && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <caption>Per-seed results</caption>
            <thead>
              <tr>
                <th scope="col">Seed</th>
                {METRICS.flatMap(m => [
                  <th scope="col" key={`${m.key}-a`}>{m.label} · {labels.baseline}</th>,
                  <th scope="col" key={`${m.key}-b`}>{m.label} · {labels.variant}</th>,
                ])}
              </tr>
            </thead>
            <tbody>
              {report.runs.map(r => (
                <tr key={r.seed}>
                  <th scope="row">{r.seed}</th>
                  {METRICS.flatMap(m => [
                    <td key={`${m.key}-a`}>{fmt(metricValue(r.baseline, m.key), 2)}</td>,
                    <td key={`${m.key}-b`}>{fmt(metricValue(r.variant, m.key), 2)}</td>,
                  ])}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
