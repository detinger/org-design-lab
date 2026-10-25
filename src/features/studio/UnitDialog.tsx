import React, { useState, useEffect } from 'react';
import { Dialog, Field, dialogStyles as s } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import type { OrgUnit, UnitKind, TeamTopologiesType } from '@/domain/organization/schema';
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
  };
}

const pct = (v: string) => Math.min(100, Math.max(0, Number(v) || 0));

export function UnitDialog({ open, onClose, onSave, initial = {}, units, mode = 'create' }: Props) {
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

  function validate(): boolean {
    const errs: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (form.headcount && (isNaN(Number(form.headcount)) || Number(form.headcount) < 0)) {
      errs.headcount = 'Must be a non-negative number';
    }
    if (form.capacityFte && (isNaN(Number(form.capacityFte)) || Number(form.capacityFte) < 0)) {
      errs.capacityFte = 'Must be a non-negative number';
    }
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
        </>
      )}
    </Dialog>
  );
}
