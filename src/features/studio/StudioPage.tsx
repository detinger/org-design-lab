import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  Undo2, Redo2, Plus, Link2, Download, Upload, Image, LayoutGrid, Table2,
  Info, CheckCircle,
} from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { TabList } from '@/components/ui/TabList';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { CytoscapeCanvas, type CanvasHandle } from '@/components/cytoscape/CytoscapeCanvas';
import { UnitDialog } from './UnitDialog';
import { RelationDialog } from './RelationDialog';
import { AnalysisPanel } from './AnalysisPanel';
import { ChallengePanel } from './ChallengePanel';
import { GraphTable } from './GraphTable';
import { ViewLegend } from './ViewLegend';
import { FrameworkCompareView, LessView, MadeView, OrgTopologiesView } from './FrameworkViews';

import { useOrgStore } from '@/hooks/useOrgStore';
import { useAutosave } from '@/lib/persistence/autosave';
import { getLastDocumentId, loadDocument, saveChallengeAttempt, saveDocument } from '@/lib/persistence/db';
import { CASE_DOCUMENTS } from '@/data/cases';
import { CHALLENGE_BY_ID } from '@/data/challenges';
import { gradeChallenge } from '@/domain/challenges/evaluators';
import type { ChallengeGrade } from '@/domain/challenges/schema';
import { exportDocumentAsJson, importDocumentFromFile } from '@/lib/io/exportImport';
import { projectView, STUDIO_VIEWS, type StudioView } from '@/domain/organization/projections/views';
import { interactionModeOf, isService, serviceOwners } from '@/domain/organization/topology';
import type { OrgUnit, OrgRelation, Diagnostic, OrganizationDocument } from '@/domain/organization/schema';
import { orgTopologiesCode } from '@/domain/organization/frameworks';

import styles from './Studio.module.css';

const BASE_TABS = [
  { id: 'properties',  label: 'Properties' },
  { id: 'relations',   label: 'Relations' },
  { id: 'analysis',    label: 'Analysis' },
  { id: 'diagnostics', label: 'Diagnostics' },
];

/** Challenge attempts are working copies, so the built-in case stays pristine and attempts can be resumed. */
function attemptId(challengeId: string): string {
  return `attempt-${challengeId}`;
}

