import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Dialog, Field, dialogStyles as s } from '@/components/ui/Dialog';
import type { ChangeExperiment, OrgUnit, Product, ProductArea } from '@/domain/organization/schema';
import { generateId } from '@/lib/id';

export function ProductDialog({
  open, onClose, onSave, initial, units,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (product: Product) => void;
  initial?: Product;
  units: OrgUnit[];
}) {
  const [name, setName] = useState('');
  const [vision, setVision] = useState('');
  const [backlogId, setBacklogId] = useState('');
  const [ownerId, setOwnerId] = useState('');
  const [commonSprint, setCommonSprint] = useState(true);
  useEffect(() => {
    if (!open) return;
    setName(initial?.name ?? '');
    setVision(initial?.vision ?? '');
    setBacklogId(initial?.backlogId ?? '');
    setOwnerId(initial?.productOwnerUnitId ?? '');
    setCommonSprint(initial?.commonSprint ?? true);
  }, [open, initial]);
  const save = () => {
    if (!name.trim()) return;
    onSave({
      id: initial?.id ?? generateId(), name: name.trim(), vision: vision.trim() || undefined,
      backlogId: backlogId.trim() || undefined, productOwnerUnitId: ownerId || undefined, commonSprint,
    });
  };
  return <Dialog open={open} title={initial ? 'Edit LeSS product' : 'Add LeSS product'} onClose={onClose} footer={<><Button variant="ghost" onClick={onClose}>Cancel</Button><Button variant="primary" onClick={save}>Save product</Button></>}>
    <Field label="Product name"><input className={s.input} value={name} onChange={event => setName(event.target.value)} autoFocus /></Field>
    <Field label="Product vision" optional><textarea className={s.textarea} value={vision} onChange={event => setVision(event.target.value)} /></Field>
    <Field label="Shared Product Backlog ID" optional><input className={s.input} value={backlogId} onChange={event => setBacklogId(event.target.value)} placeholder="One backlog for the whole product" /></Field>
    <Field label="Single Product Owner" optional><select className={s.select} value={ownerId} onChange={event => setOwnerId(event.target.value)}><option value="">Not recorded</option>{units.filter(unit => unit.kind === 'person-role').map(unit => <option key={unit.id} value={unit.id}>{unit.name}</option>)}</select></Field>
    <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13 }}><input type="checkbox" checked={commonSprint} onChange={event => setCommonSprint(event.target.checked)} />One common product-level Sprint</label>
  </Dialog>;
}

export function ProductAreaDialog({
  open, onClose, onSave, initial, products, units,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (area: ProductArea) => void;
  initial?: ProductArea;
  products: Product[];
  units: OrgUnit[];
}) {
  const [name, setName] = useState('');
  const [productId, setProductId] = useState('');
  const [description, setDescription] = useState('');
  const [backlogId, setBacklogId] = useState('');
  const [ownerId, setOwnerId] = useState('');
  useEffect(() => {
    if (!open) return;
    setName(initial?.name ?? '');
    setProductId(initial?.productId ?? products[0]?.id ?? '');
    setDescription(initial?.description ?? '');
    setBacklogId(initial?.areaBacklogId ?? initial?.productBacklogId ?? '');
    setOwnerId(initial?.areaProductOwnerUnitId ?? '');
  }, [open, initial, products]);
  const save = () => {
    if (!name.trim() || !productId) return;
    onSave({ id: initial?.id ?? generateId(), productId, name: name.trim(), description: description.trim() || undefined, areaBacklogId: backlogId.trim() || undefined, areaProductOwnerUnitId: ownerId || undefined });
  };
  return <Dialog open={open} title={initial ? 'Edit Requirement Area' : 'Add Requirement Area'} onClose={onClose} footer={<><Button variant="ghost" onClick={onClose}>Cancel</Button><Button variant="primary" onClick={save}>Save area</Button></>}>
    <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 0 }}>In LeSS Huge, an Area Backlog is a view into the one Product Backlog—not a second product backlog.</p>
    <Field label="Name"><input className={s.input} value={name} onChange={event => setName(event.target.value)} autoFocus /></Field>
    <Field label="Product"><select className={s.select} value={productId} onChange={event => setProductId(event.target.value)}>{products.map(product => <option key={product.id} value={product.id}>{product.name}</option>)}</select></Field>
    <Field label="Description" optional><textarea className={s.textarea} value={description} onChange={event => setDescription(event.target.value)} /></Field>
    <Field label="Area Backlog view ID" optional><input className={s.input} value={backlogId} onChange={event => setBacklogId(event.target.value)} /></Field>
    <Field label="Area Product Owner" optional><select className={s.select} value={ownerId} onChange={event => setOwnerId(event.target.value)}><option value="">Not recorded</option>{units.filter(unit => unit.kind === 'person-role').map(unit => <option key={unit.id} value={unit.id}>{unit.name}</option>)}</select></Field>
  </Dialog>;
}

export function ExperimentDialog({
  open, onClose, onSave, initial, units,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (experiment: ChangeExperiment) => void;
  initial?: ChangeExperiment;
  units: OrgUnit[];
}) {
  const [title, setTitle] = useState('');
  const [hypothesis, setHypothesis] = useState('');
  const [measure, setMeasure] = useState('');
  const [safeToTry, setSafeToTry] = useState('');
  const [status, setStatus] = useState<ChangeExperiment['status']>('proposed');
  const [unitIds, setUnitIds] = useState<string[]>([]);
  useEffect(() => {
    if (!open) return;
    setTitle(initial?.title ?? ''); setHypothesis(initial?.hypothesis ?? ''); setMeasure(initial?.measure ?? '');
    setSafeToTry(initial?.safeToTry ?? ''); setStatus(initial?.status ?? 'proposed'); setUnitIds(initial?.unitIds ?? []);
  }, [open, initial]);
  const save = () => {
    if (![title, hypothesis, measure, safeToTry].every(value => value.trim()) || unitIds.length === 0) return;
    onSave({ id: initial?.id ?? generateId(), title: title.trim(), hypothesis: hypothesis.trim(), measure: measure.trim(), safeToTry: safeToTry.trim(), status, unitIds });
  };
  return <Dialog open={open} title={initial ? 'Edit change experiment' : 'Add change experiment'} onClose={onClose} footer={<><Button variant="ghost" onClick={onClose}>Cancel</Button><Button variant="primary" onClick={save}>Save experiment</Button></>}>
    <Field label="Title"><input className={s.input} value={title} onChange={event => setTitle(event.target.value)} autoFocus /></Field>
    <Field label="Hypothesis"><textarea className={s.textarea} value={hypothesis} onChange={event => setHypothesis(event.target.value)} /></Field>
    <Field label="Units"><select className={s.select} multiple value={unitIds} onChange={event => setUnitIds([...event.target.selectedOptions].map(option => option.value))} style={{ minHeight: 100 }}>{units.filter(unit => ['team','crew','department','platform-group'].includes(unit.kind)).map(unit => <option key={unit.id} value={unit.id}>{unit.name}</option>)}</select></Field>
    <Field label="Measure"><input className={s.input} value={measure} onChange={event => setMeasure(event.target.value)} /></Field>
    <Field label="Safe-to-try boundary"><textarea className={s.textarea} value={safeToTry} onChange={event => setSafeToTry(event.target.value)} /></Field>
    <Field label="Status"><select className={s.select} value={status} onChange={event => setStatus(event.target.value as ChangeExperiment['status'])}><option value="proposed">Proposed</option><option value="running">Running</option><option value="complete">Complete</option></select></Field>
  </Dialog>;
}
