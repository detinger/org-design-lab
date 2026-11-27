import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { Scenario } from '@/domain/studio/model';

/**
 * Accountabilities × units. Exactly one owner per row is the usual goal: no owner is a gap, several owners an
 * overlap. Columns are the teams and roles first, then groups, so the matrix reads like the org chart.
 */
export function AccountabilityMatrix({ scenario, onToggle, onAdd, onRename, onRemove }: {
  scenario: Scenario;
  onToggle: (accountabilityId: string, unitId: string) => void;
  onAdd: (name: string) => void;
  onRename: (id: string, name: string) => void;
  onRemove: (id: string) => void;
}) {
  const [draft, setDraft] = useState('');
  const order = { team: 0, role: 1, group: 2 } as const;
  const columns = [...scenario.units].sort((a, b) => order[a.kind] - order[b.kind]);

  return (
    <div className="st-matrix-wrap">
      <p className="st-hint" style={{ maxWidth: '72ch' }}>
        Who is accountable for each outcome? One owner per row is the usual goal: <b>no owner</b> means it happens by goodwill,
        <b> several owners</b> usually means nobody can decide alone. Responsibilities can be shared; accountability rarely should be.
        See <Link to="/encyclopedia/decision-rights-raci">decision rights and RACI</Link>.
      </p>
      <div className="st-matrix-scroll" tabIndex={0} role="region" aria-label="Accountability matrix">
        <table className="st-matrix">
          <thead>
            <tr>
              <th scope="col" className="st-matrix-corner">Accountability</th>
              <th scope="col">Status</th>
              {columns.map(u => <th key={u.id} scope="col" className="st-matrix-unit"><span>{u.name}</span></th>)}
              <th scope="col"><span className="sr-only">Remove</span></th>
            </tr>
          </thead>
          <tbody>
            {scenario.accountabilities.map(a => {
              const status = a.ownerIds.length === 0 ? 'gap' : a.ownerIds.length > 1 ? 'overlap' : 'clear';
              return (
                <tr key={a.id} className={`is-${status}`}>
                  <th scope="row">
                    <input
                      className="st-matrix-name"
                      defaultValue={a.name}
                      aria-label="Accountability name"
                      onBlur={e => { const v = e.target.value.trim(); if (v && v !== a.name) onRename(a.id, v); }}
                      onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
                    />
                  </th>
                  <td><span className={`st-badge is-${status}`}>{status === 'gap' ? 'No owner' : status === 'overlap' ? `${a.ownerIds.length} owners` : 'Clear'}</span></td>
                  {columns.map(u => (
                    <td key={u.id} className="st-matrix-cell">
                      <input
                        type="checkbox"
                        checked={a.ownerIds.includes(u.id)}
                        onChange={() => onToggle(a.id, u.id)}
                        aria-label={`${u.name} is accountable for ${a.name}`}
                      />
                    </td>
                  ))}
                  <td><Button size="sm" variant="ghost" aria-label={`Remove ${a.name}`} onClick={() => onRemove(a.id)}><Trash2 size={13} aria-hidden="true" /></Button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <form className="st-row st-add-acc" onSubmit={e => { e.preventDefault(); if (draft.trim()) { onAdd(draft); setDraft(''); } }}>
        <label className="st-field" style={{ flex: 1, maxWidth: 420 }}>
          <span>New accountability</span>
          <input value={draft} onChange={e => setDraft(e.target.value)} placeholder="e.g. Customer data quality" />
        </label>
        <Button size="sm" type="submit" disabled={!draft.trim()}><Plus size={13} aria-hidden="true" />Add</Button>
      </form>
    </div>
  );
}
