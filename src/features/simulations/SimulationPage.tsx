import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Button } from '@/components/ui/Button';
import { Callout } from '@/components/ui/Callout';
import { TabList } from '@/components/ui/TabList';
import { ecommerceInitial, ecommerceTarget } from '@/data/cases/ecommerce-checkout';
import { loadDocument } from '@/lib/persistence/db';
import type { OrganizationDocument } from '@/domain/organization/schema';
import { assessCognitiveLoad, DEFAULT_LOAD_WEIGHTS } from '@/domain/organization/cognitive-load';
import { seedsFrom } from '@/domain/simulation/experiment';
import type { SimulationConfig } from '@/domain/simulation/schema';
import {
  AI_DEFAULT, aiConfig, pipelineConfig, TOC_DEFAULT, VALUE_STREAM_DEFAULT, valueStreamConfig, valueStreamPath,
  type AiParams, type PipelineParams, type ValueStreamSimParams,
} from '@/domain/simulation/scenarios';
import { useCssTokens } from '@/hooks/useCssTokens';
import { ResultsView } from './ResultsView';
import { useExperiment } from './useExperiment';
import styles from './Simulation.module.css';

const LABS = [
  { id: 'toc', label: 'Theory of Constraints' },
  { id: 'ai', label: 'AI bottleneck migration' },
  { id: 'org', label: 'Org redesign' },
  { id: 'load', label: 'Cognitive-load sensitivity' },
];

// ─── Shared run controls ─────────────────────────────────────────────────────

function Experiment({ baseline, variant, labels }: {
  baseline: SimulationConfig; variant: SimulationConfig; labels: { baseline: string; variant: string };
}) {
  const { status, run, cancel } = useExperiment();
  const [firstSeed, setFirstSeed] = useState(12345);
  const [seedCount, setSeedCount] = useState(1);

  return (
    <>
      <div className={styles.runBar}>
        <label className={styles.field}>
          <span>Seed</span>
          <input type="number" min={0} value={firstSeed} onChange={e => setFirstSeed(Math.max(0, Math.floor(Number(e.target.value) || 0)))} />
        </label>
        <label className={styles.field}>
          <span>Repetitions</span>
          <select value={seedCount} onChange={e => setSeedCount(Number(e.target.value))}>
            <option value={1}>1 (single seed)</option>
            <option value={5}>5 seeds</option>
            <option value={20}>20 seeds (sensitivity)</option>
          </select>
        </label>
        {status.state === 'running' ? (
          <>
            <Button variant="danger" onClick={cancel}>Cancel</Button>
            <span className={styles.muted} role="status">Running… {status.done}/{status.total}</span>
          </>
        ) : (
          <Button variant="primary" onClick={() => run(baseline, variant, seedsFrom(firstSeed, seedCount))}>Run experiment</Button>
        )}
        {status.state === 'cancelled' && <span className={styles.muted} role="status">Cancelled.</span>}
      </div>
      {status.state === 'error' && <Callout variant="error" title="Invalid configuration">{status.message}</Callout>}
      {status.state === 'done' && <ResultsView report={status.report} labels={labels} />}
    </>
  );
}

function NumberCell({ value, onChange, min, step, label }: { value: number; onChange: (v: number) => void; min: number; step: number; label: string }) {
  return (
    <input
      type="number" min={min} step={step} value={value} aria-label={label} className={styles.cellInput}
      onChange={e => { const v = Number(e.target.value); if (Number.isFinite(v) && v >= min) onChange(v); }}
    />
  );
}

// ─── Theory of Constraints ───────────────────────────────────────────────────

