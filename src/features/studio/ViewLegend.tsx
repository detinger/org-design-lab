import React, { useState } from 'react';
import type { StudioView } from '@/domain/organization/projections/views';
import styles from './Studio.module.css';

const EXPLANATIONS: Record<StudioView, string> = {
  'org-chart': 'Formal reporting lines only. A reporting line says who manages whom — not who depends on or works with whom.',
  'team-topologies': 'Teams by purpose and how they interact. Shape and border show the team type; line style shows the interaction mode. Orange arrows are blocking hand-offs ("waits for").',
  architecture: 'Services grouped inside the team that owns them. Blue arrows cross a team boundary with an agreed interaction; red dashed arrows cross one without any — a Conway mismatch.',
  'org-topologies': 'A mandate map: skills run left to right and work runs bottom to top. Current and target placements are kept separate.',
  made: 'MADE links present evidence to a target hypothesis and a safe-to-try change experiment: Map, Assess, Design, Elevate.',
  unfix: 'Bases contain Crews and Forums. The highlighted Governance Crew carries management responsibility; role diamonds show Chief, Captain, or Chair.',
  less: 'Product-level view of the single Product Backlog, Product Owner, common Sprint, feature teams, and optional LeSS Huge Requirement Areas.',
  compare: 'The same canonical units shown through four lenses. Missing mappings remain explicit as insufficient data.',
};

type Item = { label: string; swatch: React.ReactNode };

const box = (bg: string, border: string, extra: React.CSSProperties = {}) => (
  <span className={styles.swatch} style={{ background: `var(${bg})`, borderColor: `var(${border})`, ...extra }} />
);
const line = (color: string, style: 'solid' | 'dashed' | 'dotted', width = 2) => (
  <span className={styles.swatchLine} style={{ borderTop: `${width}px ${style} var(${color})` }} />
);

const ITEMS: Record<StudioView, Item[]> = {
  'org-chart': [
    { label: 'Reports to (manager above)', swatch: line('--border-strong', 'solid') },
  ],
  'team-topologies': [
    { label: 'Stream-aligned', swatch: box('--org-stream-aligned-soft', '--org-stream-aligned', { width: 22 }) },
    { label: 'Platform', swatch: box('--org-platform-soft', '--org-platform', { width: 24, borderRadius: 0 }) },
    { label: 'Enabling', swatch: box('--org-enabling-soft', '--org-enabling', { width: 12, height: 14 }) },
    { label: 'Complicated subsystem', swatch: box('--org-complicated-subsystem-soft', '--org-complicated-subsystem', { clipPath: 'polygon(30% 0,70% 0,100% 30%,100% 70%,70% 100%,30% 100%,0 70%,0 30%)' }) },
    { label: 'No type yet', swatch: box('--bg-elevated', '--border-strong', { borderStyle: 'dashed' }) },
    { label: 'Collaboration', swatch: line('--org-stream-aligned', 'dashed', 3) },
    { label: 'X-as-a-Service (provider → consumer)', swatch: line('--org-platform', 'solid') },
    { label: 'Facilitating', swatch: line('--org-enabling', 'dotted', 3) },
    { label: 'Blocking hand-off', swatch: line('--warning', 'solid') },
  ],
  architecture: [
    { label: 'Service', swatch: box('--bg', '--text-subtle') },
    { label: 'Owning team (container)', swatch: box('--bg-subtle', '--border-strong', { width: 24 }) },
    { label: 'Unowned service', swatch: box('--bg', '--error', { borderStyle: 'dashed' }) },
    { label: 'Same-team dependency', swatch: line('--text-subtle', 'solid') },
    { label: 'Cross-team, supported', swatch: line('--primary', 'solid') },
    { label: 'Cross-team, no interaction', swatch: line('--error', 'dashed') },
  ],
  'org-topologies': [],
  made: [],
  unfix: [
    { label: 'Base (container)', swatch: box('--bg-subtle', '--primary', { width: 24 }) },
    { label: 'Crew', swatch: box('--org-stream-aligned-soft', '--org-stream-aligned') },
    { label: 'Forum', swatch: box('--org-enabling-soft', '--org-enabling', { borderRadius: '50%', borderStyle: 'dashed' }) },
    { label: 'Governance Crew', swatch: box('--bg-elevated', '--warning', { borderWidth: 3 }) },
  ],
  less: [],
  compare: [],
};

const STORAGE_KEY = 'org-design-lab:legend-open';

export function ViewLegend({ view }: { view: StudioView }) {
  const [open, setOpen] = useState(() => {
    try { return localStorage.getItem(STORAGE_KEY) === 'true'; } catch { return false; }
  });
  const onToggle = (e: React.SyntheticEvent<HTMLDetailsElement>) => {
    const next = e.currentTarget.open;
    setOpen(next);
    try { localStorage.setItem(STORAGE_KEY, String(next)); } catch { /* storage unavailable */ }
  };
  return (
    <details className={styles.legend} open={open} onToggle={onToggle}>
      <summary>What am I looking at? (legend)</summary>
      <p>{EXPLANATIONS[view]}</p>
      <ul>
        {ITEMS[view].map(i => <li key={i.label}>{i.swatch}<span>{i.label}</span></li>)}
      </ul>
    </details>
  );
}
