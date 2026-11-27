import React, { useEffect, useState } from 'react';
import { Link2, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  DEPENDENCY_LABEL, TEAM_TYPE_LABEL, UNIT_KIND_LABEL, descendantIds, totalHeadcount,
  type Dependency, type Scenario, type TeamType, type Unit, type UnitKind,
} from '@/domain/studio/model';
import { metrics } from '@/domain/studio/insights';
import type { Selection } from './OrgChart';

/** Edits that the inspector can ask for. The editor turns them into undoable store edits. */
export interface InspectorActions {
  updateUnit: (id: string, patch: Partial<Omit<Unit, 'id' | 'parentId'>>) => void;
  moveUnit: (id: string, parentId: string) => void;
  addChild: (parentId: string, kind: UnitKind) => void;
  removeUnit: (id: string) => void;
  addDependency: (from: string, to: string, kind: Dependency['kind']) => void;
  updateDependency: (id: string, patch: Partial<Omit<Dependency, 'id' | 'from' | 'to'>>) => void;
  removeDependency: (id: string) => void;
  select: (s: Selection) => void;
}

/** Text input that commits on blur or Enter, so typing a name is one undo step, not one per keystroke. */
function CommitInput({ value, onCommit, label, type = 'text', min }: { value: string; onCommit: (v: string) => void; label: string; type?: string; min?: number }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  return (
    <label className="st-field">
      <span>{label}</span>
      <input
        type={type} min={min} value={draft}
        onChange={e => setDraft(e.target.value)}
        onBlur={() => { if (draft !== value) onCommit(draft); }}
        onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
      />
    </label>
  );
}

export function Inspector({ scenario, selection, actions }: { scenario: Scenario; selection: Selection; actions: InspectorActions }) {
  const unit = selection?.type === 'unit' ? scenario.units.find(u => u.id === selection.id) : undefined;
  const dep = selection?.type === 'dependency' ? scenario.dependencies.find(d => d.id === selection.id) : undefined;
  if (unit) return <UnitInspector scenario={scenario} unit={unit} actions={actions} />;
  if (dep) return <DependencyInspector scenario={scenario} dep={dep} actions={actions} />;
  return <ScenarioSummary scenario={scenario} />;
}

function ScenarioSummary({ scenario }: { scenario: Scenario }) {
  const m = metrics(scenario);
  return (
    <div className="st-panel-body">
      <h3 className="st-h3">{scenario.name}</h3>
      <dl className="st-stats">
        <div><dt>People</dt><dd>{m.headcount}</dd></div>
        <div><dt>Teams</dt><dd>{m.teams}</dd></div>
        <div><dt>Layers</dt><dd>{m.layers}</dd></div>
        <div><dt>Avg span</dt><dd>{m.averageSpan}</dd></div>
        <div><dt>Waits</dt><dd>{m.waits}</dd></div>
        <div><dt>Gaps</dt><dd>{m.accountabilityGaps}</dd></div>
      </dl>
      <p className="st-hint">Select a unit to edit it. Drag a unit onto another to change who it reports to; drag from the dot on its right edge to another unit to record that it waits for it.</p>
    </div>
  );
}

