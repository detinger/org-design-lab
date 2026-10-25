import React from 'react';
import type { ViewGraph } from '@/domain/organization/projections/views';
import styles from './Studio.module.css';

/** Keyboard- and screen-reader-accessible alternative to the canvas for the current view. */
export function GraphTable({ graph, selectedId, onSelect }: { graph: ViewGraph; selectedId: string | null; onSelect: (id: string) => void }) {
  const label = (id: string) => graph.nodes.find(n => n.id === id)?.label ?? id;
  return (
    <div className={styles.graphTable}>
      <table className={styles.dataTable}>
        <caption>Elements ({graph.nodes.length})</caption>
        <thead><tr><th scope="col">Name</th><th scope="col">Kind</th><th scope="col">Type</th><th scope="col">Inside</th><th scope="col">Flags</th></tr></thead>
        <tbody>
          {graph.nodes.map(n => (
            <tr key={n.id} aria-selected={n.id === selectedId}>
              <td><button type="button" className={styles.linkButton} onClick={() => onSelect(n.id)}>{n.label}</button></td>
              <td>{n.kind}</td>
              <td>{n.ttType ?? '—'}</td>
              <td>{n.parent ? label(n.parent) : '—'}</td>
              <td>{n.classes.filter(c => c !== 'container').join(', ') || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <table className={styles.dataTable}>
        <caption>Connections ({graph.edges.length})</caption>
        <thead><tr><th scope="col">From</th><th scope="col">Relation</th><th scope="col">To</th><th scope="col">Flags</th></tr></thead>
        <tbody>
          {graph.edges.map(e => (
            <tr key={e.id} aria-selected={e.id === selectedId}>
              <td>{label(e.source)}</td>
              <td><button type="button" className={styles.linkButton} onClick={() => onSelect(e.id)}>{e.label || e.kind}</button></td>
              <td>{label(e.target)}</td>
              <td>{e.classes.join(', ') || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
