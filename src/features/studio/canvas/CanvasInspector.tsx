import { Sparkles, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  EDGE_DEF, EDGE_KINDS, NODE_DEF, NODE_GUIDE, NODE_TYPES, suggestKind, type OrgEdge, type OrgEdgeKind, type OrgGraph, type OrgNode, type OrgNodeType,
} from '@/domain/studio/graph';
import { Glyph } from './CanvasNode';

export interface InspectorActions {
  updateNode: (id: string, patch: Partial<OrgNode>) => void;
  updateEdge: (id: string, patch: Partial<OrgEdge>) => void;
  straighten: (id: string) => void;
  removeSelected: () => void;
}

/** The right-hand panel: edits whatever is selected — a node, a connector, or nothing. */
export function CanvasInspector({ graph, selNode, selEdge, actions }: {
  graph: OrgGraph;
  selNode: string | null;
  selEdge: string | null;
  actions: InspectorActions;
}) {
  const node = selNode ? graph.nodes.find(n => n.id === selNode) : undefined;
  const edge = selEdge ? graph.edges.find(e => e.id === selEdge) : undefined;

  if (node) return <NodePanel node={node} actions={actions} />;
  if (edge) return <EdgePanel edge={edge} graph={graph} actions={actions} />;

  return (
    <div className="st-panel-body">
      <p className="st-hint">
        Nothing selected. Drag a primitive onto the canvas, or click one to add it. Select a node or a
        connector to edit it here.
      </p>
      <p className="st-hint">Double-click a node to rename · drag from its right edge to connect · Delete removes.</p>
    </div>
  );
}

function NodePanel({ node, actions }: { node: OrgNode; actions: InspectorActions }) {
  const def = NODE_DEF[node.type];
  return (
    <div className="st-panel-body">
      <div className="st-panel-title">
        <span className="st-kind"><Glyph type={node.type} /> {def.label}</span>
        <h3 className="st-h3">{node.label.trim() || 'Unnamed'}</h3>
        <p className="st-hint">{def.hint}</p>
      </div>

      <label className="st-field">Name
        <input value={node.label} onChange={e => actions.updateNode(node.id, { label: e.target.value })} />
      </label>

      <label className="st-field">Type
        <select value={node.type} onChange={e => actions.updateNode(node.id, { type: e.target.value as OrgNodeType })}>
          {NODE_TYPES.map(t => <option key={t} value={t}>{NODE_DEF[t].label}</option>)}
        </select>
      </label>

      <div className="st-row">
        <label className="st-field">People
          <input type="number" min={0} value={node.headcount ?? ''} placeholder="—"
            onChange={e => actions.updateNode(node.id, { headcount: e.target.value === '' ? undefined : Math.max(0, Number(e.target.value) || 0) })} />
        </label>
      </div>

      <label className="st-field">Note
        <input value={node.note ?? ''} placeholder="What it's for, in one line"
          onChange={e => actions.updateNode(node.id, { note: e.target.value || undefined })} />
      </label>

      <div className="st-danger">
        <Button size="sm" variant="danger" onClick={actions.removeSelected}><Trash2 size={14} aria-hidden="true" /> Delete node</Button>
      </div>

      <div className="st-guide">
        <span className="st-guide-h"><Glyph type={node.type} /> About a {def.label}</span>
        <p className="st-guide-about">{NODE_GUIDE[node.type].about}</p>
        <div><span className="st-guide-k">When to use</span><p>{NODE_GUIDE[node.type].use}</p></div>
        <div><span className="st-guide-k">Connect to / from</span><p>{NODE_GUIDE[node.type].connects}</p></div>
      </div>
    </div>
  );
}

function EdgePanel({ edge, graph, actions }: { edge: OrgEdge; graph: OrgGraph; actions: InspectorActions }) {
  const from = graph.nodes.find(n => n.id === edge.from);
  const to = graph.nodes.find(n => n.id === edge.to);
  const def = EDGE_DEF[edge.kind];
  // The rule's pick for these two node types, so the panel can explain the default and offer it back.
  const suggestion = from && to ? suggestKind(from.type, to.type) : null;
  const isSuggested = suggestion?.kind === edge.kind;
  return (
    <div className="st-panel-body">
      <div className="st-panel-title">
        <span className="st-kind">Connector</span>
        <h3 className="st-h3">{from?.label.trim() || 'Unnamed'} → {to?.label.trim() || 'Unnamed'}</h3>
        <p className="st-hint">{def.hint}</p>
      </div>

      <label className="st-field">Kind
        <select value={edge.kind} onChange={e => actions.updateEdge(edge.id, { kind: e.target.value as OrgEdgeKind })}>
          {EDGE_KINDS.map(k => <option key={k} value={k}>{EDGE_DEF[k].label}</option>)}
        </select>
      </label>

      {suggestion && (
        <p className="st-suggest">
          <Sparkles size={13} aria-hidden="true" />
          {isSuggested
            ? <span>Best guess for these two: <b>{EDGE_DEF[suggestion.kind].label}</b>. {suggestion.reason}</span>
            : <span>Suggested: <b>{EDGE_DEF[suggestion.kind].label}</b> — {suggestion.reason} <button type="button" className="st-link" onClick={() => actions.updateEdge(edge.id, { kind: suggestion.kind })}>Use it</button></span>}
        </p>
      )}

      <label className="st-field">Label
        <input value={edge.label ?? ''} placeholder="Optional"
          onChange={e => actions.updateEdge(edge.id, { label: e.target.value || undefined })} />
      </label>

      <p className="st-hint">Drag the arc's dot to stretch it; double-click the dot to straighten.</p>
      {edge.bend && (
        <Button size="sm" variant="ghost" onClick={() => actions.straighten(edge.id)}>Straighten arc</Button>
      )}

      <div className="st-danger">
        <Button size="sm" variant="danger" onClick={actions.removeSelected}><Trash2 size={14} aria-hidden="true" /> Delete connector</Button>
      </div>
    </div>
  );
}
