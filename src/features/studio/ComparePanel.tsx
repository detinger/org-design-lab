import React, { useMemo } from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { Scenario, StudioDoc } from '@/domain/studio/model';
import { compareMetrics, diffScenarios, type Change } from '@/domain/studio/diff';
import { findings } from '@/domain/studio/insights';
import { ChartFrame, DataTable, GroupedBars, Legend } from '@/ui/figure/charts';
import '@/ui/figure/figure.css';

const AREA_LABEL: Record<Change['area'], string> = { structure: 'Structure', accountability: 'Accountabilities', dependency: 'Dependencies' };

export function changePlanMarkdown(doc: StudioDoc, a: Scenario, b: Scenario): string {
  const changes = diffScenarios(a, b);
  const rows = compareMetrics(a, b);
  const fa = new Map(findings(a).map(f => [f.id, f])), fb = new Map(findings(b).map(f => [f.id, f]));
  return [
    `# Change plan: ${doc.name}`, '', `From **${a.name}** to **${b.name}**.`, '',
    '## Structural measures', '', `| Measure | ${a.name} | ${b.name} |`, '|---|---:|---:|',
    ...rows.map(r => `| ${r.label} | ${r.a} | ${r.b} |`), '',
    ...(['structure', 'accountability', 'dependency'] as const).flatMap(area => {
      const list = changes.filter(c => c.area === area);
      return list.length ? [`## ${AREA_LABEL[area]}`, '', ...list.map(c => `- ${c.text}`), ''] : [];
    }),
    '## Findings', '',
    ...[...fa.values()].filter(f => !fb.has(f.id)).map(f => `- Resolved: ${f.title}`),
    ...[...fb.values()].filter(f => !fa.has(f.id)).map(f => `- New: ${f.title}`),
    '', 'Structural measures describe the model, not how people will work. Test the change on one journey before rolling it out.',
  ].join('\n');
}

/** Two scenarios side by side: measures as a chart and table, findings resolved and introduced, and the change list. */
export function ComparePanel({ doc, aId, bId, onPick }: { doc: StudioDoc; aId: string; bId: string; onPick: (side: 'a' | 'b', id: string) => void }) {
  const a = doc.scenarios.find(s => s.id === aId) ?? doc.scenarios[0]!;
  const b = doc.scenarios.find(s => s.id === bId) ?? doc.scenarios[1] ?? a;
  const rows = useMemo(() => compareMetrics(a, b), [a, b]);
  const changes = useMemo(() => diffScenarios(a, b), [a, b]);
  const fa = useMemo(() => findings(a), [a]);
  const fb = useMemo(() => findings(b), [b]);
  const resolved = fa.filter(f => !fb.some(x => x.id === f.id));
  const introduced = fb.filter(f => !fa.some(x => x.id === f.id));

  const download = () => {
    const blob = new Blob([changePlanMarkdown(doc, a, b)], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = `${doc.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-change-plan.md`; link.click();
    URL.revokeObjectURL(url);
  };

  const picker = (side: 'a' | 'b', value: string) => (
    <label className="st-field st-compare-pick">
      <span>{side === 'a' ? 'From' : 'To'}</span>
      <select value={value} onChange={e => onPick(side, e.target.value)}>
        {doc.scenarios.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
    </label>
  );

  return (
    <div className="st-compare">
      <div className="st-row" style={{ alignItems: 'flex-end' }}>
        {picker('a', a.id)}
        {picker('b', b.id)}
        <Button size="sm" onClick={download} style={{ marginLeft: 'auto' }}><Download size={13} aria-hidden="true" />Change plan (.md)</Button>
      </div>
      {a.id === b.id && <p className="st-hint">Pick two different scenarios to compare.</p>}

      <div className="st-compare-grid">
        <section className="figure-card" style={{ padding: 16 }}>
          <ChartFrame
            title="Structural measures"
            question="Counts from the model. Lower is not automatically better: fewer layers can mean wider spans."
            legend={<Legend items={[{ label: a.name, color: 'baseline' }, { label: b.name, color: 'alternative' }]} />}
            table={<DataTable columns={['Measure', a.name, b.name]} rows={rows.map(r => [r.label, r.a, r.b])} />}
          >
            <GroupedBars
              ariaLabel={`Structural measures, ${a.name} versus ${b.name}: ${rows.map(r => `${r.label} ${r.a} versus ${r.b}`).join('; ')}.`}
              series={[{ label: a.name, color: 'baseline' }, { label: b.name, color: 'alternative' }]}
              rows={rows.filter(r => r.key !== 'headcount').map(r => ({ label: r.label, values: [r.a, r.b] }))}
            />
          </ChartFrame>
        </section>

        <section className="st-compare-findings">
          <h3 className="st-h3">Findings</h3>
          <h4 className="st-h4">Resolved in {b.name} ({resolved.length})</h4>
          {resolved.length ? <ul className="st-list is-good">{resolved.map(f => <li key={f.id}>{f.title}</li>)}</ul> : <p className="st-hint">None.</p>}
          <h4 className="st-h4">New in {b.name} ({introduced.length})</h4>
          {introduced.length ? <ul className="st-list is-warn">{introduced.map(f => <li key={f.id}>{f.title}</li>)}</ul> : <p className="st-hint">None.</p>}
        </section>
      </div>

      <section>
        <h3 className="st-h3">Change plan ({changes.length})</h3>
        {changes.length === 0 && <p className="st-hint">The two scenarios are identical. Edit the proposal on the Org chart or Accountabilities tab.</p>}
        {(['structure', 'accountability', 'dependency'] as const).map(area => {
          const list = changes.filter(c => c.area === area);
          return list.length ? (
            <div key={area} className="st-change-group">
              <h4 className="st-h4">{AREA_LABEL[area]}</h4>
              <ul className="st-changes">{list.map(c => <li key={c.id} className={`kind-${c.kind}`}><span className="st-change-kind">{c.kind}</span>{c.text}</li>)}</ul>
            </div>
          ) : null;
        })}
      </section>
    </div>
  );
}