export default function StudioPage() {
  const { docId } = useParams<{ docId?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const sample = searchParams.get('sample');
  const challengeId = searchParams.get('challenge');
  const challenge = challengeId ? CHALLENGE_BY_ID.get(challengeId) : undefined;
  const view: StudioView = (STUDIO_VIEWS.find(v => v.id === searchParams.get('view'))?.id) ?? 'org-chart';
  const navigate = useNavigate();

  const {
    doc, selectedId, diagnostics, saveStatus,
    loadDocument: loadDoc, dispatch, undo, redo, setViewPositions,
    canUndo, canRedo, setSelected,
  } = useOrgStore();

  useAutosave();

  const [inspectorTab, setInspectorTab] = useState(challenge ? 'challenge' : 'properties');
  const [unitDialogOpen, setUnitDialogOpen] = useState(false);
  const [editingUnit, setEditingUnit] = useState<OrgUnit | null>(null);
  const [relationDialogOpen, setRelationDialogOpen] = useState(false);
  const [editingRelation, setEditingRelation] = useState<OrgRelation | null>(null);
  const [showTable, setShowTable] = useState(false);
  const [grade, setGrade] = useState<{ result: ChallengeGrade; at: string } | null>(null);
  const canvasHandle = useRef<CanvasHandle | null>(null);

  const withParams = useCallback((id: string) => {
    const keep = new URLSearchParams();
    keep.set('view', view);
    if (challengeId) keep.set('challenge', challengeId);
    return `/studio/${id}?${keep.toString()}`;
  }, [view, challengeId]);

  // Deep links: /studio?sample=<case> opens a built-in document; with &challenge=<id> it opens
  // (or resumes) a working copy for that challenge. Existing saved copies are never overwritten.
  useEffect(() => {
    if (docId) return;
    const source = sample ? CASE_DOCUMENTS[sample] : undefined;
    if (!source) {
      if (!sample) void getLastDocumentId().then(last => { if (last) navigate(withParams(last), { replace: true }); });
      return;
    }
    const target: OrganizationDocument = challenge
      ? { ...source, id: attemptId(challenge.id), name: `${challenge.code}: ${challenge.title} — my attempt` }
      : source;
    void loadDocument(target.id).then(async existing => {
      const d = existing ?? target;
      if (!existing) await saveDocument(d);
      loadDoc(d);
      navigate(withParams(d.id), { replace: true });
    });
  }, [docId, sample]); // eslint-disable-line react-hooks/exhaustive-deps

  // Load document from IndexedDB if docId is provided
  useEffect(() => {
    if (!docId) return;
    if (doc?.id === docId) return;
    loadDocument(docId).then(d => {
      if (d) loadDoc(d);
      else navigate('/work', { replace: true });
    });
  }, [docId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) return;
      const isMod = e.metaKey || e.ctrlKey;
      if (isMod && e.key === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
      if (isMod && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) { e.preventDefault(); redo(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undo, redo]);

  const setView = useCallback((v: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('view', v);
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  // Projection depends on units/relations only, so dragging (viewStates) does not recompute it
  const units = doc?.units;
  const relations = doc?.relations;
  const graph = useMemo(
    () => (doc ? projectView(doc, view) : { nodes: [], edges: [] }),
    [units, relations, view], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const positions = doc?.viewStates[view]?.positions;

  const selectedUnit     = doc?.units.find(u => u.id === selectedId) ?? null;
  const selectedRelation = doc?.relations.find(r => r.id === selectedId) ?? null;

  const selectAndShow = useCallback((id: string | null) => {
    setSelected(id);
    if (id) setInspectorTab(tab => (tab === 'relations' ? tab : 'properties'));
  }, [setSelected]);

  // ─── Unit handlers ────────────────────────────────────────────
  const handleAddUnit = useCallback(() => {
    setEditingUnit(null);
    setUnitDialogOpen(true);
  }, []);

  const handleEditUnit = useCallback((unit: OrgUnit) => {
    setEditingUnit(unit);
    setUnitDialogOpen(true);
  }, []);

  const handleSaveUnit = useCallback((unit: OrgUnit) => {
    if (editingUnit) {
      dispatch({ type: 'unit.update', id: unit.id, patch: unit });
    } else {
      dispatch({ type: 'unit.create', unit });
    }
    setUnitDialogOpen(false);
    setEditingUnit(null);
  }, [dispatch, editingUnit]);

  const handleRemoveUnit = useCallback((id: string) => {
    if (!confirm('Remove this unit and its relations? Child units will be detached. You can undo this.')) return;
    dispatch({ type: 'unit.remove', id, policy: 'detach' });
    setSelected(null);
  }, [dispatch, setSelected]);

  // ─── Relation handlers ────────────────────────────────────────
  const handleAddRelation = useCallback(() => {
    setEditingRelation(null);
    setRelationDialogOpen(true);
  }, []);

  const handleSaveRelation = useCallback((relation: OrgRelation) => {
    if (editingRelation) {
      dispatch({ type: 'relation.update', id: relation.id, patch: relation });
    } else {
      dispatch({ type: 'relation.create', relation });
    }
    setRelationDialogOpen(false);
    setEditingRelation(null);
  }, [dispatch, editingRelation]);

  const handleRemoveRelation = useCallback((id: string) => {
    dispatch({ type: 'relation.remove', id });
    setSelected(null);
  }, [dispatch, setSelected]);

  // ─── Import / export ──────────────────────────────────────────
  const handleImport = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      const result = await importDocumentFromFile(file);
      if (result.errors.length > 0) {
        alert(`Import failed:\n${result.errors.join('\n')}`);
        return;
      }
      if (result.doc) {
        loadDoc(result.doc);
        navigate(`/studio/${result.doc.id}`, { replace: true });
      }
    };
    input.click();
  }, [loadDoc, navigate]);

  const handleExportPng = useCallback(() => {
    const png = canvasHandle.current?.exportPng();
    if (!png || !doc) return;
    const a = document.createElement('a');
    a.href = png;
    a.download = `${doc.name.replace(/[^a-z0-9]/gi, '-').toLowerCase()}-${view}.png`;
    a.click();
  }, [doc, view]);

  const handleCheck = useCallback(() => {
    if (!challenge || !doc) return;
    const result = gradeChallenge(challenge, { doc });
    const submittedAt = new Date().toISOString();
    setGrade({ result, at: doc.updatedAt });
    void saveChallengeAttempt({
      id: `${challenge.id}:${submittedAt}:${globalThis.crypto.randomUUID()}`,
      challengeId: challenge.id,
      challengeVersion: challenge.version,
      submittedAt,
      answers: {},
      appliedDocumentSnapshot: doc,
      criterionResults: result.criterionResults,
      score: result.score,
    });
    setInspectorTab('challenge');
  }, [challenge, doc]);

  if (!doc) {
    return (
      <div style={{ padding: '48px', maxWidth: '560px', margin: '0 auto' }}>
        <EmptyState
          title="No document open"
          description="Open or create an org design in My Work, or start from the e-commerce case."
          actions={
            <>
              <Button variant="primary" onClick={() => navigate('/work')}>Go to My Work</Button>
              <Button onClick={() => navigate('/studio?sample=ecommerce-initial&view=architecture')}>Open e-commerce case</Button>
            </>
          }
        />
      </div>
    );
  }

  const unitRelations  = selectedUnit
    ? doc.relations.filter(r => r.sourceId === selectedUnit.id || r.targetId === selectedUnit.id)
    : [];
  const errorCount   = diagnostics.filter(d => d.level === 'error').length;
  const warningCount = diagnostics.filter(d => d.level === 'warning').length;
  const tabs = challenge ? [{ id: 'challenge', label: 'Challenge' }, ...BASE_TABS] : BASE_TABS;
  const currentView = STUDIO_VIEWS.find(v => v.id === view)!;
  const customView = view === 'org-topologies' || view === 'made' || view === 'less' || view === 'compare';

  return (
    <div className={styles.studio}>
      <h1 className="sr-only">Org Studio — {doc.name}</h1>
      {/* ── Toolbar ─────────────────────────────────────────── */}
      <div className={styles.toolbar}>
        <div className={styles.toolbarGroup}>
          <Button variant="ghost" size="sm" onClick={undo} disabled={!canUndo()} title="Undo (⌘Z)" aria-label="Undo">
            <Undo2 size={15} />
          </Button>
          <Button variant="ghost" size="sm" onClick={redo} disabled={!canRedo()} title="Redo (⌘⇧Z)" aria-label="Redo">
            <Redo2 size={15} />
          </Button>
        </div>

        <div className={styles.toolbarDivider} />

        <div className={styles.toolbarGroup}>
          <Button variant="default" size="sm" onClick={handleAddUnit}>
            <Plus size={14} style={{ marginRight: 4 }} />
            Add Unit
          </Button>
          <Button variant="ghost" size="sm" onClick={handleAddRelation} disabled={!doc.units.length}>
            <Link2 size={14} style={{ marginRight: 4 }} />
            Add Relation
          </Button>
        </div>

        <div className={styles.toolbarDivider} />

        <div className={styles.viewSwitch} role="group" aria-label="Studio view">
          {STUDIO_VIEWS.map(v => (
            <Button
              key={v.id}
              size="sm"
              variant={v.id === view ? 'selected' : 'ghost'}
              aria-pressed={v.id === view}
              onClick={() => setView(v.id)}
            >
              {v.label}
            </Button>
          ))}
        </div>

        <div className={styles.toolbarDivider} />

        <div className={styles.toolbarGroup}>
          <Button
            variant={showTable ? 'selected' : 'ghost'} size="sm" aria-pressed={showTable}
            onClick={() => setShowTable(t => !t)} title="Show the current view as a table" disabled={customView}
          >
            <Table2 size={14} style={{ marginRight: 4 }} />Table
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setViewPositions(view, null)} title="Discard manual positions and re-run the automatic layout" disabled={customView}>
            <LayoutGrid size={14} style={{ marginRight: 4 }} />Re-layout
          </Button>
          <Button variant="ghost" size="sm" onClick={() => exportDocumentAsJson(doc)} title="Export JSON">
            <Download size={14} style={{ marginRight: 4 }} />JSON
          </Button>
          <Button variant="ghost" size="sm" onClick={handleExportPng} disabled={showTable || customView} title="Export the current view as PNG">
            <Image size={14} style={{ marginRight: 4 }} />PNG
          </Button>
          <Button variant="ghost" size="sm" onClick={handleImport} title="Import JSON">
            <Upload size={14} style={{ marginRight: 4 }} />Import
          </Button>
        </div>

        <div className={styles.toolbarSpacer} />

        {challenge && (
          <Button variant="primary" size="sm" onClick={handleCheck}>Check design</Button>
        )}

        {diagnostics.length > 0 && (
          <button type="button" className={styles.badgeButton} onClick={() => setInspectorTab('diagnostics')} title="Show diagnostics">
            {errorCount   > 0 && <Badge variant="error">{errorCount} error{errorCount > 1 ? 's' : ''}</Badge>}
            {warningCount > 0 && <Badge variant="warning">{warningCount} warning{warningCount > 1 ? 's' : ''}</Badge>}
            {errorCount === 0 && warningCount === 0 && <Badge variant="info">{diagnostics.length} note{diagnostics.length > 1 ? 's' : ''}</Badge>}
          </button>
        )}

        <div className={styles.saveStatus}>
          <span className={styles.saveStatusDot} data-status={saveStatus} />
          {saveStatus === 'saving' ? 'Saving…'
            : saveStatus === 'saved' ? 'Saved'
            : saveStatus === 'error' ? 'Save error'
            : ''}
        </div>
      </div>

      {/* ── Body ────────────────────────────────────────────── */}
      <div className={styles.body}>
        <div className={styles.canvasArea}>
          {view === 'org-topologies' ? (
            <OrgTopologiesView doc={doc} onSelect={selectAndShow} onEdit={handleEditUnit} />
          ) : view === 'made' ? (
            <MadeView doc={doc} dispatch={dispatch} onSelect={selectAndShow} onEdit={handleEditUnit} />
          ) : view === 'less' ? (
            <LessView doc={doc} dispatch={dispatch} onSelect={selectAndShow} onEdit={handleEditUnit} />
          ) : view === 'compare' ? (
            <FrameworkCompareView doc={doc} onSelect={selectAndShow} />
          ) : showTable ? (
            <GraphTable graph={graph} selectedId={selectedId} onSelect={selectAndShow} />
          ) : (
            <CytoscapeCanvas
              graph={graph}
              selectedId={selectedId}
              layout={currentView.layout}
              positions={positions}
              onSelect={selectAndShow}
              onNodesMoved={moved => setViewPositions(view, moved)}
              handleRef={canvasHandle}
              ariaLabel={`${currentView.label} of ${doc.name}. Use the Table button for an accessible list of elements.`}
            />
          )}
          <ViewLegend view={view} />
        </div>

        <aside className={styles.inspector}>
          <div className={styles.inspectorTabs}>
            <TabList tabs={tabs} activeTab={inspectorTab} onTabChange={setInspectorTab} dense aria-label="Inspector" />
          </div>
          <div className={styles.inspectorBody}>
            {inspectorTab === 'challenge' && challenge && (
              <>
                {grade && grade.at !== doc.updatedAt && (
                  <p className={styles.staleNote}>The model has changed since the last check.</p>
                )}
                <ChallengePanel challenge={challenge} grade={grade?.result ?? null} onCheck={handleCheck} />
              </>
            )}

            {inspectorTab === 'properties' && (
              <>
                {selectedUnit && (
                  <UnitProperties doc={doc} unit={selectedUnit} onSelect={selectAndShow} onEdit={() => handleEditUnit(selectedUnit)} onRemove={() => handleRemoveUnit(selectedUnit.id)} />
                )}
                {selectedRelation && (
                  <RelationProperties
                    relation={selectedRelation}
                    units={doc.units}
                    onEdit={() => { setEditingRelation(selectedRelation); setRelationDialogOpen(true); }}
                    onRemove={() => handleRemoveRelation(selectedRelation.id)}
                  />
                )}
                {!selectedUnit && !selectedRelation && <DocProperties doc={doc} />}
              </>
            )}

            {inspectorTab === 'relations' && selectedUnit && (
              <RelationList
                relations={unitRelations}
                units={doc.units}
                focusId={selectedUnit.id}
                onEditRelation={r => { setEditingRelation(r); setRelationDialogOpen(true); }}
                onRemoveRelation={handleRemoveRelation}
              />
            )}
            {inspectorTab === 'relations' && !selectedUnit && (
              <div className={styles.noSelection}>Select a unit to see its relations</div>
            )}

            {inspectorTab === 'analysis' && <AnalysisPanel doc={doc} onSelect={selectAndShow} />}

            {inspectorTab === 'diagnostics' && (
              <DiagnosticsPanel diagnostics={diagnostics} onSelect={selectAndShow} />
            )}
          </div>
        </aside>
      </div>

      {/* ── Dialogs ──────────────────────────────────────────── */}
      <UnitDialog
        open={unitDialogOpen}
        onClose={() => { setUnitDialogOpen(false); setEditingUnit(null); }}
        onSave={handleSaveUnit}
        initial={editingUnit ?? {}}
        units={doc.units}
        products={doc.products}
        productAreas={doc.productAreas}
        mode={editingUnit ? 'edit' : 'create'}
      />
      <RelationDialog
        open={relationDialogOpen}
        onClose={() => { setRelationDialogOpen(false); setEditingRelation(null); }}
        onSave={handleSaveRelation}
        initial={editingRelation ?? {}}
        units={doc.units}
        preselectedSourceId={selectedUnit?.id}
        mode={editingRelation ? 'edit' : 'create'}
      />
    </div>
  );
}

// ─── Sub-components ─────────────────────────────────────────────────────────

function PropRow({ label, value }: { label: string; value?: React.ReactNode }) {
  if (value === undefined || value === null || value === '') return null;
  return (
    <div className={styles.propRow}>
      <span className={styles.propKey}>{label}</span>
      <span className={styles.propVal}>{value}</span>
    </div>
  );
}

function UnitList({ ids, doc, onSelect }: { ids: string[]; doc: OrganizationDocument; onSelect: (id: string) => void }) {
  if (ids.length === 0) return <>—</>;
  return (
    <>
      {ids.map((id, i) => (
        <React.Fragment key={id}>
          {i > 0 && ', '}
          <button type="button" className={styles.linkButton} onClick={() => onSelect(id)}>
            {doc.units.find(u => u.id === id)?.name ?? id}
          </button>
        </React.Fragment>
      ))}
    </>
  );
}

function UnitProperties({ doc, unit, onSelect, onEdit, onRemove }: {
  doc: OrganizationDocument; unit: OrgUnit; onSelect: (id: string) => void; onEdit: () => void; onRemove: () => void;
}) {
  const owners = serviceOwners(doc);
  const service = isService(unit);
  const owned = [...owners].filter(([, o]) => o.includes(unit.id)).map(([sid]) => sid);
  const deps = (dir: 'out' | 'in') => doc.relations
    .filter(r => r.kind === 'depends-on' && (dir === 'out' ? r.sourceId === unit.id : r.targetId === unit.id))
    .map(r => (dir === 'out' ? r.targetId : r.sourceId));

  return (
    <>
      <div className={styles.detailSection}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 10, gap: 8 }}>
          <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 650 }}>{unit.name}</h3>
          <span className={styles.kindBadge}>{unit.teamTopologies?.type ?? unit.kind}</span>
        </div>
        {unit.description && (
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '0 0 10px', lineHeight: 1.5 }}>{unit.description}</p>
        )}
        <div className={styles.detailActions}>
          <Button size="sm" variant="default" onClick={onEdit}>Edit</Button>
          <Button size="sm" variant="danger" onClick={onRemove}>Remove</Button>
        </div>
      </div>
      <div className={styles.detailSection}>
        <PropRow label="Status"       value={unit.status} />
        <PropRow label="Purpose"      value={unit.purpose ?? unit.mission} />
        {service ? (
          <>
            <PropRow label="Domain"     value={String(unit.metadata?.['domain'] ?? '')} />
            <PropRow label="Owned by"   value={<UnitList ids={owners.get(unit.id) ?? []} doc={doc} onSelect={onSelect} />} />
            <PropRow label="Depends on" value={<UnitList ids={deps('out')} doc={doc} onSelect={onSelect} />} />
            <PropRow label="Used by"    value={<UnitList ids={deps('in')} doc={doc} onSelect={onSelect} />} />
          </>
        ) : (
          <>
            <PropRow label="Reports to"   value={unit.parentId ? <UnitList ids={[unit.parentId]} doc={doc} onSelect={onSelect} /> : undefined} />
            <PropRow label="Headcount"    value={unit.headcount} />
            <PropRow label="Capacity FTE" value={unit.capacityFte} />
            <PropRow label="Why this type" value={unit.teamTopologies?.justification} />
            <PropRow label="OT current" value={orgTopologiesCode(unit) ?? undefined} />
            <PropRow label="OT target" value={orgTopologiesCode(unit, 'target') ?? undefined} />
            <PropRow label="Strategy fit" value={unit.orgTopologies?.strategyFit} />
            <PropRow label="unFIX" value={unit.unfix?.crewType ?? unit.unfix?.baseType ?? unit.unfix?.forumType ?? unit.unfix?.role} />
            <PropRow label="LeSS" value={unit.less ? `${unit.less.teamType} team` : undefined} />
            {owned.length > 0 && <PropRow label="Owns" value={<UnitList ids={owned} doc={doc} onSelect={onSelect} />} />}
            {unit.teamTopologies?.loadEstimate && (
              <PropRow
                label="Load (self)"
                value={`intrinsic ${unit.teamTopologies.loadEstimate.intrinsic} · extraneous ${unit.teamTopologies.loadEstimate.extraneous} · germane ${unit.teamTopologies.loadEstimate.germane} (${unit.teamTopologies.loadEstimate.method})`}
              />
            )}
          </>
        )}
      </div>
      {unit.teamTopologies && (
        <p className={styles.small}>
          Learn more: <Link to="/encyclopedia/team-topologies">Team Topologies</Link>
        </p>
      )}
    </>
  );
}

