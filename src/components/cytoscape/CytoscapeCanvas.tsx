import React, { useEffect, useRef } from 'react';
import cytoscape, { type Core, type ElementDefinition } from 'cytoscape';
// @ts-expect-error — no types for cytoscape-dagre
import dagre from 'cytoscape-dagre';

import type { ViewGraph, ViewLayout } from '@/domain/organization/projections/views';
import styles from './CytoscapeCanvas.module.css';

try {
  cytoscape.use(dagre as Parameters<typeof cytoscape.use>[0]);
} catch {
  // already registered
}

type Style = Record<string, string | number>;
type Positions = Record<string, { x: number; y: number }>;

/**
 * Cytoscape cannot read CSS custom properties, so `var(--token)` values are resolved
 * against the document root each time the stylesheet is (re)built — e.g. on theme change.
 */
function resolveTokens(style: Style): Style {
  const root = getComputedStyle(document.documentElement);
  const out: Style = {};
  for (const [k, v] of Object.entries(style)) {
    out[k] = typeof v === 'string'
      ? v.replace(/var\((--[a-z0-9-]+)\)/g, (_, name: string) => root.getPropertyValue(name).trim() || '#888')
      : v;
  }
  return out;
}

const TT_STYLE: Record<string, Style> = {
  // Shapes follow the Team Topologies convention loosely, so type is not conveyed by colour alone
  'stream-aligned': { shape: 'round-rectangle', width: 150, height: 44, 'background-color': 'var(--org-stream-aligned-soft)', 'border-color': 'var(--org-stream-aligned)' },
  platform: { shape: 'rectangle', width: 170, height: 40, 'background-color': 'var(--org-platform-soft)', 'border-color': 'var(--org-platform)' },
  enabling: { shape: 'round-rectangle', width: 130, height: 76, 'background-color': 'var(--org-enabling-soft)', 'border-color': 'var(--org-enabling)' },
  'complicated-subsystem': { shape: 'octagon', width: 130, height: 64, 'background-color': 'var(--org-complicated-subsystem-soft)', 'border-color': 'var(--org-complicated-subsystem)' },
};

