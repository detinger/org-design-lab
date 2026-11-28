import React, { useEffect, useRef, type CSSProperties } from 'react';
import { Handle, NodeResizer, Position, type Node, type NodeProps } from '@xyflow/react';
import { CONTAINER_MIN_H, CONTAINER_MIN_W, isContainer, LABEL_MAX, NODE_DEF, NODE_H, type OrgNode, type OrgNodeType } from '@/domain/studio/graph';

export interface NodeData extends Record<string, unknown> {
  node: OrgNode;
  editing: boolean;
  onRename: (id: string, label: string) => void;
  onDoneEditing: () => void;
  /** Commit a container resize (and any position shift from dragging a top/left handle). */
  onResize: (id: string, box: { w: number; h: number; x: number; y: number }) => void;
}

export type OrgFlowNode = Node<NodeData, 'org'>;

/** Colour custom-properties for a node type, for anything drawn in its colours (nodes, palette chips). */
export const toneStyle = (type: OrgNodeType): CSSProperties =>
  ({ '--og-c': NODE_DEF[type].tone.line, '--og-s': NODE_DEF[type].tone.soft } as CSSProperties);

/** The icon for a node type. */
export function Glyph({ type, size = 15 }: { type: OrgNodeType; size?: number }) {
  const Icon = NODE_DEF[type].icon;
  return <Icon size={size} aria-hidden="true" />;
}

/** Edits the label in place; every keystroke is saved so nothing is lost on blur or reload. */
function InlineEditor({ initial, onInput, onDone }: { initial: string; onInput: (v: string) => void; onDone: () => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { const el = ref.current; if (el) { el.focus(); el.select(); } }, []);
  return (
    <textarea
      ref={ref}
      className="og-node-edit"
      defaultValue={initial}
      rows={1}
      maxLength={LABEL_MAX}
      onInput={e => onInput((e.target as HTMLTextAreaElement).value)}
      onKeyDown={e => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onDone(); }
        if (e.key === 'Escape') { e.preventDefault(); onDone(); }
      }}
      onBlur={onDone}
      onClick={e => e.stopPropagation()}
      onDoubleClick={e => e.stopPropagation()}
    />
  );
}

function OrgNodeCard({ id, data, selected }: NodeProps<OrgFlowNode>) {
  const { node, editing, onRename, onDoneEditing, onResize } = data;
  const def = NODE_DEF[node.type];
  const container = isContainer(node.type);
  const cls = `og-node shape-${def.shape}${container ? ' og-container' : ''}${selected ? ' is-selected' : ''}`;
  const name = editing
    ? <InlineEditor initial={node.label} onInput={v => onRename(node.id, v)} onDone={onDoneEditing} />
    : <strong className="og-node-name">{node.label.trim() || <span className="og-node-ph">Unnamed</span>}</strong>;

  return (
    <div className={cls} style={{ width: '100%', height: container ? '100%' : undefined, minHeight: container ? undefined : NODE_H, ...toneStyle(node.type) }}>
      {container && (
        <NodeResizer
          minWidth={CONTAINER_MIN_W}
          minHeight={CONTAINER_MIN_H}
          isVisible={selected}
          lineClassName="og-resize-line"
          handleClassName="og-resize-handle"
          onResizeEnd={(_, p) => onResize(id, { w: p.width, h: p.height, x: p.x, y: p.y })}
        />
      )}
      {/* A knob on each side. With loose connection mode either end can start or receive a link, and the
          floating edge attaches to whichever side faces the other node — so links take the shortest route. */}
      <Handle type="source" position={Position.Top} id="top" className="og-port" />
      <Handle type="source" position={Position.Right} id="right" className="og-port" />
      <Handle type="source" position={Position.Bottom} id="bottom" className="og-port" />
      <Handle type="source" position={Position.Left} id="left" className="og-port" />
      <div className="og-node-hd">
        <span className="og-node-kind"><span className="og-node-badge"><Glyph type={node.type} /></span>{def.label}</span>
        {name}
      </div>
    </div>
  );
}

export const nodeTypes = { org: React.memo(OrgNodeCard) };