function TocLab() {
  const [variant, setVariant] = useState<PipelineParams>(TOC_DEFAULT);
  const baseline = useMemo(() => pipelineConfig('toc-lab', TOC_DEFAULT, []), []);
  const variantConfig = useMemo(() => pipelineConfig('toc-lab', variant, []), [variant]);
  const setStage = (id: string, patch: Partial<PipelineParams['stages'][number]>) =>
    setVariant(v => ({ ...v, stages: v.stages.map(s => (s.id === id ? { ...s, ...patch } : s)) }));

  return (
    <div className={styles.lab}>
      <p className={styles.lead}>
        Five stages, about 3 changes requested per day. Edit the <strong>variant</strong> — add a person (capacity) or
        speed up a stage — and compare with the baseline. Where does extra capacity actually raise throughput?
      </p>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <caption>Pipeline (baseline → variant)</caption>
          <thead><tr><th scope="col">Stage</th><th scope="col">Capacity</th><th scope="col">Mean hours / change</th><th scope="col">Rework probability</th></tr></thead>
          <tbody>
            {variant.stages.map(s => {
              const b = TOC_DEFAULT.stages.find(x => x.id === s.id)!;
              return (
                <tr key={s.id}>
                  <th scope="row">{s.label}</th>
                  <td>{b.capacity} → <NumberCell label={`${s.label} capacity`} value={s.capacity} min={1} step={1} onChange={v => setStage(s.id, { capacity: Math.round(v) })} /></td>
                  <td>{b.meanHours} → <NumberCell label={`${s.label} hours`} value={s.meanHours} min={0.1} step={0.5} onChange={v => setStage(s.id, { meanHours: v })} /></td>
                  <td>{b.reworkProbability} → <NumberCell label={`${s.label} rework`} value={s.reworkProbability} min={0} step={0.05} onChange={v => setStage(s.id, { reworkProbability: Math.min(0.9, v) })} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className={styles.inline}>
        <label className={styles.field}>
          <span>Arrivals per day: {TOC_DEFAULT.arrivalsPerDay} →</span>
          <NumberCell label="Arrivals per day" value={variant.arrivalsPerDay} min={0.1} step={0.5} onChange={v => setVariant(p => ({ ...p, arrivalsPerDay: v }))} />
        </label>
        <Button size="sm" variant="ghost" onClick={() => setVariant(TOC_DEFAULT)}>Reset variant</Button>
      </div>
      <Experiment baseline={baseline} variant={variantConfig} labels={{ baseline: 'Baseline', variant: 'Variant' }} />
      <p className={styles.muted}>Background: <Link to="/encyclopedia/toc-bottleneck">Theory of Constraints</Link> · <Link to="/encyclopedia/littles-law">Little's Law</Link></p>
    </div>
  );
}

// ─── AI bottleneck migration ─────────────────────────────────────────────────

function Slider({ label, value, min, max, step, format, onChange }: {
  label: string; value: number; min: number; max: number; step: number; format: (v: number) => string; onChange: (v: number) => void;
}) {
  return (
    <label className={styles.slider}>
      <span>{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} />
      <output>{format(value)}</output>
    </label>
  );
}

const signedPct = (v: number) => `${v > 0 ? '+' : ''}${Math.round(v * 100)}%`;

function AiLab() {
  const [p, setP] = useState<AiParams>({ ...AI_DEFAULT, codingSpeedup: 0.5 });
  const baseline = useMemo(() => aiConfig('ai-lab', AI_DEFAULT), []);
  const variant = useMemo(() => aiConfig('ai-lab', p), [p]);
  return (
    <div className={styles.lab}>
      <p className={styles.lead}>
        An AI coding assistant shortens coding. Review, testing and release capacity stay the same. Does throughput rise
        in proportion — and where does the queue go?
      </p>
      <div className={styles.sliders}>
        <Slider label="Coding time removed by AI" value={p.codingSpeedup} min={0} max={0.8} step={0.05} format={v => `${Math.round(v * 100)}%`} onChange={v => setP(x => ({ ...x, codingSpeedup: v }))} />
        <Slider label="Change in review time per change" value={p.reviewTimeChange} min={-0.3} max={1} step={0.05} format={signedPct} onChange={v => setP(x => ({ ...x, reviewTimeChange: v }))} />
        <Slider label="Test rework probability" value={p.testReworkProbability} min={0} max={0.4} step={0.05} format={v => `${Math.round(v * 100)}%`} onChange={v => setP(x => ({ ...x, testReworkProbability: v }))} />
      </div>
      <Experiment baseline={baseline} variant={variant} labels={{ baseline: 'Without AI', variant: 'With AI' }} />
      <p className={styles.muted}>
        Diagram-level reasoning only: this model cannot tell you real productivity effects of AI tools, only how a
        faster step interacts with unchanged downstream capacity.
      </p>
    </div>
  );
}

// ─── Org redesign from the canonical model ───────────────────────────────────

const ATTEMPT_ID = 'attempt-tt-checkout-redesign';

function OrgLab() {
  const [stream, setStream] = useState('vs-saved-address');
  const [params, setParams] = useState<ValueStreamSimParams>(VALUE_STREAM_DEFAULT);
  const [attempt, setAttempt] = useState<OrganizationDocument | null>(null);
  const [useAttempt, setUseAttempt] = useState(false);

  useEffect(() => { void loadDocument(ATTEMPT_ID).then(d => setAttempt(d ?? null)).catch(() => setAttempt(null)); }, []);

  const redesign = useAttempt && attempt ? attempt : ecommerceTarget;
  const redesignHasStream = redesign.valueStreams.some(v => v.id === stream);
  const pathA = useMemo(() => valueStreamPath(ecommerceInitial, stream, params), [stream, params]);
  const pathB = useMemo(() => (redesignHasStream ? valueStreamPath(redesign, stream, params) : null), [redesign, stream, params, redesignHasStream]);
  const baseline = useMemo(() => valueStreamConfig(ecommerceInitial, stream, params), [stream, params]);
  const variant = useMemo(() => (redesignHasStream ? valueStreamConfig(redesign, stream, params) : null), [redesign, stream, params, redesignHasStream]);
  const set = (k: keyof ValueStreamSimParams) => (v: number) => setParams(p => ({ ...p, [k]: v }));

  return (
    <div className={styles.lab}>
      <p className={styles.lead}>
        Simulate one customer journey through the e-commerce organization: the component-team design versus a
        redesign. Both get the same demand, the same seeds and the same total work per change — only the teams on the
        path and the hand-offs between them differ.
      </p>
      <div className={styles.inline}>
        <label className={styles.field}>
          <span>Journey</span>
          <select value={stream} onChange={e => setStream(e.target.value)}>
            {ecommerceInitial.valueStreams.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
          </select>
        </label>
        <label className={styles.field}>
          <span>Redesign</span>
          <select value={useAttempt ? 'attempt' : 'reference'} onChange={e => setUseAttempt(e.target.value === 'attempt')}>
            <option value="reference">Reference redesign</option>
            <option value="attempt" disabled={!attempt}>My checkout-challenge attempt{attempt ? '' : ' (not started)'}</option>
          </select>
        </label>
      </div>
      <div className={styles.sliders}>
        <Slider label="Waiting per hand-off" value={params.handoffDelayHours} min={0} max={24} step={1} format={v => `${v} h`} onChange={set('handoffDelayHours')} />
        <Slider label="Changes per day" value={params.arrivalsPerDay} min={0.1} max={1} step={0.05} format={v => v.toFixed(2)} onChange={set('arrivalsPerDay')} />
        <Slider label="Parallel changes per team" value={params.teamCapacity} min={1} max={4} step={1} format={v => String(v)} onChange={set('teamCapacity')} />
        <Slider label="Build work per service" value={params.workPerServiceHours} min={1} max={16} step={1} format={v => `${v} h`} onChange={set('workPerServiceHours')} />
        <Slider label="Design, test, review & release work" value={params.gateWorkHours} min={0} max={40} step={2} format={v => `${v} h`} onChange={set('gateWorkHours')} />
      </div>
      <div className={styles.paths}>
        {[{ title: 'Component teams', path: pathA }, { title: useAttempt ? 'My attempt' : 'Reference redesign', path: pathB }].map(({ title, path }) => (
          <div key={title} className={styles.tableWrap}>
            <table className={styles.table}>
              <caption>{title}: {path ? `${path.teams.length} team(s), ${path.totalWorkHours.toFixed(1)} h of work per change` : 'journey not modelled'}</caption>
              <thead><tr><th scope="col">Team</th><th scope="col">Role</th><th scope="col">Hours / change</th></tr></thead>
              <tbody>
                {path?.teams.map(t => (
                  <tr key={t.id}><th scope="row">{t.name}</th><td>{t.role === 'owner' ? `owns ${t.serviceCount} service(s)` : 'waited for'}</td><td>{t.hours.toFixed(1)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
      {variant
        ? <Experiment baseline={baseline} variant={variant} labels={{ baseline: 'Component teams', variant: useAttempt ? 'My attempt' : 'Redesign' }} />
        : <Callout variant="warning" title="Journey missing">The selected redesign does not define this journey.</Callout>}
      <p className={styles.muted}>
        Try setting waiting per hand-off to 0: does the redesign still win? A structural change only helps through the
        mechanisms the model actually contains.
      </p>
    </div>
  );
}

// ─── Cognitive load sensitivity ──────────────────────────────────────────────

const LOAD_TOKENS = ['--chart-1', '--chart-2', '--chart-grid', '--chart-axis', '--text-muted', '--chart-surface', '--border'] as const;

function LoadLab() {
  const t = useCssTokens(LOAD_TOKENS);
  const [domainWeight, setDomainWeight] = useState(DEFAULT_LOAD_WEIGHTS.domains);
  const [showTable, setShowTable] = useState(false);
  const data = useMemo(() => {
    const weights = { ...DEFAULT_LOAD_WEIGHTS, domains: domainWeight };
    const a = assessCognitiveLoad(ecommerceInitial, weights);
    const b = assessCognitiveLoad(ecommerceTarget, weights);
    return Array.from({ length: 29 }, (_, i) => i + 2).map(threshold => ({
      threshold,
      initial: a.filter(x => x.score > threshold).length,
      redesign: b.filter(x => x.score > threshold).length,
    }));
  }, [domainWeight]);
  const axis = { stroke: t['--chart-axis'], tick: { fill: t['--text-muted'], fontSize: 12 } };

  return (
    <div className={styles.lab}>
      <p className={styles.lead}>
        The cognitive-load proxy depends on two choices you make: the weights and the threshold. How many teams count as
        "overloaded" as the threshold moves? If the answer swings a lot, the conclusion is about your assumptions, not
        the teams.
      </p>
      <div className={styles.sliders}>
        <Slider label="Weight of distinct domains" value={domainWeight} min={0} max={3} step={0.5} format={v => `×${v}`} onChange={setDomainWeight} />
      </div>
      <div className={styles.chart}>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 16 }}>
            <CartesianGrid vertical={false} stroke={t['--chart-grid']} />
            <XAxis dataKey="threshold" {...axis} label={{ value: 'Threshold', position: 'insideBottom', offset: -8, fill: t['--text-muted'], fontSize: 12 }} />
            <YAxis allowDecimals={false} {...axis} width={36} />
            <Tooltip contentStyle={{ background: t['--chart-surface'], border: `1px solid ${t['--border']}`, borderRadius: 6, fontSize: 12 }} labelFormatter={v => `Threshold ${v}`} />
            <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 12 }} />
            <Line type="stepAfter" dataKey="initial" name="Component teams" stroke={t['--chart-1']} strokeWidth={2} dot={false} isAnimationActive={false} />
            <Line type="stepAfter" dataKey="redesign" name="Reference redesign" stroke={t['--chart-2']} strokeWidth={2} dot={false} strokeDasharray="6 3" isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <Button size="sm" variant="ghost" onClick={() => setShowTable(v => !v)} aria-expanded={showTable}>{showTable ? 'Hide' : 'Show'} data table</Button>
      {showTable && (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <caption>Teams above threshold</caption>
            <thead><tr><th scope="col">Threshold</th><th scope="col">Component teams</th><th scope="col">Reference redesign</th></tr></thead>
            <tbody>{data.map(d => <tr key={d.threshold}><th scope="row">{d.threshold}</th><td>{d.initial}</td><td>{d.redesign}</td></tr>)}</tbody>
          </table>
        </div>
      )}
      <p className={styles.muted}>
        Teaching proxy, not a measurement — see the Analysis tab in <Link to="/studio?sample=ecommerce-initial&view=team-topologies">Org Studio</Link> for the factors behind each score.
      </p>
    </div>
  );
}

export default function SimulationPage() {
  const [params, setParams] = useSearchParams();
  const lab = LABS.some(l => l.id === params.get('lab')) ? params.get('lab')! : 'toc';
  return (
    <div className={styles.page}>
      <h1 style={{ marginBottom: 8 }}>Simulation Lab</h1>
      <p className={styles.lead}>
        Small, transparent, seeded models for comparing designs under stated assumptions. The same seed always gives the
        same result; every run shows exactly which parameters differ.
      </p>
      <TabList tabs={LABS} activeTab={lab} onTabChange={id => setParams({ lab: id }, { replace: true })} aria-label="Simulation labs" />
      <div style={{ marginTop: 20 }}>
        {lab === 'toc' && <TocLab />}
        {lab === 'ai' && <AiLab />}
        {lab === 'org' && <OrgLab />}
        {lab === 'load' && <LoadLab />}
      </div>
    </div>
  );
}