function RelationProperties({
  relation, units, onEdit, onRemove,
}: { relation: OrgRelation; units: OrgUnit[]; onEdit: () => void; onRemove: () => void }) {
  const src = units.find(u => u.id === relation.sourceId);
  const tgt = units.find(u => u.id === relation.targetId);
  const mode = interactionModeOf(relation);
  return (
    <>
      <div className={styles.detailSection}>
        <div style={{ marginBottom: 8, display: 'flex', gap: 6 }}>
          <span className={styles.kindBadge}>{relation.kind}</span>
          {mode && <span className={styles.kindBadge}>{mode}</span>}
        </div>
        <div style={{ fontSize: '13px', color: 'var(--text)', lineHeight: 1.6 }}>
          <strong>{src?.name ?? relation.sourceId}</strong>
          {relation.direction === 'undirected' ? ' — ' : ' → '}
          <strong>{tgt?.name ?? relation.targetId}</strong>
        </div>
        {relation.label && (
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '4px 0 0' }}>{relation.label}</p>
        )}
        <div className={styles.detailActions} style={{ marginTop: 10 }}>
          <Button size="sm" variant="default" onClick={onEdit}>Edit</Button>
          <Button size="sm" variant="danger" onClick={onRemove}>Remove</Button>
        </div>
      </div>
      <PropRow label={relation.kind === 'provides-service' ? 'Contract' : 'Context'} value={relation.context} />
      <PropRow label="Active until" value={relation.activeUntil ?? (mode === 'collaboration' ? 'open-ended' : undefined)} />
      <PropRow label="Evidence"  value={relation.evidence} />
    </>
  );
}