function UnitInspector({ scenario, unit, actions }: { scenario: Scenario; unit: Unit; actions: InspectorActions }) {
  const blocked = new Set([unit.id, ...descendantIds(scenario, unit.id)]);
  const parentOptions = scenario.units.filter(u => !blocked.has(u.id));
  const outgoing = scenario.dependencies.filter(d => d.from === unit.id);
  const incoming = scenario.dependencies.filter(d => d.to === unit.id);
  const owned = scenario.accountabilities.filter(a => a.ownerIds.includes(unit.id));
  const name = (id: string) => scenario.units.find(u => u.id === id)?.name ?? id;
  const [target, setTarget] = useState('');
  const [kind, setKind] = useState<Dependency['kind']>('waits-for');

  return (
    <div className="st-panel-body">
      <div className="st-panel-title">
        <h3 className="st-h3">{unit.name}</h3>
        <span className="st-kind">{UNIT_KIND_LABEL[unit.kind]} · {totalHeadcount(scenario, unit.id)} people in total</span>
      </div>

      <CommitInput label="Name" value={unit.name} onCommit={v => v.trim() && actions.updateUnit(unit.id, { name: v.trim() })} />
      <div className="st-row">
        <label className="st-field">
          <span>Kind</span>
          <select value={unit.kind} onChange={e => actions.updateUnit(unit.id, { kind: e.target.value as UnitKind, ...(e.target.value !== 'team' ? { teamType: undefined } : {}) })}>
            {(['group', 'team', 'role'] as const).map(k => <option key={k} value={k}>{UNIT_KIND_LABEL[k]}</option>)}
          </select>
        </label>
        <CommitInput label="People in this unit" type="number" min={0} value={String(unit.headcount)} onCommit={v => actions.updateUnit(unit.id, { headcount: Math.max(0, Math.round(Number(v) || 0)) })} />
      </div>
      {unit.kind === 'team' && (
        <label className="st-field">
          <span>Team type (optional)</span>
          <select value={unit.teamType ?? ''} onChange={e => actions.updateUnit(unit.id, { teamType: (e.target.value || undefined) as TeamType | undefined })}>
            <option value="">Not set</option>
            {(Object.keys(TEAM_TYPE_LABEL) as TeamType[]).map(t => <option key={t} value={t}>{TEAM_TYPE_LABEL[t]}</option>)}
          </select>
        </label>
      )}
      <CommitInput label="Purpose" value={unit.purpose ?? ''} onCommit={v => actions.updateUnit(unit.id, { purpose: v.trim() || undefined })} />
      {unit.parentId !== null && (
        <label className="st-field">
          <span>Reports to</span>
          <select value={unit.parentId} onChange={e => actions.moveUnit(unit.id, e.target.value)}>
            {parentOptions.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </label>
      )}

      <div className="st-actions">
          <span className="st-label">Add under {unit.name}</span>
          <div className="st-btnrow">
            <Button size="sm" onClick={() => actions.addChild(unit.id, 'group')}><Plus size={13} aria-hidden="true" />Group</Button>
            <Button size="sm" onClick={() => actions.addChild(unit.id, 'team')}><Plus size={13} aria-hidden="true" />Team</Button>
            <Button size="sm" onClick={() => actions.addChild(unit.id, 'role')}><Plus size={13} aria-hidden="true" />Role</Button>
          </div>
      </div>

      <section className="st-section">
        <h4 className="st-h4">Dependencies</h4>
        {outgoing.length + incoming.length === 0 && <p className="st-hint">None recorded.</p>}
        <ul className="st-deps">
          {outgoing.map(d => (
            <li key={d.id}><button type="button" className="st-link" onClick={() => actions.select({ type: 'dependency', id: d.id })}>{DEPENDENCY_LABEL[d.kind]} <b>{name(d.to)}</b></button></li>
          ))}
          {incoming.map(d => (
            <li key={d.id}><button type="button" className="st-link" onClick={() => actions.select({ type: 'dependency', id: d.id })}><b>{name(d.from)}</b> {DEPENDENCY_LABEL[d.kind].toLowerCase()} this unit</button></li>
          ))}
        </ul>
        <div className="st-row st-add-dep">
          <label className="st-field">
            <span>This unit…</span>
            <select value={kind} onChange={e => setKind(e.target.value as Dependency['kind'])}>
              {(Object.keys(DEPENDENCY_LABEL) as Dependency['kind'][]).map(k => <option key={k} value={k}>{DEPENDENCY_LABEL[k].toLowerCase()}</option>)}
            </select>
          </label>
          <label className="st-field">
            <span>…which unit</span>
            <select value={target} onChange={e => setTarget(e.target.value)}>
              <option value="">Choose</option>
              {scenario.units.filter(u => u.id !== unit.id).map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </label>
          <Button size="sm" disabled={!target} onClick={() => { actions.addDependency(unit.id, target, kind); setTarget(''); }}><Link2 size={13} aria-hidden="true" />Add</Button>
        </div>
      </section>

      <section className="st-section">
        <h4 className="st-h4">Accountable for</h4>
        {owned.length === 0 ? <p className="st-hint">Nothing yet — assign accountabilities in the Accountabilities view.</p>
          : <ul className="st-deps">{owned.map(a => <li key={a.id}>{a.name}{a.ownerIds.length > 1 && <span className="st-badge is-warn"> shared</span>}</li>)}</ul>}
      </section>

      {unit.parentId !== null && (
        <div className="st-danger">
          <Button size="sm" variant="danger" onClick={() => actions.removeUnit(unit.id)}><Trash2 size={13} aria-hidden="true" />Remove {UNIT_KIND_LABEL[unit.kind].toLowerCase()}</Button>
          <span className="st-hint">Its units move up to {name(unit.parentId)}. Undo is available.</span>
        </div>
      )}
    </div>
  );
}

function DependencyInspector({ scenario, dep, actions }: { scenario: Scenario; dep: Dependency; actions: InspectorActions }) {
  const name = (id: string) => scenario.units.find(u => u.id === id)?.name ?? id;
  return (
    <div className="st-panel-body">
      <div className="st-panel-title">
        <h3 className="st-h3">{name(dep.from)} → {name(dep.to)}</h3>
        <span className="st-kind">Dependency</span>
      </div>
      <label className="st-field">
        <span>Kind</span>
        <select value={dep.kind} onChange={e => actions.updateDependency(dep.id, { kind: e.target.value as Dependency['kind'] })}>
          {(Object.keys(DEPENDENCY_LABEL) as Dependency['kind'][]).map(k => <option key={k} value={k}>{DEPENDENCY_LABEL[k]}</option>)}
        </select>
      </label>
      <p className="st-hint">
        {dep.kind === 'waits-for' && `${name(dep.from)} cannot finish its work until ${name(dep.to)} acts — a hand-off, a ticket or an approval. Each one is a queue.`}
        {dep.kind === 'service' && `${name(dep.from)} uses something ${name(dep.to)} offers, without asking or waiting (X-as-a-Service).`}
        {dep.kind === 'collaboration' && `The two units work closely together. Collaboration is expensive; say when it should end.`}
      </p>
      <CommitInput label="What for (optional)" value={dep.label ?? ''} onCommit={v => actions.updateDependency(dep.id, { label: v.trim() || undefined })} />
      {dep.kind === 'collaboration' && (
        <CommitInput label="Until" type="date" value={dep.until ?? ''} onCommit={v => actions.updateDependency(dep.id, { until: v || undefined })} />
      )}
      <div className="st-btnrow" style={{ marginTop: 8 }}>
        <Button size="sm" onClick={() => actions.select({ type: 'unit', id: dep.from })}>Select {name(dep.from)}</Button>
        <Button size="sm" variant="danger" onClick={() => { actions.removeDependency(dep.id); actions.select(null); }}><Trash2 size={13} aria-hidden="true" />Remove</Button>
      </div>
    </div>
  );
}
