import React, { useState, useEffect } from 'react';
import { Dialog, Field, dialogStyles as s } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import type {
  LessTeamType,
  OrgTopologiesFit,
  OrgTopologiesSkillsLevel,
  OrgTopologiesWorkLevel,
  OrgUnit,
  Product,
  ProductArea,
  TeamTopologiesType,
  UnfixBaseType,
  UnfixCrewType,
  UnfixForumType,
  UnfixRole,
  UnitKind,
} from '@/domain/organization/schema';
import { generateId } from '@/lib/id';

const UNIT_KIND_OPTIONS: { value: UnitKind; label: string }[] = [
  { value: 'organization',     label: 'Organization' },
  { value: 'business-unit',    label: 'Business Unit' },
  { value: 'department',       label: 'Department' },
  { value: 'product-group',    label: 'Product Group' },
  { value: 'team',             label: 'Team' },
  { value: 'crew',             label: 'Crew (unFIX)' },
  { value: 'base',             label: 'Base (unFIX)' },
  { value: 'forum',            label: 'Forum (unFIX)' },
  { value: 'person-role',      label: 'Person / Role' },
  { value: 'ai-agent',         label: 'AI Agent' },
  { value: 'external-partner', label: 'External Partner' },
  { value: 'platform-group',   label: 'Platform Group' },
  { value: 'service',          label: 'Service (software component)' },
];

const TT_OPTIONS: { value: TeamTopologiesType | ''; label: string }[] = [
  { value: '',                    label: 'Not specified' },
  { value: 'stream-aligned',      label: 'Stream-aligned' },
  { value: 'platform',            label: 'Platform' },
  { value: 'enabling',            label: 'Enabling' },
  { value: 'complicated-subsystem', label: 'Complicated Subsystem' },
];

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (unit: OrgUnit) => void;
  initial?: Partial<OrgUnit>;
  /** Candidate structural parents */
  units: OrgUnit[];
  products?: Product[];
  productAreas?: ProductArea[];
  mode?: 'create' | 'edit';
}

interface FormState {
  name: string;
  kind: UnitKind;
  description: string;
  parentId: string;
  headcount: string;
  capacityFte: string;
  purpose: string;
  domain: string;
  ttType: TeamTopologiesType | '';
  ttJustification: string;
  status: OrgUnit['status'];
  loadEnabled: boolean;
  intrinsic: string;
  extraneous: string;
  germane: string;
  loadMethod: string;
  otEnabled: boolean;
  otSkills: string;
  otWork: string;
  otRationale: string;
  otEvidence: string;
  otVersion: string;
  otFit: OrgTopologiesFit;
  otTargetSkills: string;
  otTargetWork: string;
  otTargetRationale: string;
  unfixCrewType: UnfixCrewType | '';
  unfixBaseId: string;
  unfixBaseType: UnfixBaseType | '';
  unfixForumType: UnfixForumType | '';
  unfixRole: UnfixRole | '';
  lessEnabled: boolean;
  lessTeamType: LessTeamType;
  lessProductId: string;
  lessAreaId: string;
  lessRationale: string;
}

