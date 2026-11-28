import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Background, BackgroundVariant, ConnectionMode, MarkerType, Panel, ReactFlow, ReactFlowProvider, useReactFlow,
  type Edge, type Connection,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { ArrowLeft, Download, Eraser, Grip, Maximize, Minus, PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen, Plus, Redo2, Trash2, Undo2, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  autoKind, bendEdge, centreInside, connect, EDGE_DEF, EDGE_KINDS, edgeRestatesContainment, FAMILIES, isContainer, LENS_OPTIONS, moveNode, NODE_DEF, NODE_GUIDE,
  NODE_H, NODE_W, newId, nodeSize, removeNodes, resizeNode, straightenEdge, updateEdge, updateNode,
  type GraphDoc, type OrgEdgeKind, type OrgNodeType,
} from '@/domain/studio/graph';
import { useGraphStudio } from '../graphStore';
import { nodeTypes, toneStyle, Glyph, type OrgFlowNode } from './CanvasNode';
import { edgeTypes } from './floatingEdge';
import { Palette, PaletteRail, DND_TYPE } from './Palette';
import { CanvasInspector, type InspectorActions } from './CanvasInspector';
import { exportJson, exportPdf, exportSvg } from './exports';
import '../studio.css';
import './canvas.css';

type LinkKind = OrgEdgeKind | 'auto';

