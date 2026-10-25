import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import type { StudioCommand } from '@/domain/organization/commands';
import {
  analyzeLess,
  analyzeOrgTopologies,
  compareFrameworkMappings,
  ORG_TOPOLOGIES_SKILLS,
  ORG_TOPOLOGIES_WORK,
} from '@/domain/organization/frameworks';
import type { ChangeExperiment, OrganizationDocument, OrgUnit, Product, ProductArea } from '@/domain/organization/schema';
import { ExperimentDialog, ProductAreaDialog, ProductDialog } from './FrameworkDialogs';
import styles from './Studio.module.css';

type Dispatch = (command: StudioCommand) => unknown;

export function OrgTopologiesView({ doc, onSelect, onEdit }: { doc: OrganizationDocument; onSelect: (id: string) => void; onEdit: (unit: OrgUnit) => void }) {
  const [detail, setDetail] = useState<'2x2' | '4x4'>('4x4');
  const [state, setState] = useState<'current' | 'target'>('current');
  const assessment = useMemo(() => analyzeOrgTopologies(doc), [doc]);
  const units = assessment.mapped.filter(item => state === 'current' || item.targetCode).map(item => item.unit);
  const missingTargets = state === 'target' ? assessment.mapped.filter(item => !item.targetCode).map(item => item.unit) : [];
  const columns = detail === '4x4' ? [1, 2, 3, 4] as const : [1, 3] as const;
  const rows = detail === '4x4' ? [4, 3, 2, 1] as const : [3, 1] as const;
  const inCell = (unit: OrgUnit, skills: number, work: number) => {
    const mapping = unit.orgTopologies!;
    const actualSkills = state === 'target' ? mapping.targetSkillsMandate : mapping.skillsMandate;
    const actualWork = state === 'target' ? mapping.targetWorkMandate : mapping.workMandate;
    if (detail === '4x4') return actualSkills === skills && actualWork === work;
    return (actualSkills! <= 2 ? 1 : 3) === skills && (actualWork! <= 2 ? 1 : 3) === work;
  };
  return <div className={styles.frameworkSurface}>
    <header className={styles.frameworkHeader}>
      <div><h2>Org Topologies map</h2><p>Skills mandate runs left to right; work mandate runs bottom to top. Unknown stays visible instead of being guessed.</p></div>
      <div className={styles.segmented}><Button size="sm" variant={detail === '2x2' ? 'selected' : 'ghost'} onClick={() => setDetail('2x2')}>2×2</Button><Button size="sm" variant={detail === '4x4' ? 'selected' : 'ghost'} onClick={() => setDetail('4x4')}>4×4</Button></div>
      <div className={styles.segmented}><Button size="sm" variant={state === 'current' ? 'selected' : 'ghost'} onClick={() => setState('current')}>Current</Button><Button size="sm" variant={state === 'target' ? 'selected' : 'ghost'} onClick={() => setState('target')}>Target</Button></div>
    </header>
    {doc.designIntent.strategicGoal && <div className={styles.goalBanner}><strong>Strategic goal:</strong> {doc.designIntent.strategicGoal}</div>}
    <div className={styles.otAxisLabel}>Work mandate ↑</div>
    <div className={styles.otGrid} style={{ gridTemplateColumns: `90px repeat(${columns.length}, minmax(150px, 1fr))` }} role="table" aria-label={`${detail} Org Topologies ${state} map`}>
      {rows.map(work => <React.Fragment key={work}>
        <div className={styles.otRowLabel} role="rowheader">{detail === '4x4' ? ORG_TOPOLOGIES_WORK[work] : work === 1 ? 'Tasks / capabilities' : 'Partial / whole solution'}</div>
        {columns.map(skills => {
          const matches = units.filter(unit => inCell(unit, skills, work));
          return <div className={styles.otCell} role="cell" key={`${work}-${skills}`}>
            <div className={styles.otCode}>{detail === '4x4' ? `${['','TASKS','CAPS','PART','WHOLE'][work]}-${skills}` : `${work === 1 ? 'Lower work' : 'Solution'} × ${skills === 1 ? 'focused' : 'broad skills'}`}</div>
            {matches.map(unit => <button key={unit.id} className={styles.unitCard} type="button" onClick={() => onSelect(unit.id)} onDoubleClick={() => onEdit(unit)}>
              <strong>{unit.name}</strong><span>{unit.orgTopologies?.strategyFit ?? 'unknown'} fit</span>
            </button>)}
            {matches.length === 0 && <span className={styles.emptyCell}>No units</span>}
          </div>;
        })}
      </React.Fragment>)}
      <div />{columns.map(skills => <div className={styles.otColumnLabel} key={skills}>{detail === '4x4' ? ORG_TOPOLOGIES_SKILLS[skills] : skills === 1 ? 'Functional / multi-skill' : 'End-to-end / expanding'}</div>)}
    </div>
    <div className={styles.otBottomLabel}>Skills mandate →</div>
    {(assessment.unmapped.length > 0 || missingTargets.length > 0) && <section className={styles.frameworkSection}><h3>{state === 'target' ? 'Target not set' : 'Unmapped / insufficient evidence'}</h3><div className={styles.chipList}>{(state === 'target' ? [...assessment.unmapped, ...missingTargets] : assessment.unmapped).map(unit => <button type="button" key={unit.id} className={styles.dataChip} onClick={() => onSelect(unit.id)}>{unit.name}</button>)}</div></section>}
    <p className={styles.frameworkFootnote}>Current codes use row names plus skill level (for example WHOLE-3). Older letter-number codes are legacy terminology. <Link to="/encyclopedia/org-topologies">Open the concept article</Link>.</p>
  </div>;
}