function toForm(initial: Partial<OrgUnit>): FormState {
  const load = initial.teamTopologies?.loadEstimate;
  return {
    name:        initial.name ?? '',
    kind:        initial.kind ?? 'team',
    description: initial.description ?? '',
    parentId:    initial.parentId ?? '',
    headcount:   initial.headcount !== undefined ? String(initial.headcount) : '',
    capacityFte: initial.capacityFte !== undefined ? String(initial.capacityFte) : '',
    purpose:     initial.purpose ?? initial.mission ?? '',
    domain:      String(initial.metadata?.['domain'] ?? ''),
    ttType:      initial.teamTopologies?.type ?? '',
    ttJustification: initial.teamTopologies?.justification ?? '',
    status:      initial.status ?? 'current',
    loadEnabled: load !== undefined,
    intrinsic:   String(load?.intrinsic ?? 50),
    extraneous:  String(load?.extraneous ?? 50),
    germane:     String(load?.germane ?? 50),
    loadMethod:  load?.method ?? 'Team self-assessment',
    otEnabled: initial.orgTopologies !== undefined,
    otSkills: String(initial.orgTopologies?.skillsMandate ?? 1),
    otWork: String(initial.orgTopologies?.workMandate ?? 1),
    otRationale: initial.orgTopologies?.rationale ?? '',
    otEvidence: initial.orgTopologies?.evidence.join('\n') ?? '',
    otVersion: initial.orgTopologies?.assessmentVersion ?? '2026-10',
    otFit: initial.orgTopologies?.strategyFit ?? 'unknown',
    otTargetSkills: initial.orgTopologies?.targetSkillsMandate ? String(initial.orgTopologies.targetSkillsMandate) : '',
    otTargetWork: initial.orgTopologies?.targetWorkMandate ? String(initial.orgTopologies.targetWorkMandate) : '',
    otTargetRationale: initial.orgTopologies?.targetRationale ?? '',
    unfixCrewType: initial.unfix?.crewType ?? '',
    unfixBaseId: initial.unfix?.baseId ?? '',
    unfixBaseType: initial.unfix?.baseType ?? '',
    unfixForumType: initial.unfix?.forumType ?? '',
    unfixRole: initial.unfix?.role ?? (initial.unfix?.isCaptain ? 'captain' : ''),
    lessEnabled: initial.less !== undefined,
    lessTeamType: initial.less?.teamType ?? 'feature',
    lessProductId: initial.less?.productId ?? '',
    lessAreaId: initial.less?.requirementAreaId ?? '',
    lessRationale: initial.less?.rationale ?? '',
  };
}

const pct = (v: string) => Math.min(100, Math.max(0, Number(v) || 0));