function Workspace({ doc }: { doc: GraphDoc }) {
  const rf = useReactFlow<OrgFlowNode, Edge>();
  const navigate = useNavigate();
  const { change, undo, redo, rename, remove, setLens } = useGraphStudio.getState();
  const lens = doc.lens ?? 'all';
  const history = useGraphStudio(s => s.history[doc.id]);
  const graph = doc.graph;

  const [selNode, setSelNode] = useState<string | null>(null);
  const [selEdge, setSelEdge] = useState<string | null>(null);
  const [editingNode, setEditingNode] = useState<string | null>(null);
  const [linkKind, setLinkKind] = useState<LinkKind>('auto');
  const [showDots, setShowDots] = useState(true);
  const [describe, setDescribe] = useState<OrgNodeType | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(true);
  const [paletteWidth, setPaletteWidth] = useState(236);
  const [sideOpen, setSideOpen] = useState(false);
  const [sideWidth, setSideWidth] = useState(240);
  const [notice, setNotice] = useState<string | null>(null);

  // A selection that no longer exists (after undo or delete) is cleared.
  useEffect(() => {
    if (selNode && !graph.nodes.some(n => n.id === selNode)) setSelNode(null);
    if (selEdge && !graph.edges.some(e => e.id === selEdge)) setSelEdge(null);
    if (editingNode && !graph.nodes.some(n => n.id === editingNode)) setEditingNode(null);
  }, [graph, selNode, selEdge, editingNode]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 3500);
    return () => window.clearTimeout(t);
  }, [notice]);

  const renameNode = useCallback((id: string, label: string) => change(doc.id, g => updateNode(g, id, { label }), `rename:${id}`), [change, doc.id]);
  const resize = useCallback((id: string, b: { w: number; h: number; x: number; y: number }) => change(doc.id, g => resizeNode(g, id, b.w, b.h, b.x, b.y), `resize:${id}`), [change, doc.id]);

  // React Flow nodes are rebuilt from the model (the model is the truth), carrying selection and editing state.
  // They are held in local state so React Flow can move a node live while it is dragged; the drag is committed
  // back to the model on drag-stop (see commitDrag), which rebuilds and snaps to the saved position.
  // Containers carry an explicit size and sit behind leaves (lower z) so other nodes rest on top of them.
  const buildNodes = useCallback((): OrgFlowNode[] => graph.nodes.map(n => {
    const size = nodeSize(n);
    return {
      id: n.id,
      type: 'org' as const,
      position: { x: n.x, y: n.y },
      selected: n.id === selNode,
      // Containers sit at the bottom (0), edges above them (1) so arrows into a nested node stay visible,
      // and leaf cards on top (2) so an arrowhead tucks neatly under the card it points at.
      zIndex: isContainer(n.type) ? 0 : 2,
      width: size.w,
      height: size.h,
      data: { node: n, editing: n.id === editingNode, onRename: renameNode, onDoneEditing: () => setEditingNode(null), onResize: resize },
    };
  }), [graph.nodes, selNode, editingNode, renameNode, resize]);
  const [nodes, setNodes] = useState<OrgFlowNode[]>(buildNodes);
  useEffect(() => setNodes(buildNodes()), [buildNodes]);

  const bend = useCallback((id: string, o: { x: number; y: number }) => change(doc.id, g => bendEdge(g, id, o), `bend:${id}`), [change, doc.id]);
  const straighten = useCallback((id: string) => change(doc.id, g => straightenEdge(g, id)), [change, doc.id]);

  const edges = useMemo<Edge[]>(() => {
    // Lane each edge within the set joining the same pair of nodes, so reciprocal/parallel links sit side by side.
    const lanes = new Map<string, number>();       // unordered pair key → running count
    const total = new Map<string, number>();
    for (const e of graph.edges) { const k = e.from < e.to ? `${e.from}|${e.to}` : `${e.to}|${e.from}`; total.set(k, (total.get(k) ?? 0) + 1); }
    return graph.edges.map(e => {
      const def = EDGE_DEF[e.kind];
      const on = e.id === selEdge;
      const k = e.from < e.to ? `${e.from}|${e.to}` : `${e.to}|${e.from}`;
      const i = lanes.get(k) ?? 0; lanes.set(k, i + 1);
      const n = total.get(k) ?? 1;
      const offset = n > 1 ? i - (n - 1) / 2 : 0; // symmetric lanes: …, -1, 0, 1, …
      return {
        id: e.id,
        source: e.from,
        target: e.to,
        type: 'floating',
        // Above containers (z 0), below leaf cards (z 2): the arrow shows inside a container yet its head
        // tucks under the node it points at. A selected edge lifts to the top so its drag handle is reachable.
        zIndex: on ? 3 : 1,
        // An edge that only restates containment (child inside its container) is hidden; the nesting shows it.
        hidden: edgeRestatesContainment(graph, e),
        label: e.label || (on ? EDGE_DEF[e.kind].label : undefined),
        data: { offset, bend: e.bend, onBend: bend, onStraighten: straighten },
        style: { stroke: def.colour, strokeDasharray: def.dash || undefined, strokeWidth: on ? 3.5 : 2 },
        markerEnd: def.arrow ? { type: MarkerType.ArrowClosed, color: def.colour, width: 16, height: 16 } : undefined,
        selected: on,
      };
    });
  }, [graph, selEdge, bend, straighten]);

  const selectNode = useCallback((id: string | null) => { setSelNode(id); setSelEdge(null); if (id) setSideOpen(true); }, []);
  const selectEdge = useCallback((id: string | null) => { setSelEdge(id); setSelNode(null); if (id) setSideOpen(true); }, []);

  // Add a node from the palette: a click drops it in the middle of the view, a drag at the drop point.
  const addNode = useCallback((type: keyof typeof NODE_DEF, at?: { x: number; y: number }) => {
    const id = newId('n');
    const place = at ?? (() => {
      const c = rf.screenToFlowPosition({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
      return { x: c.x - NODE_W / 2, y: c.y - NODE_H / 2 };
    })();
    change(doc.id, g => { g.nodes.push({ id, type, label: '', x: Math.round(place.x), y: Math.round(place.y) }); });
    setSelNode(id); setSelEdge(null); setSideOpen(true); setEditingNode(id);
  }, [change, doc.id, rf]);

  const connectNodes = useCallback((c: Connection) => {
    if (!c.source || !c.target || c.source === c.target) return;
    const a = graph.nodes.find(n => n.id === c.source), b = graph.nodes.find(n => n.id === c.target);
    if (!a || !b) return;
    const kind = linkKind === 'auto' ? autoKind(a.type, b.type) : linkKind;
    const id = newId('e');
    const ok = change(doc.id, g => { connect(g, c.source!, c.target!, kind, id); });
    if (ok) { setSelEdge(id); setSelNode(null); }
    else setNotice(`Those two already have a ${EDGE_DEF[kind].label} connector.`);
  }, [graph.nodes, linkKind, change, doc.id]);

  const removeSelected = useCallback(() => {
    if (selNode) { change(doc.id, g => removeNodes(g, [selNode])); setSelNode(null); }
    else if (selEdge) { change(doc.id, g => removeNodes(g, [], [selEdge])); setSelEdge(null); }
  }, [selNode, selEdge, change, doc.id]);

  const actions: InspectorActions = useMemo(() => ({
    updateNode: (id, patch) => change(doc.id, g => updateNode(g, id, patch), `node:${id}`),
    updateEdge: (id, patch) => change(doc.id, g => updateEdge(g, id, patch), `edge:${id}`),
    straighten,
    removeSelected,
  }), [change, doc.id, straighten, removeSelected]);

  // Dragging a container carries the leaves currently inside it (soft nesting): record them on drag start,
  // move them live on drag, and commit everything together on drag stop.
  const carry = useRef<{ container: string; members: string[]; start: Map<string, { x: number; y: number }>; cx: number; cy: number } | null>(null);

  const onDragStart = useCallback((n: OrgFlowNode) => {
    const mn = graph.nodes.find(x => x.id === n.id);
    if (!mn || !isContainer(mn.type)) { carry.current = null; return; }
    const { w, h } = nodeSize(mn);
    const members = graph.nodes.filter(o => o.id !== mn.id && !isContainer(o.type) && centreInside(o, mn.x, mn.y, w, h)).map(o => o.id);
    carry.current = { container: mn.id, members, start: new Map(graph.nodes.map(o => [o.id, { x: o.x, y: o.y }])), cx: mn.x, cy: mn.y };
  }, [graph.nodes]);

  const onDrag = useCallback((n: OrgFlowNode) => {
    const c = carry.current;
    if (!c || c.container !== n.id || !c.members.length) return;
    const dx = n.position.x - c.cx, dy = n.position.y - c.cy;
    setNodes(ns => ns.map(node => {
      if (!c.members.includes(node.id)) return node;
      const s = c.start.get(node.id)!;
      return { ...node, position: { x: s.x + dx, y: s.y + dy } };
    }));
  }, []);

  // Commit a drag to the model (React Flow moved the node transiently; snap it to the saved layout otherwise).
  const commitDrag = useCallback((moved: OrgFlowNode[]) => {
    const moves = moved.map(n => ({ id: n.id, x: n.position.x, y: n.position.y }));
    const c = carry.current;
    if (c) {
      const cNode = moved.find(n => n.id === c.container);
      if (cNode) {
        const dx = cNode.position.x - c.cx, dy = cNode.position.y - c.cy;
        for (const id of c.members) { const s = c.start.get(id)!; moves.push({ id, x: s.x + dx, y: s.y + dy }); }
      }
    }
    carry.current = null;
    if (moves.length) change(doc.id, g => moves.forEach(m => moveNode(g, m.id, m.x, m.y)), `drag:${moves.map(m => m.id).join(',')}`);
  }, [change, doc.id]);

  // Keyboard: undo/redo anywhere in the tool; delete the selection, leave editing with Escape.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, select')) return;
      const mod = e.metaKey || e.ctrlKey, key = e.key.toLowerCase();
      if (mod && key === 'z') { e.preventDefault(); if (e.shiftKey) redo(doc.id); else undo(doc.id); return; }
      if (mod && key === 'y') { e.preventDefault(); redo(doc.id); return; }
      if ((e.key === 'Delete' || e.key === 'Backspace') && (selNode || selEdge)) { e.preventDefault(); removeSelected(); }
      if (e.key === 'Escape') { setSelNode(null); setSelEdge(null); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [doc.id, undo, redo, selNode, selEdge, removeSelected]);

  // A column resizer. `edge: 'left'` means the pane is on the left (dragging right widens it); 'right' is the mirror.
  const makeResize = (edge: 'left' | 'right', width: number, setWidth: (w: number) => void, min: number, max: number) =>
    (e: React.PointerEvent) => {
      e.preventDefault();
      const startX = e.clientX, startW = width, dir = edge === 'left' ? 1 : -1;
      const onMove = (ev: PointerEvent) => setWidth(Math.min(max, Math.max(min, startW + dir * (ev.clientX - startX))));
      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        document.body.style.cursor = ''; document.body.style.userSelect = '';
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      document.body.style.cursor = 'col-resize'; document.body.style.userSelect = 'none';
    };

  const onDrop = (e: React.DragEvent) => {
    const type = e.dataTransfer.getData(DND_TYPE);
    if (!(type in NODE_DEF)) return;
    e.preventDefault();
    const p = rf.screenToFlowPosition({ x: e.clientX, y: e.clientY });
    addNode(type as keyof typeof NODE_DEF, { x: p.x - NODE_W / 2, y: p.y - NODE_H / 2 });
  };

  return (
    <div className="st-editor">
      <header className="st-header">
        <Link to="/studio" className="st-back" aria-label="All designs"><ArrowLeft size={16} aria-hidden="true" /></Link>
        <input
          className="st-docname"
          key={doc.name}
          defaultValue={doc.name}
          aria-label="Design name"
          onBlur={e => rename(doc.id, e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
        />
        <div className="st-header-tools">
          <Button size="sm" variant="ghost" onClick={() => undo(doc.id)} disabled={!history?.past.length} aria-label="Undo" title="Undo (Ctrl/⌘ Z)"><Undo2 size={15} aria-hidden="true" /></Button>
          <Button size="sm" variant="ghost" onClick={() => redo(doc.id)} disabled={!history?.future.length} aria-label="Redo" title="Redo (Ctrl/⌘ Shift Z)"><Redo2 size={15} aria-hidden="true" /></Button>
          <Button size="sm" variant="ghost" onClick={() => change(doc.id, g => { g.nodes = []; g.edges = []; })} disabled={!graph.nodes.length} title="Empty the canvas, keeping this design (undoable)"><Eraser size={14} aria-hidden="true" />Clear canvas</Button>
          <span className="st-export"><Download size={14} aria-hidden="true" />
            <Button size="sm" variant="ghost" onClick={() => exportSvg(doc)} title="Download as SVG (vector)">SVG</Button>
            <Button size="sm" variant="ghost" onClick={() => { exportPdf(doc).catch(() => setNotice('The PDF could not be created.')); }} title="Download as PDF">PDF</Button>
            <Button size="sm" variant="ghost" onClick={() => exportJson(doc)} title="Download as JSON (data)">JSON</Button>
          </span>
          <Button size="sm" variant="danger" onClick={() => { remove(doc.id); navigate('/studio'); }} aria-label="Delete design" title="Delete this whole design and return to Studio"><Trash2 size={14} aria-hidden="true" />Delete</Button>
        </div>
      </header>

      {notice && <div className="st-notice" role="status">{notice}</div>}

      <div className="st-workspace">
        {paletteOpen ? (
          <>
            <aside className="st-side st-side-left" aria-label="Primitives" style={{ width: paletteWidth }}>
              <div className="st-side-head">
                <span className="st-kind">Primitives</span>
                <Button size="sm" variant="ghost" aria-label="Hide primitives" title="Hide primitives" onClick={() => setPaletteOpen(false)}><PanelLeftClose size={15} aria-hidden="true" /></Button>
              </div>
              <label className="og-lens">
                <span>Lens</span>
                <select value={lens} onChange={e => setLens(doc.id, e.target.value as typeof lens)} title="Which methodology's primitives to show">
                  {LENS_OPTIONS.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
                </select>
              </label>
              <Palette onDescribe={setDescribe} active={describe} lens={lens} />
            </aside>
            <div className="st-resizer" role="separator" aria-orientation="vertical" aria-label="Resize primitives" onPointerDown={makeResize('left', paletteWidth, setPaletteWidth, 180, 380)} />
          </>
        ) : (
          <div className="st-rail st-rail-left st-rail-palette">
            <button type="button" className="st-rail-btn" onClick={() => setPaletteOpen(true)} title="Show primitives" aria-label="Show primitives"><PanelLeftOpen size={16} aria-hidden="true" /></button>
            <PaletteRail onDescribe={setDescribe} active={describe} lens={lens} />
          </div>
        )}

        <div className="st-canvas" onDragOver={e => { if (e.dataTransfer.types.includes(DND_TYPE)) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } }} onDrop={onDrop}>
          <ReactFlow<OrgFlowNode, Edge>
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            connectionMode={ConnectionMode.Loose}
            elevateNodesOnSelect={false}
            onNodesChange={c => setNodes(ns => c.applyTo(ns))}
            onNodeClick={(_, n) => selectNode(n.id)}
            onEdgeClick={(_, e) => selectEdge(e.id)}
            // A click on empty canvas clears the selection and closes the inspector (selecting something reopens it).
            onPaneClick={() => { setSelNode(null); setSelEdge(null); setDescribe(null); setSideOpen(false); }}
            onNodeDragStart={(_, n) => onDragStart(n)}
            onNodeDrag={(_, n) => onDrag(n)}
            onNodeDragStop={(_, __, dragged) => commitDrag(dragged)}
            onSelectionDragStop={(_, dragged) => commitDrag(dragged)}
            onNodeDoubleClick={(_, n) => setEditingNode(n.id)}
            onConnect={connectNodes}
            isValidConnection={c => c.source !== c.target}
            connectionRadius={40}
            snapToGrid snapGrid={[8, 8]}
            nodeDragThreshold={2}
            deleteKeyCode={null}
            minZoom={0.2} maxZoom={1.8}
            fitView fitViewOptions={{ padding: 0.2, maxZoom: 1 }}
            proOptions={{ hideAttribution: true }}
            aria-label="Organisation design canvas"
          >
            {showDots && <Background variant={BackgroundVariant.Dots} gap={22} size={1.2} />}
            <Panel position="bottom-left" className="og-legend" aria-label="Connectors">
              {EDGE_KINDS.map(k => (
                <span key={k}><i style={{ background: EDGE_DEF[k].colour }} />{EDGE_DEF[k].label}</span>
              ))}
            </Panel>
            <Panel position="top-left" className="og-link-kind">
              <label>New links
                <select value={linkKind} onChange={e => setLinkKind(e.target.value as LinkKind)}>
                  <option value="auto">Best guess</option>
                  {EDGE_KINDS.map(k => <option key={k} value={k}>{EDGE_DEF[k].label}</option>)}
                </select>
              </label>
            </Panel>
            <Panel position="bottom-right" className="og-zoom">
              <button type="button" onClick={() => void rf.zoomIn({ duration: 160 })} aria-label="Zoom in" title="Zoom in"><Plus size={16} aria-hidden="true" /></button>
              <button type="button" onClick={() => void rf.zoomOut({ duration: 160 })} aria-label="Zoom out" title="Zoom out"><Minus size={16} aria-hidden="true" /></button>
              <button type="button" onClick={() => void rf.fitView({ padding: 0.2, duration: 220 })} aria-label="Zoom to fit" title="Zoom to fit"><Maximize size={15} aria-hidden="true" /></button>
              <button type="button" aria-pressed={showDots} onClick={() => setShowDots(v => !v)} aria-label={showDots ? 'Hide dots' : 'Show dots'} title={showDots ? 'Hide dots' : 'Show dots'}><Grip size={15} aria-hidden="true" /></button>
            </Panel>
            {describe && (
              <Panel position="top-center" className="og-describe" style={toneStyle(describe)}>
                <button type="button" className="og-describe-x" onClick={() => setDescribe(null)} aria-label="Close description"><X size={14} aria-hidden="true" /></button>
                <div className="og-describe-head">
                  <span className="og-describe-badge"><Glyph type={describe} size={20} /></span>
                  <div className="og-describe-title">
                    <strong>{NODE_DEF[describe].label}</strong>
                    <span className="og-describe-fam">{FAMILIES.find(f => f.id === NODE_DEF[describe].family)?.label}</span>
                  </div>
                </div>
                <p className="og-describe-about">{NODE_GUIDE[describe].about}</p>
                <div className="og-describe-grid">
                  <div><span className="og-describe-k">When to use</span><p>{NODE_GUIDE[describe].use}</p></div>
                  <div><span className="og-describe-k">Connect to</span><p>{NODE_GUIDE[describe].connects}</p></div>
                </div>
                <p className="og-describe-tip">Drag the chip onto the canvas to add it.</p>
              </Panel>
            )}
          </ReactFlow>

          {!graph.nodes.length && <p className="og-empty" aria-hidden="true">Drag a primitive in, or click one on the left.</p>}
        </div>

        {sideOpen ? (
          <>
            <div className="st-resizer" role="separator" aria-orientation="vertical" aria-label="Resize panel" onPointerDown={makeResize('right', sideWidth, setSideWidth, 240, 560)} />
            <aside className="st-side" aria-label="Inspector" style={{ width: sideWidth }}>
              <div className="st-side-head">
                <span className="st-kind">{selNode ? 'Node' : selEdge ? 'Connector' : 'Inspector'}</span>
                <Button size="sm" variant="ghost" aria-label="Hide panel" title="Hide panel" onClick={() => setSideOpen(false)}><PanelRightClose size={15} aria-hidden="true" /></Button>
              </div>
              <CanvasInspector graph={graph} selNode={selNode} selEdge={selEdge} actions={actions} />
            </aside>
          </>
        ) : (
          <div className="st-rail st-rail-right">
            <button type="button" className="st-rail-btn" onClick={() => setSideOpen(true)} title="Show panel" aria-label="Show panel"><PanelRightOpen size={16} aria-hidden="true" /></button>
          </div>
        )}
      </div>
    </div>
  );
}

export function CanvasEditor({ doc }: { doc: GraphDoc }) {
  return (
    <ReactFlowProvider key={doc.id}>
      <Workspace doc={doc} />
    </ReactFlowProvider>
  );
}
