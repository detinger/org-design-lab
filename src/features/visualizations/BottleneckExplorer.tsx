import React, { useState } from 'react';
import { DataTable, fmt } from '@/ui/figure/charts';

/**
 * A deliberately simple, deterministic flow model: four stages in series, steady state.
 * Throughput is limited by arrivals or by the slowest stage; work piles up in front of every
 * stage that receives more than it can process. No randomness, so every change is exact.
 */

interface Stage {
  id: 'analysis' | 'development' | 'testing' | 'release';
  label: string;
}

const STAGES: Stage[] = [
  { id: 'analysis', label: 'Analysis' },
  { id: 'development', label: 'Development' },
  { id: 'testing', label: 'Testing' },
  { id: 'release', label: 'Release' },
];

type Capacities = Record<Stage['id'], number>;

const DEFAULT_CAPACITY: Capacities = { analysis: 6, development: 5, testing: 3, release: 8 };
const DEFAULT_ARRIVALS = 4;

export interface StageResult {
  id: Stage['id'];
  label: string;
  capacity: number;
  inflow: number;
  outflow: number;
  utilisation: number;
  queueGrowth: number;
}

/** Steady-state flow through stages in series. Exported for tests. */
export function computeFlow(arrivals: number, capacity: Capacities): { stages: StageResult[]; throughput: number; bindingId: Stage['id'] | 'demand' } {
  let inflow = arrivals;
  const stages = STAGES.map(stage => {
    const cap = capacity[stage.id];
    const outflow = Math.min(inflow, cap);
    const result: StageResult = {
      id: stage.id,
      label: stage.label,
      capacity: cap,
      inflow,
      outflow,
      utilisation: cap > 0 ? outflow / cap : 1,
      queueGrowth: Math.max(0, inflow - cap),
    };
    inflow = outflow;
    return result;
  });
  const throughput = inflow;
  // The constraint is the stage with the least capacity (first one on a tie) — not merely the first
  // stage that queues: an upstream queue can form in front of a stage that is not the bottleneck.
  const slowest = stages.reduce((min, st) => (st.capacity < min.capacity ? st : min), stages[0]!);
  return { stages, throughput, bindingId: slowest.capacity < arrivals ? slowest.id : 'demand' };
}

export function BottleneckExplorer() {
  const [capacity, setCapacity] = useState<Capacities>(DEFAULT_CAPACITY);
  const [arrivals, setArrivals] = useState(DEFAULT_ARRIVALS);
  const [aiDev, setAiDev] = useState(false);

  const effective: Capacities = { ...capacity, development: capacity.development * (aiDev ? 2 : 1) };
  const { stages, throughput, bindingId } = computeFlow(arrivals, effective);
  const binding = stages.find(s => s.id === bindingId);
  const firstNonBinding = stages.find(s => s.id !== bindingId && s.utilisation < 1);

  const summary = binding
    ? `Throughput is ${fmt(throughput)} items/day. ${binding.label} is the constraint: it can finish only ${fmt(binding.capacity)}/day, less than the ${fmt(arrivals)}/day arriving, so work piles up${binding.queueGrowth > 0 ? ` in front of it at ${fmt(binding.queueGrowth)} items a day` : ' upstream'}.`
      + (firstNonBinding ? ` Adding capacity at ${firstNonBinding.label} changes nothing while ${binding.label} is the constraint.` : '')
    : `Throughput is ${fmt(throughput)} items/day — every stage keeps up with demand. The system is limited by how much work arrives, not by any team.`;

  const reset = () => { setCapacity(DEFAULT_CAPACITY); setArrivals(DEFAULT_ARRIVALS); setAiDev(false); };

  return (
    <div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 16, marginBottom: 16 }}>
        <Slider id="bn-arrivals" label="Work arriving" value={arrivals} onChange={setArrivals} />
        {STAGES.map(stage => (
          <Slider
            key={stage.id}
            id={`bn-${stage.id}`}
            label={`${stage.label} capacity`}
            value={capacity[stage.id]}
            onChange={v => setCapacity(c => ({ ...c, [stage.id]: v }))}
            note={stage.id === 'development' && aiDev ? `×2 with AI = ${fmt(effective.development)}` : undefined}
          />
        ))}
      </div>

      <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', marginBottom: 16 }}>
        <label style={{ display: 'inline-flex', gap: 8, alignItems: 'center', fontSize: 14, fontWeight: 600 }}>
          <input type="checkbox" checked={aiDev} onChange={e => setAiDev(e.target.checked)} />
          AI doubles development speed
        </label>
        <button type="button" onClick={reset} style={{ border: 0, background: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: 13, padding: 0, fontFamily: 'var(--font-sans)' }}>
          Reset
        </button>
      </div>

      <div aria-hidden="true" style={{ display: 'grid', gap: 8, marginBottom: 16 }}>
        {stages.map(s => {
          const isBinding = s.id === bindingId;
          const pct = Math.round(s.utilisation * 100);
          return (
            <div key={s.id} style={{ display: 'grid', gridTemplateColumns: '110px 1fr 120px', gap: 10, alignItems: 'center', fontSize: 13 }}>
              <span style={{ fontWeight: isBinding ? 700 : 500 }}>{s.label}</span>
              <span style={{ height: 14, borderRadius: 3, background: 'var(--bg-subtle)', border: '1px solid var(--border)', overflow: 'hidden' }}>
                <span style={{ display: 'block', height: '100%', width: `${pct}%`, background: isBinding ? 'var(--warning)' : 'var(--primary)' }} />
              </span>
              <span style={{ color: isBinding ? 'var(--text)' : 'var(--text-muted)' }}>
                {pct}% busy{s.queueGrowth > 0 ? ` · +${fmt(s.queueGrowth)}/day` : ''}
              </span>
            </div>
          );
        })}
      </div>

      <p role="status" aria-live="polite" style={{ padding: '12px 14px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-subtle)', border: '1px solid var(--border)', fontSize: 14, lineHeight: 1.6, margin: '0 0 16px' }}>
        {summary}
      </p>

      <DataTable
        caption="Flow per stage (items per day)"
        columns={['Stage', 'Capacity', 'Arrives', 'Finishes', 'Busy', 'Queue growth']}
        rows={stages.map(s => [
          `${s.label}${s.id === bindingId ? ' (constraint)' : ''}`,
          s.capacity, s.inflow, s.outflow, `${Math.round(s.utilisation * 100)}%`, s.queueGrowth > 0 ? `+${fmt(s.queueGrowth)}` : '0',
        ])}
      />

      <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6, marginTop: 14 }}>
        Try: raise Development capacity and watch throughput stay flat; then raise Testing. Turn on the AI toggle: development gets twice as fast, yet nothing reaches customers sooner while Testing is the constraint. Then lower Development below Testing and toggle again — now AI helps, until the constraint moves to Testing. Real flow also has variability, which makes queues form well before a stage reaches 100% (see Little&apos;s Law and queueing theory).
      </p>
    </div>
  );
}

function Slider({ id, label, value, onChange, note }: { id: string; label: string; value: number; onChange: (v: number) => void; note?: string }) {
  return (
    <div>
      <label htmlFor={id} style={{ display: 'block', fontWeight: 600, fontSize: 13, marginBottom: 6 }}>
        {label}: <strong>{value}</strong>/day{note && <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}> ({note})</span>}
      </label>
      <input id={id} type="range" min={1} max={12} step={1} value={value} onChange={e => onChange(Number(e.target.value))} style={{ width: '100%' }} />
    </div>
  );
}