function DocProperties({ doc }: { doc: OrganizationDocument }) {
  const services = doc.units.filter(isService).length;
  return (
    <div className={styles.noSelection} style={{ justifyContent: 'flex-start' }}>
      <div className={styles.noSelectionIcon}>
        <Info size={28} />
      </div>
      <div style={{ textAlign: 'left' }}>
        <div style={{ fontWeight: 650, fontSize: '14px', marginBottom: 4 }}>{doc.name}</div>
        <div style={{ fontSize: '12px' }}>
          {doc.units.length - services} units · {services} services · {doc.relations.length} relations
        </div>
        {doc.description && (
          <div style={{ fontSize: '12px', marginTop: 8, lineHeight: 1.5 }}>{doc.description}</div>
        )}
        {doc.designIntent.strategicGoal && (
          <div style={{ fontSize: '12px', marginTop: 8, lineHeight: 1.5 }}><strong>Goal:</strong> {doc.designIntent.strategicGoal}</div>
        )}
        {(doc.designIntent.constraints?.length ?? 0) > 0 && (
          <ul style={{ fontSize: '12px', margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.5 }}>
            {doc.designIntent.constraints!.map(c => <li key={c}>{c}</li>)}
          </ul>
        )}
        <div style={{ fontSize: '12px', marginTop: 10 }}>Select an element on the canvas to inspect it.</div>
      </div>
    </div>
  );
}

