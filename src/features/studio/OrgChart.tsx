import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Background, BackgroundVariant, Controls, Handle, MarkerType, Position, ReactFlow, useReactFlow,
  type Edge, type Node, type NodeProps,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { TEAM_TYPE_LABEL, UNIT_KIND_LABEL, totalHeadcount, type Scenario, type Unit } from '@/domain/studio/model';
import { layoutTree, NODE_H, NODE_W } from '@/domain/studio/layout';
import { moveRefusal } from '@/domain/studio/ops';

export type Selection = { type: 'unit'; id: string } | { type: 'dependency'; id: string } | null;

interface UnitData extends Record<string, unknown> {
  unit: Unit;
  total: number;
  reports: number;
  flagged: boolean;
  dimmed: boolean;
  highlighted: boolean;
  dropTarget: boolean;
}

type UnitNode = Node<UnitData, 'unit'>;

const TYPE_CLASS: Record<string, string> = {
  'stream-aligned': 'is-stream', platform: 'is-platform', enabling: 'is-enabling', 'complicated-subsystem': 'is-subsystem',
};

function UnitCard({ data, selected }: NodeProps<UnitNode>) {
  const { unit, total, reports, flagged, dimmed, highlighted, dropTarget } = data;
  const cls = [
    'st-node', `kind-${unit.kind}`, unit.teamType ? TYPE_CLASS[unit.teamType] : '',
    selected ? 'is-selected' : '', dimmed ? 'is-dim' : '', highlighted ? 'is-hi' : '', dropTarget ? 'is-drop' : '',
  ].join(' ');
  return (
    <div className={cls} style={{ width: NODE_W, height: NODE_H }}>
      <Handle type="target" position={Position.Top} id="parent" className="st-anchor" isConnectable={false} />
      <Handle type="target" position={Position.Left} id="in" className="st-in" isConnectableStart={false} />
      <div className="st-node-top">
        <span className="st-kind">{unit.teamType ? TEAM_TYPE_LABEL[unit.teamType] : UNIT_KIND_LABEL[unit.kind]}</span>
        {flagged && <span className="st-flag" title="Has findings in Insights" aria-label="has findings">!</span>}
      </div>
      <strong className="st-name">{unit.name}</strong>
      <span className="st-meta">
        {total} {total === 1 ? 'person' : 'people'}{reports > 0 ? ` · ${reports} direct report${reports === 1 ? '' : 's'}` : ''}
      </span>
      <Handle type="source" position={Position.Bottom} id="child" className="st-anchor" isConnectable={false} />
      {/* Dependencies are drawn bottom-to-bottom so they arc below a row instead of cutting through neighbouring cards. */}
      <Handle type="source" position={Position.Bottom} id="dep-out" className="st-anchor" style={{ left: '68%' }} isConnectable={false} />
      <Handle type="target" position={Position.Bottom} id="dep-in" className="st-anchor" style={{ left: '32%' }} isConnectable={false} />
      <Handle type="source" position={Position.Right} id="out" className="st-knob" title="Drag to another unit to add a dependency" />
    </div>
  );
}

const nodeTypes = { unit: UnitCard };