function buildStylesheet(): Array<{ selector: string; style: Style }> {
  const rules: Array<{ selector: string; style: Style }> = [
    {
      selector: 'node',
      style: {
        label: 'data(label)',
        'text-valign': 'center',
        'text-halign': 'center',
        'font-size': 13,
        'font-family': 'system-ui, sans-serif',
        color: 'var(--text)',
        'background-color': 'var(--bg-elevated)',
        'border-width': 1.5,
        'border-color': 'var(--border-strong)',
        width: 140,
        height: 40,
        shape: 'round-rectangle',
        'text-wrap': 'wrap',
        'text-max-width': '128px',
      },
    },
    { selector: 'node[kind = "organization"]', style: { 'font-weight': 'bold', 'background-color': 'var(--bg-subtle)' } },
    { selector: 'node[kind = "department"], node[kind = "business-unit"]', style: { 'font-weight': 'bold', 'background-color': 'var(--bg-subtle)' } },
    {
      selector: 'node[kind = "service"]',
      style: { shape: 'cut-rectangle', width: 120, height: 32, 'font-size': 10, 'background-color': 'var(--bg)', 'border-color': 'var(--text-subtle)' },
    },
    ...Object.entries(TT_STYLE).map(([tt, style]) => ({ selector: `node[ttType = "${tt}"]`, style: { ...style, 'border-width': 2 } })),
    { selector: 'node.untyped', style: { 'border-style': 'dashed' } },
    { selector: 'node.proposed', style: { 'border-style': 'dashed', 'border-color': 'var(--org-proposed)' } },
    { selector: 'node.retiring', style: { opacity: 0.55 } },
    { selector: 'node.unowned', style: { 'border-color': 'var(--error)', 'border-width': 2.5, 'border-style': 'dashed' } },
    { selector: 'node.shared', style: { 'border-color': 'var(--warning)', 'border-width': 2.5 } },
    { selector: 'node.unfix-base', style: { 'background-color': 'var(--bg-subtle)', 'border-color': 'var(--primary)', 'border-width': 2 } },
    { selector: 'node[kind = "crew"]', style: { shape: 'round-rectangle', 'background-color': 'var(--org-stream-aligned-soft)', 'border-color': 'var(--org-stream-aligned)' } },
    { selector: 'node.unfix-forum', style: { shape: 'ellipse', 'background-color': 'var(--org-enabling-soft)', 'border-color': 'var(--org-enabling)', 'border-style': 'dashed' } },
    { selector: 'node.unfix-governance', style: { 'border-width': 3, 'border-color': 'var(--warning)' } },
    { selector: 'node.unfix-chief, node.unfix-captain, node.unfix-chair', style: { shape: 'diamond', width: 92, height: 58, 'font-size': 10 } },
    {
      selector: 'node.container',
      style: {
        shape: 'round-rectangle',
        'text-valign': 'top',
        'text-halign': 'center',
        'font-weight': 'bold',
        'font-size': 12,
        'text-margin-y': -4,
        padding: '14px',
        'background-opacity': 0.55,
      },
    },
    { selector: 'node.selected', style: { 'border-width': 4, 'border-color': 'var(--primary)', 'border-style': 'solid' } },
    {
      selector: 'edge',
      style: {
        width: 1.5,
        'line-color': 'var(--text-subtle)',
        'target-arrow-color': 'var(--text-subtle)',
        'target-arrow-shape': 'triangle',
        'curve-style': 'bezier',
        label: 'data(label)',
        'font-size': 10,
        color: 'var(--text-muted)',
        'text-background-color': 'var(--canvas-bg)',
        'text-background-opacity': 1,
        'text-background-padding': '2px',
        'text-rotation': 'autorotate',
      },
    },
    { selector: 'edge[kind = "reports-to"]', style: { 'curve-style': 'taxi', 'taxi-direction': 'downward', 'target-arrow-shape': 'none', 'line-color': 'var(--border-strong)' } },
    { selector: 'edge[kind = "collaboration"]', style: { 'line-style': 'dashed', width: 3, 'target-arrow-shape': 'none', 'line-color': 'var(--org-stream-aligned)' } },
    { selector: 'edge[kind = "x-as-a-service"]', style: { width: 2, 'line-color': 'var(--org-platform)', 'target-arrow-color': 'var(--org-platform)', 'target-arrow-shape': 'triangle-tee' } },
    { selector: 'edge[kind = "facilitating"]', style: { 'line-style': 'dotted', width: 2.5, 'line-color': 'var(--org-enabling)', 'target-arrow-color': 'var(--org-enabling)', 'target-arrow-shape': 'vee' } },
    { selector: 'edge[kind = "blocking"]', style: { width: 2, 'line-color': 'var(--warning)', 'target-arrow-color': 'var(--warning)' } },
    { selector: 'edge.open-ended', style: { 'line-color': 'var(--warning)' } },
    { selector: 'edge.cross-team', style: { 'line-color': 'var(--primary)', 'target-arrow-color': 'var(--primary)', width: 2 } },
    { selector: 'edge.mismatch', style: { 'line-color': 'var(--error)', 'target-arrow-color': 'var(--error)', 'line-style': 'dashed', width: 2.5, color: 'var(--error)' } },
    { selector: 'edge.selected', style: { width: 4, 'line-color': 'var(--primary)', 'target-arrow-color': 'var(--primary)' } },
  ];
  return rules.map(r => ({ selector: r.selector, style: resolveTokens(r.style) }));
}

function toElements(graph: ViewGraph): ElementDefinition[] {
  return [
    ...graph.nodes.map(n => ({
      data: { id: n.id, label: n.label, kind: n.kind, ttType: n.ttType ?? '', ...(n.parent ? { parent: n.parent } : {}) },
      classes: n.classes.join(' '),
    })),
    ...graph.edges.map(e => ({
      data: { id: e.id, source: e.source, target: e.target, kind: e.kind, label: e.label },
      classes: e.classes.join(' '),
    })),
  ];
}

export interface CanvasHandle {
  exportPng: () => string | null;
}

interface Props {
  graph: ViewGraph;
  selectedId: string | null;
  layout: ViewLayout;
  /** Saved manual positions for this view; used when they cover every node */
  positions?: Positions;
  onSelect?: (id: string | null) => void;
  onNodesMoved?: (positions: Positions) => void;
  handleRef?: React.MutableRefObject<CanvasHandle | null>;
  ariaLabel: string;
  className?: string;
}

