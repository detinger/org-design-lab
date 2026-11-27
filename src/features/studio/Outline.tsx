import React from 'react';
import { TEAM_TYPE_LABEL, UNIT_KIND_LABEL, totalHeadcount, type Scenario, type Unit } from '@/domain/studio/model';
import type { Selection } from './OrgChart';

/** The organisation as an indented list: the keyboard and screen-reader way into the chart. */
export function Outline({ scenario, selection, onSelect }: { scenario: Scenario; selection: Selection; onSelect: (s: Selection) => void }) {
  const kids = (id: string) => scenario.units.filter(u => u.parentId === id);
  const root = scenario.units.find(u => u.parentId === null);
  const waits = (id: string) => scenario.dependencies.filter(d => d.from === id && d.kind === 'waits-for').map(d => scenario.units.find(u => u.id === d.to)?.name).filter(Boolean);

  const render = (u: Unit, depth: number): React.ReactNode => (
    <li key={u.id}>
      <button
        type="button"
        className={`st-outline-row${selection?.type === 'unit' && selection.id === u.id ? ' is-selected' : ''}`}
        style={{ paddingLeft: 10 + depth * 18 }}
        aria-current={selection?.type === 'unit' && selection.id === u.id ? 'true' : undefined}
        onClick={() => onSelect({ type: 'unit', id: u.id })}
      >
        <strong>{u.name}</strong>
        <span>{u.teamType ? TEAM_TYPE_LABEL[u.teamType] : UNIT_KIND_LABEL[u.kind]} · {totalHeadcount(scenario, u.id)} people{waits(u.id).length ? ` · waits for ${waits(u.id).join(', ')}` : ''}</span>
      </button>
      {kids(u.id).length > 0 && <ul>{kids(u.id).map(k => render(k, depth + 1))}</ul>}
    </li>
  );

  return root ? <ul className="st-outline" aria-label="Organisation outline">{render(root, 0)}</ul> : null;
}