export function MadeView({ doc, dispatch, onSelect, onEdit }: { doc: OrganizationDocument; dispatch: Dispatch; onSelect: (id: string) => void; onEdit: (unit: OrgUnit) => void }) {
  const state = doc.designIntent.orgTopologies ?? { madeStage: 'map' as const, experiments: [] };
  const mapped = analyzeOrgTopologies(doc).mapped;
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ChangeExperiment>();
  const save = (experiment: ChangeExperiment) => {
    dispatch(editing ? { type: 'experiment.update', id: experiment.id, patch: experiment } : { type: 'experiment.create', experiment });
    setDialogOpen(false); setEditing(undefined);
  };
  return <div className={styles.frameworkSurface}>
    <header className={styles.frameworkHeader}><div><h2>MADE change workspace</h2><p>Map, Assess, Design, Elevate—and repeat. Targets are hypotheses, not automatic prescriptions.</p></div><Button variant="primary" size="sm" onClick={() => setDialogOpen(true)}>Add experiment</Button></header>
    <div className={styles.madeSteps} aria-label="MADE stage">{(['map','assess','design','elevate'] as const).map(stage => <button key={stage} type="button" aria-current={state.madeStage === stage ? 'step' : undefined} onClick={() => dispatch({ type: 'designIntent.update', patch: { orgTopologies: { ...state, madeStage: stage } } })}>{stage}</button>)}</div>
    <section className={styles.frameworkSection}><h3>Current → target placements</h3><table className={styles.frameworkTable}><thead><tr><th>Unit</th><th>Current</th><th>Target</th><th>Why change?</th></tr></thead><tbody>{mapped.map(({ unit, code, targetCode }) => <tr key={unit.id}><th><button type="button" className={styles.linkButton} onClick={() => onSelect(unit.id)}>{unit.name}</button></th><td>{code}</td><td>{targetCode ?? <span className={styles.insufficient}>Not set</span>}</td><td>{unit.orgTopologies?.targetRationale ?? <Button size="sm" variant="ghost" onClick={() => onEdit(unit)}>Set target</Button>}</td></tr>)}</tbody></table></section>
    <section className={styles.frameworkSection}><h3>Safe-to-try change experiments</h3>{state.experiments.length === 0 ? <p className={styles.insufficient}>No experiment recorded. A target without a testable change is only an aspiration.</p> : <div className={styles.cardGrid}>{state.experiments.map(experiment => <article className={styles.frameworkCard} key={experiment.id}><div className={styles.cardTitle}><strong>{experiment.title}</strong><Badge variant="default">{experiment.status}</Badge></div><p><strong>Hypothesis:</strong> {experiment.hypothesis}</p><p><strong>Measure:</strong> {experiment.measure}</p><p><strong>Boundary:</strong> {experiment.safeToTry}</p><p className={styles.muted}>{experiment.unitIds.map(id => doc.units.find(unit => unit.id === id)?.name ?? id).join(', ')}</p><div className={styles.detailActions}><Button size="sm" onClick={() => { setEditing(experiment); setDialogOpen(true); }}>Edit</Button><Button size="sm" variant="danger" onClick={() => dispatch({ type: 'experiment.remove', id: experiment.id })}>Remove</Button></div></article>)}</div>}</section>
    <ExperimentDialog open={dialogOpen} onClose={() => { setDialogOpen(false); setEditing(undefined); }} onSave={save} initial={editing} units={doc.units} />
  </div>;
}