export function UnitDialog({ open, onClose, onSave, initial = {}, units, products = [], productAreas = [], mode = 'create' }: Props) {
  const [form, setForm] = useState<FormState>(toForm(initial));
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  useEffect(() => {
    if (open) {
      setForm(toForm(initial));
      setErrors({});
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm(prev => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors(prev => ({ ...prev, [key]: undefined }));
  }

  const isService = form.kind === 'service';
  const parentOptions = units.filter(u => u.kind !== 'service' && u.id !== initial.id);
  const bases = units.filter(u => u.kind === 'base' && u.id !== initial.id);
  const teamLike = form.kind === 'team' || form.kind === 'crew' || form.kind === 'department' || form.kind === 'platform-group';
  const lessEligible = form.kind === 'team' || form.kind === 'crew';
  const selectedProductAreas = productAreas.filter(area => area.productId === form.lessProductId);

  function validate(): boolean {
    const errs: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (form.headcount && (isNaN(Number(form.headcount)) || Number(form.headcount) < 0)) {
      errs.headcount = 'Must be a non-negative number';
    }
    if (form.capacityFte && (isNaN(Number(form.capacityFte)) || Number(form.capacityFte) < 0)) {
      errs.capacityFte = 'Must be a non-negative number';
    }
    if (form.otEnabled && !form.otRationale.trim()) errs.otRationale = 'A rationale is required for a mapped cell';
    if (form.lessEnabled && !form.lessProductId) errs.lessProductId = 'Select a product';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSave() {
    if (!validate()) return;
    const metadata = { ...initial.metadata };
    if (isService && form.domain.trim()) metadata['domain'] = form.domain.trim();
    else delete metadata['domain'];

    const unit: OrgUnit = {
      ...initial,
      id: initial.id ?? generateId(),
      kind: form.kind,
      name: form.name.trim(),
      description: form.description.trim() || undefined,
      parentId: isService ? null : form.parentId || null,
      headcount: !isService && form.headcount ? Number(form.headcount) : undefined,
      capacityFte: !isService && form.capacityFte ? Number(form.capacityFte) : undefined,
      purpose: form.purpose.trim() || undefined,
      mission: undefined,
      status: form.status,
      teamTopologies: !isService && form.ttType
        ? {
            type: form.ttType,
            justification: form.ttJustification.trim() || undefined,
            loadEstimate: form.loadEnabled
              ? { intrinsic: pct(form.intrinsic), extraneous: pct(form.extraneous), germane: pct(form.germane), method: form.loadMethod.trim() || 'Team self-assessment' }
              : undefined,
          }
        : undefined,
      orgTopologies: teamLike && form.otEnabled
        ? {
            skillsMandate: Number(form.otSkills) as OrgTopologiesSkillsLevel,
            workMandate: Number(form.otWork) as OrgTopologiesWorkLevel,
            rationale: form.otRationale.trim(),
            evidence: form.otEvidence.split('\n').map(item => item.trim()).filter(Boolean),
            assessmentVersion: form.otVersion.trim() || '2026-10',
            strategyFit: form.otFit,
            targetSkillsMandate: form.otTargetSkills ? Number(form.otTargetSkills) as OrgTopologiesSkillsLevel : undefined,
            targetWorkMandate: form.otTargetWork ? Number(form.otTargetWork) as OrgTopologiesWorkLevel : undefined,
            targetRationale: form.otTargetRationale.trim() || undefined,
          }
        : undefined,
      unfix: form.kind === 'base'
        ? { baseType: form.unfixBaseType || undefined }
        : form.kind === 'crew'
          ? { crewType: form.unfixCrewType || undefined, baseId: form.unfixBaseId || undefined }
          : form.kind === 'forum'
            ? { forumType: form.unfixForumType || undefined, baseId: form.unfixBaseId || undefined }
            : form.kind === 'person-role' && form.unfixRole
              ? { role: form.unfixRole, baseId: form.unfixBaseId || undefined, isCaptain: form.unfixRole === 'captain' }
              : undefined,
      less: lessEligible && form.lessEnabled && form.lessProductId
        ? {
            teamType: form.lessTeamType,
            productId: form.lessProductId,
            requirementAreaId: form.lessAreaId || undefined,
            rationale: form.lessRationale.trim() || undefined,
          }
        : undefined,
      metadata: Object.keys(metadata).length > 0 ? metadata : undefined,
      tags: initial.tags ?? [],
    };
    onSave(unit);
  }

  return (
    <Dialog
      open={open}
      title={mode === 'create' ? 'Add Unit' : 'Edit Unit'}
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={handleSave}>
            {mode === 'create' ? 'Add Unit' : 'Save Changes'}
          </Button>
        </>
      }
    >
      <Field label="Name" error={errors.name}>
        <input
          className={s.input}
          value={form.name}
          onChange={e => set('name', e.target.value)}
          placeholder={isService ? 'e.g. Checkout API' : 'e.g. Platform Engineering'}
          autoFocus
        />
      </Field>

      <div className={s.row}>
        <Field label="Kind">
          <select className={s.select} value={form.kind} onChange={e => set('kind', e.target.value as UnitKind)}>
            {UNIT_KIND_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </Field>
        <Field label="Status">
          <select className={s.select} value={form.status} onChange={e => set('status', e.target.value as OrgUnit['status'])}>
            <option value="current">Current</option>
            <option value="proposed">Proposed</option>
            <option value="retiring">Retiring</option>
          </select>
        </Field>
      </div>

      {isService ? (
        <Field label="Domain" optional>
          <input
            className={s.input}
            value={form.domain}
            onChange={e => set('domain', e.target.value)}
            placeholder="e.g. checkout, payments"
          />
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Used by the cognitive-load proxy: services in different domains are assumed costlier to own together.
            Ownership is set with an "Owns" relation from a team.
          </span>
        </Field>
      ) : (
        <Field label="Reports to (structural parent)" optional>
          <select className={s.select} value={form.parentId} onChange={e => set('parentId', e.target.value)}>
            <option value="">— none (top level) —</option>
            {parentOptions.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </Field>
      )}

      <Field label="Description" optional>
        <textarea
          className={s.textarea}
          value={form.description}
          onChange={e => set('description', e.target.value)}
          placeholder={isService ? 'What does this service do?' : "Brief description of this unit's function"}
        />
      </Field>

      {!isService && (
        <>
          <Field label="Purpose / mission" optional>
            <textarea
              className={s.textarea}
              style={{ minHeight: '54px' }}
              value={form.purpose}
              onChange={e => set('purpose', e.target.value)}
              placeholder="Why does this unit exist?"
            />
          </Field>

          <div className={s.row}>
            <Field label="Headcount" optional error={errors.headcount}>
              <input className={s.input} type="number" min={0} value={form.headcount} onChange={e => set('headcount', e.target.value)} placeholder="0" />
            </Field>
            <Field label="Capacity FTE" optional error={errors.capacityFte}>
              <input className={s.input} type="number" min={0} step={0.5} value={form.capacityFte} onChange={e => set('capacityFte', e.target.value)} placeholder="0" />
            </Field>
          </div>

          <Field label="Team Topologies type" optional>
            <select className={s.select} value={form.ttType} onChange={e => set('ttType', e.target.value as TeamTopologiesType | '')}>
              {TT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </Field>

          {form.ttType && (
            <>
              <Field label="Why this type?" optional>
                <textarea
                  className={s.textarea}
                  style={{ minHeight: '54px' }}
                  value={form.ttJustification}
                  onChange={e => set('ttJustification', e.target.value)}
                  placeholder="e.g. Owns the checkout journey end to end"
                />
              </Field>

              <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13 }}>
                <input type="checkbox" checked={form.loadEnabled} onChange={e => set('loadEnabled', e.target.checked)} />
                Record a cognitive-load self-assessment (0–100, team's own estimate)
              </label>
              {form.loadEnabled && (
                <>
                  <div className={s.row}>
                    <Field label="Intrinsic">
                      <input className={s.input} type="number" min={0} max={100} value={form.intrinsic} onChange={e => set('intrinsic', e.target.value)} />
                    </Field>
                    <Field label="Extraneous">
                      <input className={s.input} type="number" min={0} max={100} value={form.extraneous} onChange={e => set('extraneous', e.target.value)} />
                    </Field>
                    <Field label="Germane">
                      <input className={s.input} type="number" min={0} max={100} value={form.germane} onChange={e => set('germane', e.target.value)} />
                    </Field>
                  </div>
                  <Field label="How was this estimated?">
                    <input className={s.input} value={form.loadMethod} onChange={e => set('loadMethod', e.target.value)} />
                  </Field>
                </>
              )}
            </>
          )}

          {teamLike && (
            <fieldset style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 12, display: 'grid', gap: 10 }}>
              <legend style={{ fontSize: 13, fontWeight: 650, padding: '0 5px' }}>Org Topologies</legend>
              <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13 }}>
                <input type="checkbox" checked={form.otEnabled} onChange={e => set('otEnabled', e.target.checked)} />
                Map this unit (leave off when evidence is insufficient)
              </label>
              {form.otEnabled && (
                <>
                  <div className={s.row}>
                    <Field label="Skills mandate">
                      <select className={s.select} value={form.otSkills} onChange={e => set('otSkills', e.target.value)}>
                        <option value="1">1 · Functional</option><option value="2">2 · Multi-skill</option>
                        <option value="3">3 · End-to-end</option><option value="4">4 · Expanding</option>
                      </select>
                    </Field>
                    <Field label="Work mandate">
                      <select className={s.select} value={form.otWork} onChange={e => set('otWork', e.target.value)}>
                        <option value="1">Tasks</option><option value="2">Capabilities</option>
                        <option value="3">Partial solution</option><option value="4">Whole solution</option>
                      </select>
                    </Field>
                  </div>
                  <Field label="Mapping rationale" error={errors.otRationale}>
                    <textarea className={s.textarea} value={form.otRationale} onChange={e => set('otRationale', e.target.value)} placeholder="Observed skills and work boundaries" />
                  </Field>
                  <Field label="Evidence (one observation per line)" optional>
                    <textarea className={s.textarea} value={form.otEvidence} onChange={e => set('otEvidence', e.target.value)} />
                  </Field>
                  <div className={s.row}>
                    <Field label="Strategy-goal fit">
                      <select className={s.select} value={form.otFit} onChange={e => set('otFit', e.target.value as OrgTopologiesFit)}>
                        <option value="unknown">Unknown</option><option value="aligned">Aligned</option>
                        <option value="partial">Partial</option><option value="misaligned">Misaligned</option>
                      </select>
                    </Field>
                    <Field label="Assessment version">
                      <input className={s.input} value={form.otVersion} onChange={e => set('otVersion', e.target.value)} />
                    </Field>
                  </div>
                  <div className={s.row}>
                    <Field label="Target skills" optional>
                      <select className={s.select} value={form.otTargetSkills} onChange={e => set('otTargetSkills', e.target.value)}>
                        <option value="">Not set</option><option value="1">1 · Functional</option><option value="2">2 · Multi-skill</option><option value="3">3 · End-to-end</option><option value="4">4 · Expanding</option>
                      </select>
                    </Field>
                    <Field label="Target work" optional>
                      <select className={s.select} value={form.otTargetWork} onChange={e => set('otTargetWork', e.target.value)}>
                        <option value="">Not set</option><option value="1">Tasks</option><option value="2">Capabilities</option><option value="3">Partial solution</option><option value="4">Whole solution</option>
                      </select>
                    </Field>
                  </div>
                  {(form.otTargetSkills || form.otTargetWork) && (
                    <Field label="Target rationale" optional><textarea className={s.textarea} value={form.otTargetRationale} onChange={e => set('otTargetRationale', e.target.value)} /></Field>
                  )}
                </>
              )}
            </fieldset>
          )}

          {(form.kind === 'base' || form.kind === 'crew' || form.kind === 'forum' || form.kind === 'person-role') && (
            <fieldset style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 12, display: 'grid', gap: 10 }}>
              <legend style={{ fontSize: 13, fontWeight: 650, padding: '0 5px' }}>unFIX</legend>
              {form.kind === 'base' && <Field label="Base type" optional><select className={s.select} value={form.unfixBaseType} onChange={e => set('unfixBaseType', e.target.value as UnfixBaseType | '')}><option value="">Not specified</option><option value="fully-integrated">Fully Integrated</option><option value="strongly-aligned">Strongly Aligned</option><option value="loosely-aligned">Loosely Aligned</option><option value="fully-segregated">Fully Segregated</option></select></Field>}
              {form.kind === 'crew' && <Field label="Crew type" optional><select className={s.select} value={form.unfixCrewType} onChange={e => set('unfixCrewType', e.target.value as UnfixCrewType | '')}><option value="">Not specified</option>{['value-stream','platform','capability','facilitation','experience','partnership','governance'].map(value => <option key={value} value={value}>{value}</option>)}</select></Field>}
              {form.kind === 'forum' && <Field label="Forum type" optional><select className={s.select} value={form.unfixForumType} onChange={e => set('unfixForumType', e.target.value as UnfixForumType | '')}><option value="">Not specified</option>{['business-model','channel','customer-journey','functional','market','organizational','product','regional','seasonal','technological'].map(value => <option key={value} value={value}>{value}</option>)}</select></Field>}
              {form.kind === 'person-role' && <Field label="Role" optional><select className={s.select} value={form.unfixRole} onChange={e => set('unfixRole', e.target.value as UnfixRole | '')}><option value="">Not specified</option><option value="chief">Chief</option><option value="captain">Captain</option><option value="chair">Chair</option></select></Field>}
              {form.kind !== 'base' && <Field label="Base" optional><select className={s.select} value={form.unfixBaseId} onChange={e => set('unfixBaseId', e.target.value)}><option value="">Not assigned</option>{bases.map(base => <option key={base.id} value={base.id}>{base.name}</option>)}</select></Field>}
            </fieldset>
          )}

          {lessEligible && products.length > 0 && (
            <fieldset style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 12, display: 'grid', gap: 10 }}>
              <legend style={{ fontSize: 13, fontWeight: 650, padding: '0 5px' }}>LeSS</legend>
              <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13 }}><input type="checkbox" checked={form.lessEnabled} onChange={e => set('lessEnabled', e.target.checked)} />Map this team to a product</label>
              {form.lessEnabled && <>
                <div className={s.row}>
                  <Field label="Team type"><select className={s.select} value={form.lessTeamType} onChange={e => set('lessTeamType', e.target.value as LessTeamType)}><option value="feature">Feature team</option><option value="component">Component team</option></select></Field>
                  <Field label="Product" error={errors.lessProductId}><select className={s.select} value={form.lessProductId} onChange={e => { set('lessProductId', e.target.value); set('lessAreaId', ''); }}><option value="">Select product</option>{products.map(product => <option key={product.id} value={product.id}>{product.name}</option>)}</select></Field>
                </div>
                {selectedProductAreas.length > 0 && <Field label="Requirement Area (LeSS Huge)" optional><select className={s.select} value={form.lessAreaId} onChange={e => set('lessAreaId', e.target.value)}><option value="">Product level</option>{selectedProductAreas.map(area => <option key={area.id} value={area.id}>{area.name}</option>)}</select></Field>}
                <Field label="Mapping rationale" optional><textarea className={s.textarea} value={form.lessRationale} onChange={e => set('lessRationale', e.target.value)} /></Field>
              </>}
            </fieldset>
          )}
        </>
      )}
    </Dialog>
  );
}
