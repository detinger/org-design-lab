import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ReactFlowProvider } from '@xyflow/react';
import { ArrowLeft, Copy, Download, Eye, EyeOff, ListTree, Network, PanelRightClose, PanelRightOpen, Redo2, Trash2, Undo2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import type { StudioDoc } from '@/domain/studio/model';
import { findings as computeFindings, type Finding } from '@/domain/studio/insights';
import * as ops from '@/domain/studio/ops';
import { CASE_BY_ID } from '@/data/cases';
import { useStudio } from './store';
import { OrgChart, type Selection } from './OrgChart';
import { Inspector, type InspectorActions } from './Inspector';
import { InsightsPanel } from './InsightsPanel';
import { Outline } from './Outline';
import { AccountabilityMatrix } from './AccountabilityMatrix';
import { ComparePanel } from './ComparePanel';

type View = 'chart' | 'accountabilities' | 'compare';

function downloadJson(doc: StudioDoc) {
  const blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `${doc.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`; a.click();
  URL.revokeObjectURL(url);
}

export function StudioEditor({ doc }: { doc: StudioDoc }) {
  const navigate = useNavigate();
  const { edit, undo, redo, addScenario, renameScenario, removeScenario, rename, remove } = useStudio.getState();
  const history = useStudio(s => s.history[doc.id]);
  const [scenarioId, setScenarioId] = useState(doc.scenarios[1]?.id ?? doc.scenarios[0]!.id);
  const [view, setView] = useState<View>('chart');
  const [selection, setSelection] = useState<Selection>(null);
  const [panel, setPanel] = useState<'selected' | 'insights'>('selected');
  const [activeFinding, setActiveFinding] = useState<Finding | null>(null);
  const [showDependencies, setShowDependencies] = useState(true);
  const [outline, setOutline] = useState(false);
  const [sideOpen, setSideOpen] = useState(false);
  const [sideWidth, setSideWidth] = useState(340);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [compare, setCompare] = useState({ a: doc.scenarios[0]!.id, b: doc.scenarios[1]?.id ?? doc.scenarios[0]!.id });
  const [renaming, setRenaming] = useState<string | null>(null);

  const scenario = doc.scenarios.find(s => s.id === scenarioId) ?? doc.scenarios[0]!;
  const isCurrent = scenario.id === doc.scenarios[0]!.id;
  const list = useMemo(() => computeFindings(scenario), [scenario]);
  const flagged = useMemo(() => new Set(list.flatMap(f => f.unitIds)), [list]);
  const linkedCase = doc.caseId ? CASE_BY_ID.get(doc.caseId) : undefined;

  // A selection or highlighted finding that no longer exists (after undo, delete or switching scenario) is cleared.
  useEffect(() => {
    if (selection?.type === 'unit' && !scenario.units.some(u => u.id === selection.id)) setSelection(null);
    if (selection?.type === 'dependency' && !scenario.dependencies.some(d => d.id === selection.id)) setSelection(null);
    if (activeFinding && !list.some(f => f.id === activeFinding.id)) setActiveFinding(null);
  }, [scenario, selection, activeFinding, list]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(t);
  }, [notice]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('input, textarea, select')) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) redo(doc.id); else undo(doc.id); }
      if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(doc.id); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [doc.id, undo, redo]);

  const change = useCallback((fn: Parameters<typeof edit>[2]) => edit(doc.id, scenario.id, fn), [edit, doc.id, scenario.id]);

  // Drag the divider to resize the inspector (it sits on the right, so dragging left widens it).
  const startResize = useCallback((e: React.PointerEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startW = sideWidth;
    const onMove = (ev: PointerEvent) => setSideWidth(Math.min(560, Math.max(260, startW + (startX - ev.clientX))));
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, [sideWidth]);

  const actions: InspectorActions = useMemo(() => ({
    updateUnit: (id, patch) => change(s => ops.updateUnit(s, id, patch)),
    moveUnit: (id, parentId) => {
      const refusal = ops.moveRefusal(scenario, id, parentId);
      if (refusal && refusal !== 'Already reports there.') setNotice(refusal);
      change(s => ops.moveUnit(s, id, parentId));
    },
    addChild: (parentId, kind) => {
      let created = '';
      change(s => { const r = ops.addUnit(s, parentId, kind); created = r.id; return r.scenario; });
      if (created) setSelection({ type: 'unit', id: created });
    },
    removeUnit: id => { change(s => ops.removeUnit(s, id)); setSelection(null); },
    addDependency: (from, to, kind) => {
      let created: string | null = null;
      change(s => { const r = ops.addDependency(s, from, to, kind); created = r.id; return r.scenario; });
      if (!created) setNotice('That dependency already exists.');
    },
    updateDependency: (id, patch) => change(s => ops.updateDependency(s, id, patch)),
    removeDependency: id => change(s => ops.removeDependency(s, id)),
    select: s => { setSelection(s); setPanel('selected'); if (s) setSideOpen(true); },
  }), [change, scenario]);

  const duplicate = () => {
    const id = addScenario(doc.id, scenario.id, `${scenario.name} (copy)`);
    if (id) setScenarioId(id);
  };

  return (
    <div className="st-editor">
      <header className="st-header">
        <Link to="/studio" className="st-back" aria-label="All designs"><ArrowLeft size={16} aria-hidden="true" /></Link>
        <input
          className="st-docname"
          key={doc.name}
          defaultValue={doc.name}
          aria-label="Design name"
          onBlur={e => rename(doc.id, e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
        />
        {linkedCase && <Link to={`/cases/${linkedCase.id}`} className="st-caselink">Case: {linkedCase.title}</Link>}
        <div className="st-header-tools">
          <Button size="sm" variant="ghost" onClick={() => undo(doc.id)} disabled={!history?.past.length} aria-label="Undo" title="Undo (Ctrl/⌘ Z)"><Undo2 size={15} aria-hidden="true" /></Button>
          <Button size="sm" variant="ghost" onClick={() => redo(doc.id)} disabled={!history?.future.length} aria-label="Redo" title="Redo (Ctrl/⌘ Shift Z)"><Redo2 size={15} aria-hidden="true" /></Button>
          <Button size="sm" variant="ghost" onClick={() => downloadJson(doc)} title="Download this design as JSON"><Download size={14} aria-hidden="true" />JSON</Button>
          <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(true)} aria-label="Delete design"><Trash2 size={14} aria-hidden="true" /></Button>
        </div>
      </header>

      <div className="st-bar">
        <div className="st-scenarios" role="tablist" aria-label="Scenarios">
          {doc.scenarios.map((s, i) => renaming === s.id ? (
            <input
              key={s.id}
              className="st-scenario-input"
              autoFocus
              defaultValue={s.name}
              aria-label="Scenario name"
              onBlur={e => { renameScenario(doc.id, s.id, e.target.value); setRenaming(null); }}
              onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); if (e.key === 'Escape') setRenaming(null); }}
            />
          ) : (
            <button
              key={s.id} type="button" role="tab" aria-selected={view !== 'compare' && s.id === scenario.id}
              className="st-scenario"
              onClick={() => { setScenarioId(s.id); if (view === 'compare') setView('chart'); }}
              onDoubleClick={() => { if (i > 0) setRenaming(s.id); }}
              title={i === 0 ? 'The organisation as it is today' : 'Double-click to rename'}
            >
              {s.name}{i === 0 && <span className="st-scenario-tag">today</span>}
            </button>
          ))}
          <Button size="sm" variant="ghost" onClick={duplicate} title={`Copy “${scenario.name}” as a new scenario`}><Copy size={13} aria-hidden="true" />Duplicate</Button>
          {!isCurrent && view !== 'compare' && (
            <Button size="sm" variant="ghost" onClick={() => { removeScenario(doc.id, scenario.id); setScenarioId(doc.scenarios[0]!.id); }} aria-label={`Remove scenario ${scenario.name}`}><Trash2 size={13} aria-hidden="true" /></Button>
          )}
        </div>
        <div className="dgm-view-toggle st-views" role="group" aria-label="View">
          <button type="button" aria-pressed={view === 'chart'} onClick={() => setView('chart')}>Org chart</button>
          <button type="button" aria-pressed={view === 'accountabilities'} onClick={() => setView('accountabilities')}>Accountabilities</button>
          <button type="button" aria-pressed={view === 'compare'} onClick={() => setView('compare')} disabled={doc.scenarios.length < 2}>Compare</button>
        </div>
      </div>

      {notice && <div className="st-notice" role="status">{notice}</div>}
      {isCurrent && view !== 'compare' && (
        <p className="st-current-note">You are editing <b>today's organisation</b>. To try a change, edit a proposal so you can compare it with today.</p>
      )}

      {view === 'chart' && (
        <div className="st-workspace">
          <div className="st-canvas">
            <div className="st-canvas-tools">
              <Button size="sm" variant={showDependencies ? 'selected' : 'ghost'} aria-pressed={showDependencies} onClick={() => setShowDependencies(v => !v)}>
                {showDependencies ? <Eye size={14} aria-hidden="true" /> : <EyeOff size={14} aria-hidden="true" />}Dependencies
              </Button>
              <Button size="sm" variant={outline ? 'selected' : 'ghost'} aria-pressed={outline} onClick={() => setOutline(v => !v)}>
                {outline ? <Network size={14} aria-hidden="true" /> : <ListTree size={14} aria-hidden="true" />}{outline ? 'Chart' : 'Outline'}
              </Button>
              <ul className="st-legend" aria-label="Legend">
                <li><span className="st-legend-line kind-waits-for" />waits for</li>
                <li><span className="st-legend-line kind-service" />uses as a service</li>
                <li><span className="st-legend-line kind-collaboration" />collaborates</li>
              </ul>
              <Button size="sm" variant={sideOpen ? 'selected' : 'ghost'} aria-pressed={sideOpen} onClick={() => setSideOpen(v => !v)} title={sideOpen ? 'Hide panel' : 'Show panel'}>
                {sideOpen ? <PanelRightClose size={14} aria-hidden="true" /> : <PanelRightOpen size={14} aria-hidden="true" />}Panel
              </Button>
            </div>
            {outline ? (
              <div className="st-outline-wrap"><Outline scenario={scenario} selection={selection} onSelect={actions.select} /></div>
            ) : (
              <ReactFlowProvider key={scenario.id}>
                <OrgChart
                  scenario={scenario}
                  selection={selection}
                  onSelect={s => { setSelection(s); if (s) { setPanel('selected'); setSideOpen(true); } }}
                  onMove={actions.moveUnit}
                  onConnect={(from, to) => actions.addDependency(from, to, 'waits-for')}
                  onRefuse={setNotice}
                  highlight={activeFinding ? activeFinding.unitIds : null}
                  showDependencies={showDependencies}
                  flagged={flagged}
                />
              </ReactFlowProvider>
            )}
          </div>
          {sideOpen && (
            <>
              <div className="st-resizer" role="separator" aria-orientation="vertical" aria-label="Resize panel" onPointerDown={startResize} />
              <aside className="st-side" aria-label="Inspector" style={{ width: sideWidth }}>
                <div className="st-side-head">
                  <div className="dgm-view-toggle st-side-tabs" role="group" aria-label="Panel">
                    <button type="button" aria-pressed={panel === 'selected'} onClick={() => setPanel('selected')}>Selected</button>
                    <button type="button" aria-pressed={panel === 'insights'} onClick={() => setPanel('insights')}>Insights{list.length ? ` (${list.length})` : ''}</button>
                  </div>
                  <Button size="sm" variant="ghost" aria-label="Hide panel" title="Hide panel" onClick={() => setSideOpen(false)}><PanelRightClose size={15} aria-hidden="true" /></Button>
                </div>
                {panel === 'selected'
                  ? <Inspector scenario={scenario} selection={selection} actions={actions} />
                  : <InsightsPanel findings={list} active={activeFinding?.id ?? null} onActivate={setActiveFinding} />}
              </aside>
            </>
          )}
        </div>
      )}

      {view === 'accountabilities' && (
        <AccountabilityMatrix
          scenario={scenario}
          onToggle={(a, u) => change(s => ops.toggleOwner(s, a, u))}
          onAdd={name => change(s => ops.addAccountability(s, name))}
          onRename={(id, name) => change(s => ops.renameAccountability(s, id, name))}
          onRemove={id => change(s => ops.removeAccountability(s, id))}
        />
      )}

      {view === 'compare' && (
        <ComparePanel doc={doc} aId={compare.a} bId={compare.b} onPick={(side, id) => setCompare(c => ({ ...c, [side]: id }))} />
      )}

      <Dialog
        open={confirmDelete}
        title={`Delete “${doc.name}”?`}
        onClose={() => setConfirmDelete(false)}
        footer={<><Button variant="ghost" onClick={() => setConfirmDelete(false)}>Cancel</Button><Button variant="danger" onClick={() => { remove(doc.id); navigate('/studio'); }}>Delete</Button></>}
      >
        <p style={{ margin: 0, fontSize: 14, color: 'var(--text-muted)' }}>This removes the design and all its scenarios from this browser. Download the JSON first to keep a copy.</p>
      </Dialog>
    </div>
  );
}