export function LessView({ doc, dispatch, onSelect, onEdit }: { doc: OrganizationDocument; dispatch: Dispatch; onSelect: (id: string) => void; onEdit: (unit: OrgUnit) => void }) {
  const assessment = analyzeLess(doc);
  const [productDialog, setProductDialog] = useState(false);
  const [areaDialog, setAreaDialog] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product>();
  const [editingArea, setEditingArea] = useState<ProductArea>();
  const saveProduct = (product: Product) => { dispatch(editingProduct ? { type: 'product.update', id: product.id, patch: product } : { type: 'product.create', product }); setProductDialog(false); setEditingProduct(undefined); };
  const saveArea = (area: ProductArea) => { dispatch(editingArea ? { type: 'productArea.update', id: area.id, patch: area } : { type: 'productArea.create', area }); setAreaDialog(false); setEditingArea(undefined); };
  return <div className={styles.frameworkSurface}>
    <header className={styles.frameworkHeader}><div><h2>LeSS product view</h2><p>One product, one Product Owner, one Product Backlog, one common Sprint, and feature teams. Requirement Areas are optional views for LeSS Huge.</p></div><div className={styles.detailActions}><Button size="sm" variant="primary" onClick={() => setProductDialog(true)}>Add product</Button><Button size="sm" onClick={() => setAreaDialog(true)} disabled={doc.products.length === 0}>Add Requirement Area</Button></div></header>
    {doc.products.length === 0 ? <div className={styles.frameworkEmpty}>No LeSS product is configured yet.</div> : doc.products.map(product => {
      const teams = doc.units.filter(unit => unit.less?.productId === product.id);
      const areas = doc.productAreas.filter(area => area.productId === product.id);
      return <section className={styles.productPanel} key={product.id}><div className={styles.cardTitle}><div><h3>{product.name}</h3><p>{product.vision ?? 'No product vision recorded'}</p></div><Button size="sm" onClick={() => { setEditingProduct(product); setProductDialog(true); }}>Edit product</Button></div>
        <dl className={styles.factGrid}><div><dt>Product Backlog</dt><dd>{product.backlogId ?? <span className={styles.insufficient}>Not recorded</span>}</dd></div><div><dt>Product Owner</dt><dd>{doc.units.find(unit => unit.id === product.productOwnerUnitId)?.name ?? <span className={styles.insufficient}>Not recorded</span>}</dd></div><div><dt>Common Sprint</dt><dd>{product.commonSprint === true ? 'Yes' : <span className={styles.insufficient}>Not recorded</span>}</dd></div><div><dt>Teams</dt><dd>{teams.length}</dd></div></dl>
        <div className={styles.teamLane}>{teams.map(team => <button key={team.id} type="button" className={styles.teamTile} data-team-type={team.less?.teamType} onClick={() => onSelect(team.id)} onDoubleClick={() => onEdit(team)}><strong>{team.name}</strong><span>{team.less?.teamType} team</span></button>)}{teams.length === 0 && <span className={styles.insufficient}>No teams mapped</span>}</div>
        {areas.length > 0 && <div className={styles.areaGrid}>{areas.map(area => { const areaTeams = teams.filter(team => team.less?.requirementAreaId === area.id); return <article className={styles.frameworkCard} key={area.id}><div className={styles.cardTitle}><strong>{area.name}</strong><Button size="sm" variant="ghost" onClick={() => { setEditingArea(area); setAreaDialog(true); }}>Edit</Button></div><p>Area Backlog view: {area.areaBacklogId ?? area.productBacklogId ?? <span className={styles.insufficient}>not recorded</span>}</p><p>Area PO: {doc.units.find(unit => unit.id === area.areaProductOwnerUnitId)?.name ?? <span className={styles.insufficient}>not recorded</span>}</p><p>{areaTeams.length} team{areaTeams.length === 1 ? '' : 's'}</p></article>; })}</div>}
      </section>;
    })}
    {(assessment.productIssues.length > 0 || assessment.areaIssues.length > 0) && <section className={styles.frameworkSection}><h3>Consistency checks</h3><ul>{[...assessment.productIssues, ...assessment.areaIssues].map((issue, index) => <li key={index}>{issue.message}</li>)}</ul></section>}
    <p className={styles.frameworkFootnote}>LeSS Huge starts at eight or more teams; Requirements Areas remain customer-centric parts of the same product. <Link to="/encyclopedia/less">Open the concept article</Link>.</p>
    <ProductDialog open={productDialog} onClose={() => { setProductDialog(false); setEditingProduct(undefined); }} onSave={saveProduct} initial={editingProduct} units={doc.units} />
    <ProductAreaDialog open={areaDialog} onClose={() => { setAreaDialog(false); setEditingArea(undefined); }} onSave={saveArea} initial={editingArea} products={doc.products} units={doc.units} />
  </div>;
}

export function FrameworkCompareView({ doc, onSelect }: { doc: OrganizationDocument; onSelect: (id: string) => void }) {
  const rows = compareFrameworkMappings(doc);
  return <div className={styles.frameworkSurface}><header className={styles.frameworkHeader}><div><h2>Same units, different lenses</h2><p>Mappings are intentionally partial. “Insufficient data” means the document does not support a responsible claim.</p></div></header><table className={styles.frameworkTable}><caption>Framework comparison for team-like units</caption><thead><tr><th>Unit</th><th>Team Topologies</th><th>Org Topologies</th><th>unFIX</th><th>LeSS</th></tr></thead><tbody>{rows.map(row => <tr key={row.unitId}><th><button type="button" className={styles.linkButton} onClick={() => onSelect(row.unitId)}>{row.unitName}</button></th>{([row.teamTopologies, row.orgTopologies, row.unfix, row.less] as Array<string | null>).map((value, index) => <td key={index}>{value ?? <span className={styles.insufficient}>Insufficient data</span>}</td>)}</tr>)}</tbody></table></div>;
}