export function CytoscapeCanvas({ graph, selectedId, layout, positions, onSelect, onNodesMoved, handleRef, ariaLabel, className }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<Core | null>(null);
  const structureKey = useRef('');
  const callbacks = useRef({ onSelect, onNodesMoved });
  callbacks.current = { onSelect, onNodesMoved };

  useEffect(() => {
    if (!containerRef.current) return;
    const cy = cytoscape({
      container: containerRef.current,
      elements: [],
      style: buildStylesheet() as unknown as cytoscape.StylesheetCSS[],
      layout: { name: 'preset' },
      boxSelectionEnabled: false,
      minZoom: 0.2,
      maxZoom: 3,
    });
    cy.on('tap', 'node, edge', evt => callbacks.current.onSelect?.(evt.target.id() as string));
    cy.on('tap', evt => { if (evt.target === cy) callbacks.current.onSelect?.(null); });
    cy.on('dragfree', 'node', evt => {
      const moved: Positions = {};
      // Moving a compound moves its children too
      evt.target.union(evt.target.descendants()).forEach((n: cytoscape.NodeSingular) => {
        if (n.isParent()) return;
        moved[n.id()] = { x: Math.round(n.position('x')), y: Math.round(n.position('y')) };
      });
      callbacks.current.onNodesMoved?.(moved);
    });
    cyRef.current = cy;

    // Re-resolve colours when the theme attribute changes
    const observer = new MutationObserver(() => {
      cy.style(buildStylesheet() as unknown as cytoscape.StylesheetCSS[]);
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    if (handleRef) {
      handleRef.current = {
        exportPng: () => cy.png({ full: true, scale: 2, bg: getComputedStyle(document.documentElement).getPropertyValue('--canvas-bg').trim() || '#fff' }),
      };
    }

    return () => {
      observer.disconnect();
      cy.destroy();
      cyRef.current = null;
      if (handleRef) handleRef.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Replace elements and lay out when the projected graph changes (not on selection)
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;
    cy.batch(() => {
      cy.elements().remove();
      cy.add(toElements(graph));
    });

    const leaves = cy.nodes().filter(n => !n.isParent());
    const allPlaced = positions && leaves.length > 0 && leaves.toArray().every(n => positions[n.id()] !== undefined);
    if (!allPlaced) {
      // All layouts are deterministic, so nodes without saved positions land where they did before
      if (layout === 'network') {
        // Seed on a circle, then let a force layout untangle it (no randomisation)
        cy.layout({ name: 'circle', animate: false } as Parameters<typeof cy.layout>[0]).run();
        cy.layout({
          name: 'cose', randomize: false, animate: false, nodeDimensionsIncludeLabels: true,
          idealEdgeLength: () => 160, nodeRepulsion: () => 40000, padding: 24,
        } as Parameters<typeof cy.layout>[0]).run();
      } else {
        cy.layout({
          name: 'dagre',
          rankDir: layout === 'tree' ? 'TB' : 'LR',
          nodeSep: layout === 'tree' ? 20 : 40,
          rankSep: layout === 'tree' ? 60 : 110,
          padding: 24,
          animate: false,
        } as Parameters<typeof cy.layout>[0]).run();
      }
    }
    if (positions) {
      leaves.forEach(n => { const p = positions[n.id()]; if (p) n.position(p); });
    }

    // Only re-fit when the structure changes, not after a drag
    const key = cy.elements().map(e => e.id()).sort().join('|') + layout;
    if (key !== structureKey.current) {
      structureKey.current = key;
      cy.fit(undefined, 32);
    }
  }, [graph, layout, positions]);

  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;
    cy.elements().removeClass('selected');
    if (selectedId) cy.getElementById(selectedId).addClass('selected');
  }, [selectedId, graph]);

  return (
    <div className={`${styles.wrap} ${className ?? ''}`}>
      <div ref={containerRef} className={styles.cy} role="img" aria-label={ariaLabel} />
      {graph.nodes.length === 0 && (
        <div className={styles.empty}>
          <span>Nothing to show in this view yet</span>
        </div>
      )}
    </div>
  );
}
