import React, { useEffect, useMemo, useRef, useState } from 'react';
import cytoscape, { type Core } from 'cytoscape';
import { Link } from 'react-router-dom';
import { ALL_ARTICLES, ARTICLE_BY_ID } from '@/data/encyclopedia';
import type { ConceptCategory } from '@/domain/encyclopedia/schema';

const colors: Record<ConceptCategory, string> = {
  classic: '#6b7280', human: '#b7791f', systems: '#3987e5', strategy: '#d95926', agile: '#199e70',
  'it-operations': '#2475b9', 'org-design': '#8b5cf6', culture: '#c47c17', governance: '#64748b', measurement: '#0f8b8d', ai: '#c026d3',
};

export default function ConceptGraph({ focusId }: { focusId?: string }) {
  const container = useRef<HTMLDivElement>(null);
  const cyRef = useRef<Core | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(() => (focusId && ARTICLE_BY_ID.has(focusId) ? focusId : null));
  const [query, setQuery] = useState('');
  const selected = selectedId ? ARTICLE_BY_ID.get(selectedId) : undefined;
  const edges = useMemo(() => {
    const seen = new Set<string>();
    return ALL_ARTICLES.flatMap(article => article.linkedConceptIds.flatMap(target => {
      const key = [article.id, target].sort().join('::');
      if (seen.has(key)) return [];
      seen.add(key);
      return [{ data: { id: key, source: article.id, target } }];
    }));
  }, []);

  useEffect(() => {
    if (!container.current) return;
    const cy = cytoscape({
      container: container.current,
      elements: [
        ...ALL_ARTICLES.map(article => ({ data: { id: article.id, label: article.title, category: article.category, color: colors[article.category] } })),
        ...edges,
      ],
      style: [
        { selector: 'node', style: { label: 'data(label)', 'font-size': 9, 'text-wrap': 'wrap', 'text-max-width': '88px', color: '#d7dee8', 'text-background-color': '#111827', 'text-background-opacity': 0.72, 'text-background-padding': '2px', 'background-color': 'data(color)', width: 20, height: 20, 'border-width': 1, 'border-color': '#fff' } },
        { selector: 'edge', style: { width: 1, 'line-color': '#64748b', opacity: 0.42, 'curve-style': 'bezier' } },
        { selector: '.selected', style: { width: 32, height: 32, 'border-width': 4, 'border-color': '#f59e0b', 'z-index': 10 } },
        { selector: '.dim', style: { opacity: 0.08 } },
      ],
      layout: { name: 'cose', animate: false, randomize: false, nodeRepulsion: () => 12000, idealEdgeLength: () => 80, padding: 24 },
      minZoom: 0.25,
      maxZoom: 3,
    });
    cy.on('tap', 'node', event => setSelectedId(event.target.id()));
    cy.on('tap', event => { if (event.target === cy) setSelectedId(null); });
    cyRef.current = cy;
    // Apply an initial focus (from `?focus=`) once the graph exists
    if (focusId && ARTICLE_BY_ID.has(focusId)) {
      const node = cy.getElementById(focusId);
      node.addClass('selected');
      cy.elements().not(node.union(node.neighborhood())).addClass('dim');
      cy.center(node);
    }
    return () => { cy.destroy(); cyRef.current = null; };
  }, [edges]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;
    cy.elements().removeClass('selected dim');
    if (selectedId) {
      const node = cy.getElementById(selectedId);
      node.addClass('selected');
      cy.elements().not(node.union(node.neighborhood())).addClass('dim');
      cy.animate({ center: { eles: node }, duration: 180 });
    }
  }, [selectedId]);

  const search = () => {
    const normalized = query.trim().toLowerCase();
    const found = ALL_ARTICLES.find(article => article.title.toLowerCase().includes(normalized) || article.id.includes(normalized));
    if (found) setSelectedId(found.id);
  };

  return (
    <div>
      <p style={{ color: 'var(--text-muted)', maxWidth: '70ch' }}>All {ALL_ARTICLES.length} encyclopedia entries and their curated concept links. Select a node to isolate its immediate neighborhood; use the table for a keyboard-accessible alternative.</p>
      <form onSubmit={event => { event.preventDefault(); search(); }} style={{ display: 'flex', gap: 8, marginBottom: 12, maxWidth: 480 }}>
        <label className="sr-only" htmlFor="graph-search">Find concept in graph</label>
        <input id="graph-search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Find a concept…" style={{ flex: 1, border: '1px solid var(--border)', borderRadius: 6, padding: '7px 10px', background: 'var(--bg-elevated)', color: 'var(--text)' }} />
        <button type="submit" style={{ border: '1px solid var(--border)', borderRadius: 6, padding: '7px 12px', background: 'var(--bg-elevated)', color: 'var(--text)', cursor: 'pointer' }}>Find</button>
        {selectedId && <button type="button" onClick={() => setSelectedId(null)} style={{ border: 0, background: 'transparent', color: 'var(--primary)', cursor: 'pointer' }}>Reset</button>}
      </form>
      <div ref={container} role="img" aria-label={`Concept graph with ${ALL_ARTICLES.length} concepts and ${edges.length} relationships`} style={{ height: 580, border: '1px solid var(--border)', borderRadius: 8, background: '#111827' }} />
      {selected && <div style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 12, marginTop: 12 }}><strong>{selected.title}</strong><p style={{ color: 'var(--text-muted)', margin: '4px 0 6px' }}>{selected.summary}</p><Link to={`/encyclopedia/${selected.id}`}>Open article</Link> · <span style={{ color: 'var(--text-subtle)' }}>{selected.linkedConceptIds.length} linked concepts</span></div>}
      <details style={{ marginTop: 14 }}><summary style={{ cursor: 'pointer', fontWeight: 600 }}>Accessible concept relationship table</summary>
        <div style={{ overflowX: 'auto', marginTop: 8 }}><table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}><thead><tr><th style={{ textAlign: 'left', padding: 6 }}>Concept</th><th style={{ textAlign: 'left', padding: 6 }}>Category</th><th style={{ textAlign: 'left', padding: 6 }}>Linked concepts</th></tr></thead><tbody>
          {ALL_ARTICLES.map(article => <tr key={article.id}><th scope="row" style={{ textAlign: 'left', padding: 6, borderTop: '1px solid var(--border)' }}><Link to={`/encyclopedia/${article.id}`}>{article.title}</Link></th><td style={{ padding: 6, borderTop: '1px solid var(--border)' }}>{article.category}</td><td style={{ padding: 6, borderTop: '1px solid var(--border)' }}>{article.linkedConceptIds.map(id => ARTICLE_BY_ID.get(id)?.title ?? id).join(', ')}</td></tr>)}
        </tbody></table></div>
      </details>
    </div>
  );
}
