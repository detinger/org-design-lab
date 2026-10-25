import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

function OrgNode({ label, x, y, r = 22 }: { label: string; x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="var(--bg-elevated)" stroke="var(--border)" strokeWidth="1.5" />
      <text x={x} y={y + 4} textAnchor="middle" fontSize="10" fill="var(--text)" style={{ pointerEvents: 'none' }}>
        {label}
      </text>
    </g>
  );
}

function OrgTree({ span, layers }: { span: number; layers: number }) {
  const svgWidth = 600;
  const rowHeight = 80;
  const svgHeight = layers * rowHeight + 40;

  const nodesByLayer: [number, number][][] = [];
  let count = 1;
  for (let l = 0; l < layers; l++) {
    const nodesInLayer = Math.min(count, 12);
    const step = nodesInLayer > 1 ? (svgWidth - 80) / (nodesInLayer - 1) : 0;
    const nodes: [number, number][] = Array.from({ length: nodesInLayer }, (_, i) => [
      nodesInLayer === 1 ? svgWidth / 2 : 40 + i * step,
      30 + l * rowHeight,
    ]);
    nodesByLayer.push(nodes);
    count = Math.min(count * span, 12);
  }

  return (
    <svg width={svgWidth} height={svgHeight} viewBox={`0 0 ${svgWidth} ${svgHeight}`} style={{ width: '100%', height: 'auto' }}>
      {nodesByLayer.map((layer, li) => (
        <g key={li}>
          {li > 0 && layer.map((pos, ni) => {
            const parentLayer = nodesByLayer[li - 1];
            if (!parentLayer) return null;
            const parentIdx = Math.floor(ni / span);
            const parent = parentLayer[Math.min(parentIdx, parentLayer.length - 1)];
            if (!parent) return null;
            return <line key={ni} x1={parent[0]} y1={parent[1] + 22} x2={pos[0]} y2={pos[1] - 22} stroke="var(--border)" strokeWidth="1.5" />;
          })}
          {layer.map(([x, y], ni) => (
            <OrgNode key={ni} label={li === 0 ? 'Mgr' : li === layers - 1 ? 'IC' : `L${li}`} x={x} y={y} r={li === layers - 1 ? 18 : 22} />
          ))}
        </g>
      ))}
    </svg>
  );
}

const SPAN_NOTES: Record<number, string> = {
  2: 'Very narrow span (2). Creates a tall hierarchy with many layers. Enables close supervision — appropriate for high-stakes, complex, or novel work. High manager-to-IC ratio means significant management overhead and slow decision escalation.',
  4: 'Narrow span (4). Common in traditional organisations. Enables coaching and detailed oversight. Hierarchy has multiple levels; decisions require escalation. Often seen in regulated or compliance-heavy environments.',
  6: "Moderate span (6–7). Common in modern knowledge-work organisations. Managers are coordinators and coaches, not micro-supervisors. Fayol's original recommendation (~6) was based on coordination capacity. Balance of oversight and autonomy.",
  8: 'Wide span (8). Flat hierarchy; fewer layers. Managers must delegate significantly. Appropriate when teams are experienced, self-directed, and work is standardised. Risk: managers are spread too thin for coaching or unblocking complex work.',
  10: 'Very wide span (10+). Near-flat. Managers are "leads of leads" or servant leaders. Works well with highly autonomous teams and good tooling/documentation. Can fail when any team member needs significant support or mentoring.',
};

export function SpanOfControl() {
  const [span, setSpan] = useState(4);
  const [layers, setLayers] = useState(3);

  const totalICs = Math.pow(span, layers - 1);
  const totalManagers = layers > 1
    ? Array.from({ length: layers - 1 }, (_, layer) => Math.pow(span, layer)).reduce((sum, count) => sum + count, 0)
    : 0;
  const nearestNoteKey = Object.keys(SPAN_NOTES)
    .map(Number)
    .reduce((nearest, key) => Math.abs(key - span) < Math.abs(nearest - span) ? key : nearest, 2);

  return (
    <div style={{ maxWidth: 820 }}>
      <Link to="/encyclopedia/administrative-principles-fayol" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-muted)', textDecoration: 'none', marginBottom: 20 }}>
        <ArrowLeft size={14} aria-hidden="true" /> Classical Organisation Design
      </Link>

      <h1 style={{ marginBottom: 6 }}>Span of Control Explorer</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 24, maxWidth: '66ch', fontSize: 14 }}>
        Adjust the manager's span (number of direct reports) and the number of hierarchy layers to see how organisational structure changes.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 24, marginBottom: 24 }}>
        <div>
          <label htmlFor="span-of-control" style={{ display: 'block', fontWeight: 600, marginBottom: 8 }}>
            Span of control: <strong style={{ color: 'var(--color-accent, #3b82f6)' }}>{span}</strong>
          </label>
          <input
            id="span-of-control"
            type="range" min={2} max={10} step={1} value={span}
            onChange={e => setSpan(Number(e.target.value))}
            style={{ width: '100%' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-subtle)' }}>
            <span>2 (narrow)</span>
            <span>10 (wide)</span>
          </div>
        </div>
        <div>
          <label htmlFor="hierarchy-layers" style={{ display: 'block', fontWeight: 600, marginBottom: 8 }}>
            Hierarchy layers: <strong style={{ color: 'var(--color-accent, #3b82f6)' }}>{layers}</strong>
          </label>
          <input
            id="hierarchy-layers"
            type="range" min={2} max={4} step={1} value={layers}
            onChange={e => setLayers(Number(e.target.value))}
            style={{ width: '100%' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-subtle)' }}>
            <span>2</span>
            <span>4</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
        <div style={{ padding: '10px 14px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', border: '1px solid var(--border)', minWidth: 100, textAlign: 'center' }}>
          <div style={{ fontSize: 24, fontWeight: 700 }}>{totalICs.toLocaleString()}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Individual contributors</div>
        </div>
        <div style={{ padding: '10px 14px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', border: '1px solid var(--border)', minWidth: 100, textAlign: 'center' }}>
          <div style={{ fontSize: 24, fontWeight: 700 }}>{totalManagers.toLocaleString()}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Managers</div>
        </div>
        <div style={{ padding: '10px 14px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', border: '1px solid var(--border)', minWidth: 100, textAlign: 'center' }}>
          <div style={{ fontSize: 24, fontWeight: 700 }}>{layers - 1}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Escalation hops</div>
        </div>
      </div>

      <div style={{ marginBottom: 20 }}>
        <OrgTree span={span} layers={layers} />
        {totalICs > 12 && (
          <p style={{ margin: '4px 0 0', color: 'var(--text-subtle)', fontSize: 12 }}>
            Diagram rows are capped at 12 representative nodes for readability; the totals above show the full hierarchy.
          </p>
        )}
      </div>

      <div style={{ padding: '12px 14px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', border: '1px solid var(--border)', fontSize: 13, lineHeight: 1.7 }}>
        {SPAN_NOTES[span] ?? SPAN_NOTES[nearestNoteKey]}
      </div>

      <div style={{ marginTop: 14, padding: '12px 14px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', border: '1px solid var(--border)', fontSize: 13, lineHeight: 1.7 }}>
        <strong>Key trade-off:</strong> A narrow span creates tall hierarchies with more coordination overhead (more managers, more escalation hops) but enables close supervision and coaching. A wide span creates flat hierarchies with less overhead but requires experienced, autonomous teams. Contingency theory: the right span depends on task complexity, team experience, and the coordination demands of the work.
      </div>
    </div>
  );
}