export function OrgChart({ scenario, selection, onSelect, onMove, onConnect, onRefuse, highlight, showDependencies, flagged }: {
  scenario: Scenario;
  selection: Selection;
  onSelect: (s: Selection) => void;
  onMove: (unitId: string, parentId: string) => void;
  onConnect: (from: string, to: string) => void;
  onRefuse: (message: string) => void;
  /** Units to emphasise (from a finding); others are dimmed. */
  highlight: string[] | null;
  showDependencies: boolean;
  /** Units that appear in at least one finding. */
  flagged: Set<string>;
}) {
  const rf = useReactFlow();
  const placed = useMemo(() => layoutTree(scenario), [scenario]);
  const [dropTarget, setDropTarget] = useState<string | null>(null);

  const build = useCallback((): UnitNode[] => scenario.units.map(u => {
    const p = placed.get(u.id) ?? { x: 0, y: 0 };
    return {
      id: u.id,
      type: 'unit',
      position: { x: p.x, y: p.y },
      selected: selection?.type === 'unit' && selection.id === u.id,
      draggable: u.parentId !== null,
      data: {
        unit: u,
        total: totalHeadcount(scenario, u.id),
        reports: scenario.units.filter(c => c.parentId === u.id).length,
        flagged: flagged.has(u.id),
        dimmed: !!highlight && !highlight.includes(u.id),
        highlighted: !!highlight?.includes(u.id),
        dropTarget: dropTarget === u.id,
      },
    };
  }), [scenario, placed, selection, highlight, dropTarget, flagged]);

  const [nodes, setNodes] = useState<UnitNode[]>(build);
  useEffect(() => setNodes(build()), [build]);

  const edges = useMemo<Edge[]>(() => {
    const reporting: Edge[] = scenario.units.filter(u => u.parentId).map(u => ({
      id: `r:${u.id}`, source: u.parentId!, target: u.id, sourceHandle: 'child', targetHandle: 'parent',
      type: 'smoothstep', className: 'st-edge-report', selectable: false, focusable: false,
    }));
    if (!showDependencies) return reporting;
    const deps: Edge[] = scenario.dependencies.map(d => ({
      id: `d:${d.id}`, source: d.from, target: d.to, sourceHandle: 'dep-out', targetHandle: 'dep-in',
      type: 'default',
      className: `st-edge-dep kind-${d.kind}${selection?.type === 'dependency' && selection.id === d.id ? ' is-selected' : ''}${highlight && !(highlight.includes(d.from) && highlight.includes(d.to)) ? ' is-dim' : ''}`,
      // Labels only on the selected dependency: on a busy chart they cover cards and handles.
      label: selection?.type === 'dependency' && selection.id === d.id ? d.label : undefined,
      markerEnd: { type: MarkerType.ArrowClosed, width: 16, height: 16 },
      ariaLabel: `${scenario.units.find(u => u.id === d.from)?.name} ${d.kind} ${scenario.units.find(u => u.id === d.to)?.name}`,
    }));
    return [...reporting, ...deps];
  }, [scenario, showDependencies, selection, highlight]);


  /** The card the dragged card overlaps most — the one the learner is aiming at, not just the first one touched. */
  const overTarget = (node: UnitNode) => {
    let best: { id: string; area: number } | null = null;
    for (const n of rf.getIntersectingNodes(node)) {
      if (n.id === node.id) continue;
      const w = Math.min(node.position.x + NODE_W, n.position.x + NODE_W) - Math.max(node.position.x, n.position.x);
      const h = Math.min(node.position.y + NODE_H, n.position.y + NODE_H) - Math.max(node.position.y, n.position.y);
      const area = Math.max(0, w) * Math.max(0, h);
      if (area > 0 && (!best || area > best.area)) best = { id: n.id, area };
    }
    return best?.id ?? null;
  };

  return (
    <ReactFlow<UnitNode, Edge>
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      onNodesChange={changes => setNodes(ns => changes.applyTo(ns))}
      onNodeClick={(_, n) => onSelect({ type: 'unit', id: n.id })}
      onEdgeClick={(_, e) => { if (e.id.startsWith('d:')) onSelect({ type: 'dependency', id: e.id.slice(2) }); }}
      onPaneClick={() => onSelect(null)}
      onNodeDrag={(_, n) => setDropTarget(overTarget(n))}
      onNodeDragStop={(_, n) => {
        const target = overTarget(n);
        setDropTarget(null);
        if (target) {
          const refusal = moveRefusal(scenario, n.id, target);
          if (refusal && refusal !== 'Already reports there.') onRefuse(refusal);
          else if (!refusal) { onMove(n.id, target); return; }
        }
        setNodes(build()); // snap back to the tidy layout
      }}
      onConnect={c => { if (c.source && c.target && c.source !== c.target) onConnect(c.source, c.target); }}
      fitView
      fitViewOptions={{ padding: 0.15, maxZoom: 1 }}
      minZoom={0.2}
      maxZoom={1.6}
      nodesConnectable
      connectionRadius={90}
      elementsSelectable
      deleteKeyCode={null}
      proOptions={{ hideAttribution: true }}
      aria-label="Organisation chart. Use the outline for a keyboard-friendly list."
    >
      <Background variant={BackgroundVariant.Dots} gap={18} size={1} />
      <Controls showInteractive={false} position="bottom-right" />
    </ReactFlow>
  );
}
