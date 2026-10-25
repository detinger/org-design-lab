import React, { useState, useEffect } from 'react';
import { Dialog, Field, dialogStyles as s } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import type { OrgRelation, RelationKind, OrgUnit } from '@/domain/organization/schema';
import { interactionModeOf } from '@/domain/organization/topology';
import { generateId } from '@/lib/id';

const RELATION_KINDS: { value: RelationKind; label: string; description: string }[] = [
  { value: 'depends-on',         label: 'Depends on',         description: 'Service → service: technical dependency. Team → team: a blocking hand-off (the source waits for the target).' },
  { value: 'provides-service',   label: 'Provides service (X-as-a-Service)', description: 'Team Topologies X-as-a-Service: provider → consumer, with a clear contract and little ongoing coordination.' },
  { value: 'collaborates-with',  label: 'Collaborates with (Collaboration)',  description: 'Team Topologies collaboration: joint, high-bandwidth work — usually time-bounded.' },
  { value: 'facilitates',        label: 'Facilitates (Facilitating)',        description: 'Team Topologies facilitating: helping another team build a capability, then stepping back.' },
  { value: 'uses-technology',    label: 'Uses technology',    description: 'Shared platform or tool' },
  { value: 'shares-information', label: 'Shares information', description: 'Information flow' },
  { value: 'makes-decision-for', label: 'Makes decision for', description: 'Authority / governance' },
  { value: 'owns',               label: 'Owns',               description: 'Team → service: this team is accountable for the service.' },
  { value: 'member-of',          label: 'Member of',          description: 'Role membership in a team or forum' },
  { value: 'supports',           label: 'Supports',           description: 'Support or operational assistance' },
  { value: 'reports-to',         label: 'Reports to',         description: 'Formal reporting line (hierarchy)' },
];

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (relation: OrgRelation) => void;
  initial?: Partial<OrgRelation>;
  units: OrgUnit[];
  preselectedSourceId?: string;
  mode?: 'create' | 'edit';
}

interface FormState {
  sourceId: string;
  targetId: string;
  kind: RelationKind;
  label: string;
  direction: OrgRelation['direction'];
  context: string;
  activeUntil: string;
}

function toForm(initial: Partial<OrgRelation>, preselectedSourceId?: string): FormState {
  return {
    sourceId:  initial.sourceId ?? preselectedSourceId ?? '',
    targetId:  initial.targetId ?? '',
    kind:      initial.kind ?? 'depends-on',
    label:     initial.label ?? '',
    direction: initial.direction ?? 'directed',
    context:   initial.context ?? '',
    activeUntil: initial.activeUntil ?? '',
  };
}

export function RelationDialog({ open, onClose, onSave, initial = {}, units, preselectedSourceId, mode = 'create' }: Props) {
  const [form, setForm] = useState<FormState>(toForm(initial, preselectedSourceId));
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  useEffect(() => {
    if (open) {
      setForm(toForm(initial, preselectedSourceId));
      setErrors({});
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm(prev => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors(prev => ({ ...prev, [key]: undefined }));
  }

  // Auto-set direction for undirected kinds
  function setKind(k: RelationKind) {
    const isUndirected = k === 'collaborates-with' || k === 'member-of';
    setForm(prev => ({ ...prev, kind: k, direction: isUndirected ? 'undirected' : 'directed' }));
  }

  function validate(): boolean {
    const errs: Partial<Record<keyof FormState, string>> = {};
    if (!form.sourceId) errs.sourceId = 'Select a source unit';
    if (!form.targetId) errs.targetId = 'Select a target unit';
    if (form.sourceId === form.targetId && form.sourceId) errs.targetId = 'Source and target must differ';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSave() {
    if (!validate()) return;
    const draft: OrgRelation = {
      ...initial,
      id:        initial.id ?? generateId(),
      kind:      form.kind,
      sourceId:  form.sourceId,
      targetId:  form.targetId,
      label:     form.label.trim() || undefined,
      direction: form.direction,
      context:   form.context.trim() || undefined,
      interactionMode: undefined,
    };
    const mode = interactionModeOf(draft);
    const relation: OrgRelation = {
      ...draft,
      interactionMode: mode,
      activeUntil: mode && form.activeUntil ? form.activeUntil : undefined,
    };
    onSave(relation);
  }

  const kindMeta = RELATION_KINDS.find(r => r.value === form.kind);
  const isInteraction = form.kind === 'collaborates-with' || form.kind === 'provides-service' || form.kind === 'facilitates';

  return (
    <Dialog
      open={open}
      title={mode === 'create' ? 'Add Relation' : 'Edit Relation'}
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={handleSave}>
            {mode === 'create' ? 'Add Relation' : 'Save Changes'}
          </Button>
        </>
      }
    >
      <Field label="Relation type">
        <select className={s.select} value={form.kind} onChange={e => setKind(e.target.value as RelationKind)}>
          {RELATION_KINDS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
        </select>
        {kindMeta && (
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
            {kindMeta.description}
          </span>
        )}
      </Field>

      <div className={s.row}>
        <Field label="From (source)" error={errors.sourceId}>
          <select className={s.select} value={form.sourceId} onChange={e => set('sourceId', e.target.value)}>
            <option value="">Select unit…</option>
            {units.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </Field>
        <Field label="To (target)" error={errors.targetId}>
          <select className={s.select} value={form.targetId} onChange={e => set('targetId', e.target.value)}>
            <option value="">Select unit…</option>
            {units.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </Field>
      </div>

      <div className={s.row}>
        <Field label="Label" optional>
          <input
            className={s.input}
            value={form.label}
            onChange={e => set('label', e.target.value)}
            placeholder="e.g. API auth"
          />
        </Field>
        <Field label="Direction">
          <select className={s.select} value={form.direction} onChange={e => set('direction', e.target.value as OrgRelation['direction'])}>
            <option value="directed">Directed (→)</option>
            <option value="undirected">Undirected (—)</option>
          </select>
        </Field>
      </div>

      <Field label={form.kind === 'provides-service' ? 'Service contract' : 'Context / purpose'} optional>
        <textarea
          className={s.textarea}
          style={{ minHeight: '54px' }}
          value={form.context}
          onChange={e => set('context', e.target.value)}
          placeholder={form.kind === 'provides-service' ? 'What is offered, how to consume it, expected service level' : 'Why does this relation exist?'}
        />
      </Field>

      {isInteraction && (
        <Field label="Active until" optional>
          <input className={s.input} type="date" value={form.activeUntil} onChange={e => set('activeUntil', e.target.value)} />
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
            Interaction modes are expected to change over time; collaboration in particular is usually time-bounded.
          </span>
        </Field>
      )}
    </Dialog>
  );
}