function RelationList({
  relations, units, focusId, onEditRelation, onRemoveRelation,
}: {
  relations: OrgRelation[];
  units: OrgUnit[];
  focusId: string;
  onEditRelation: (r: OrgRelation) => void;
  onRemoveRelation: (id: string) => void;
}) {
  if (relations.length === 0) {
    return <div className={styles.noSelection} style={{ height: 'auto', padding: '24px 0' }}>No relations</div>;
  }
  return (
    <div className={styles.diagnosticList}>
      {relations.map(r => {
        const other = r.sourceId === focusId
          ? units.find(u => u.id === r.targetId)
          : units.find(u => u.id === r.sourceId);
        const arrow = r.sourceId === focusId ? '→' : '←';
        return (
          <div key={r.id} className={styles.relationChip}>
            <span className={styles.relationDir}>{arrow}</span>
            <span style={{ fontWeight: 500, fontSize: '12px' }}>{other?.name ?? '?'}</span>
            <Badge variant="default">{interactionModeOf(r) ?? r.kind}</Badge>
            {r.label && <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>{r.label}</span>}
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 4 }}>
              <Button size="sm" variant="ghost" onClick={() => onEditRelation(r)}>Edit</Button>
              <Button size="sm" variant="ghost" onClick={() => onRemoveRelation(r.id)} aria-label="Remove relation">×</Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function DiagnosticsPanel({ diagnostics, onSelect }: { diagnostics: Diagnostic[]; onSelect: (id: string) => void }) {
  if (diagnostics.length === 0) {
    return (
      <div className={styles.noSelection} style={{ height: 'auto' }}>
        <CheckCircle size={24} style={{ opacity: 0.35 }} />
        <span>No issues</span>
      </div>
    );
  }
  return (
    <div className={styles.diagnosticList}>
      <p className={styles.small} style={{ margin: 0 }}>
        Warnings describe likely consequences; they never block a design.
      </p>
      {diagnostics.map(d => (
        <div key={d.id} className={styles.diagnosticItem} data-level={d.level}>
          <div className={styles.diagnosticTitle}>
            {d.entityIds[0]
              ? <button type="button" className={styles.linkButton} onClick={() => onSelect(d.entityIds[0]!)}>{d.title}</button>
              : d.title}
          </div>
          <div className={styles.diagnosticText}>{d.explanation}</div>
          {d.recommendation && (
            <div className={styles.diagnosticText} style={{ marginTop: 4, color: 'var(--text)' }}>
              {d.recommendation}
            </div>
          )}
          {d.conceptId && (
            <Link to={`/encyclopedia/${d.conceptId}`} className={styles.small}>Read more</Link>
          )}
        </div>
      ))}
    </div>
  );
}
