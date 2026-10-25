import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

type Layer = 'artifacts' | 'values' | 'assumptions';

const LAYERS: { id: Layer; label: string; depth: string; color: string; examples: string[]; changeNote: string }[] = [
  {
    id: 'artifacts',
    label: 'Level 1 — Artifacts',
    depth: 'Visible, easy to observe',
    color: '#3b82f6',
    examples: [
      'Office layout and desk arrangement',
      'Post-mortem template fields',
      'Dress code and meeting rituals',
      'Organisation charts',
      'Awards on the wall',
    ],
    changeNote: 'Easy to change — but changing only this level produces compliance without culture shift.',
  },
  {
    id: 'values',
    label: 'Level 2 — Espoused Values',
    depth: 'Conscious, stated beliefs',
    color: '#8b5cf6',
    examples: [
      '"We learn from failure" in the handbook',
      'Mission and vision statements',
      'Stated engineering principles (e.g. "blameless post-mortems")',
      'OKRs and publicly shared goals',
    ],
    changeNote: 'Moderately hard to change — may or may not align with actual behaviour. Gap with Level 3 reveals cultural tension.',
  },
  {
    id: 'assumptions',
    label: 'Level 3 — Basic Underlying Assumptions',
    depth: 'Unconscious, taken for granted',
    color: '#dc2626',
    examples: [
      '"Outages reflect individual engineer competence"',
      '"Good engineers don\'t ask for help"',
      '"Management decisions should not be questioned"',
      '"Speed and quality are always in trade-off"',
    ],
    changeNote: 'Hardest to change — requires leadership modelling, aligned reward systems, and years of consistent behaviour. This is where real culture change happens.',
  },
];

const [ARTIFACTS_LAYER, VALUES_LAYER, ASSUMPTIONS_LAYER] = LAYERS as [
  (typeof LAYERS)[number],
  (typeof LAYERS)[number],
  (typeof LAYERS)[number],
];

export function ScheinIceberg() {
  const [active, setActive] = useState<Layer | null>(null);

  const chosen = LAYERS.find(l => l.id === active);

  return (
    <div style={{ maxWidth: 820 }}>
      <Link to="/encyclopedia/schein-culture" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-muted)', textDecoration: 'none', marginBottom: 20 }}>
        <ArrowLeft size={14} aria-hidden="true" /> Schein's Culture Model
      </Link>

      <h1 style={{ marginBottom: 6 }}>Schein's Culture Iceberg</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 24, maxWidth: '66ch', fontSize: 14 }}>
        Click a layer to explore its characteristics. The deeper the layer, the harder it is to observe — and the more it drives actual behaviour.
      </p>

      <div role="group" aria-label="Culture iceberg layers" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        {LAYERS.map(layer => (
          <Button
            key={layer.id}
            size="sm"
            variant={active === layer.id ? 'selected' : 'default'}
            aria-pressed={active === layer.id}
            onClick={() => setActive(current => current === layer.id ? null : layer.id)}
          >
            {layer.label.replace(/^Level \d — /, '')}
          </Button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        {/* SVG Iceberg */}
        <svg width="320" height="380" viewBox="0 0 320 380" style={{ flexShrink: 0, maxWidth: '100%', height: 'auto' }} aria-hidden="true" focusable="false">
          {/* ocean/sea surface line */}
          <line x1="0" y1="110" x2="320" y2="110" stroke="var(--border)" strokeWidth="1.5" strokeDasharray="6 4" />
          <text x="230" y="104" fontSize="11" fill="var(--text-subtle)">sea surface</text>

          {/* Level 1: Artifacts — above water */}
          <polygon
            points="160,10 240,105 80,105"
            fill={ARTIFACTS_LAYER.color}
            opacity={active === null || active === 'artifacts' ? 0.85 : 0.2}
            style={{ cursor: 'pointer', transition: 'opacity 0.2s' }}
            onClick={() => setActive(a => a === 'artifacts' ? null : 'artifacts')}
          />
          <text x="160" y="65" textAnchor="middle" fontSize="12" fill="white" fontWeight="600" pointerEvents="none">
            Artifacts
          </text>
          <text x="160" y="82" textAnchor="middle" fontSize="10" fill="white" opacity="0.9" pointerEvents="none">
            Visible
          </text>

          {/* Level 2: Values — just below surface */}
          <polygon
            points="80,115 240,115 280,215 40,215"
            fill={VALUES_LAYER.color}
            opacity={active === null || active === 'values' ? 0.8 : 0.2}
            style={{ cursor: 'pointer', transition: 'opacity 0.2s' }}
            onClick={() => setActive(a => a === 'values' ? null : 'values')}
          />
          <text x="160" y="168" textAnchor="middle" fontSize="12" fill="white" fontWeight="600" pointerEvents="none">
            Espoused Values
          </text>
          <text x="160" y="185" textAnchor="middle" fontSize="10" fill="white" opacity="0.9" pointerEvents="none">
            Conscious, stated
          </text>

          {/* Level 3: Assumptions — deep */}
          <polygon
            points="40,225 280,225 300,370 20,370"
            fill={ASSUMPTIONS_LAYER.color}
            opacity={active === null || active === 'assumptions' ? 0.75 : 0.2}
            style={{ cursor: 'pointer', transition: 'opacity 0.2s' }}
            onClick={() => setActive(a => a === 'assumptions' ? null : 'assumptions')}
          />
          <text x="160" y="295" textAnchor="middle" fontSize="12" fill="white" fontWeight="600" pointerEvents="none">
            Basic Assumptions
          </text>
          <text x="160" y="312" textAnchor="middle" fontSize="10" fill="white" opacity="0.9" pointerEvents="none">
            Unconscious, taken for granted
          </text>
          <text x="160" y="328" textAnchor="middle" fontSize="10" fill="white" opacity="0.75" pointerEvents="none">
            (largest part of the iceberg)
          </text>

          {/* Depth indicator labels on right */}
          <text x="248" y="60" fontSize="10" fill="var(--text-muted)" style={{ pointerEvents: 'none' }}>above surface</text>
          <text x="248" y="165" fontSize="10" fill="var(--text-muted)" style={{ pointerEvents: 'none' }}>shallow</text>
          <text x="248" y="295" fontSize="10" fill="var(--text-muted)" style={{ pointerEvents: 'none' }}>deep</text>
        </svg>

        {/* Info panel */}
        <div style={{ flex: 1, minWidth: 220 }}>
          {!chosen && (
            <div style={{ color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.7, paddingTop: 20 }}>
              <strong style={{ color: 'var(--text)' }}>Click a layer</strong> to see examples and change notes.
              <br /><br />
              The iceberg metaphor shows that most of what drives culture is invisible (below the surface). Leadership teams often address only the visible tip — artifacts — which is why culture change efforts frequently fail to produce real change.
            </div>
          )}
          {chosen && (
            <div style={{ paddingTop: 8 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10 }}>
                <div style={{ width: 12, height: 12, borderRadius: 2, background: chosen.color, flexShrink: 0 }} />
                <strong style={{ fontSize: 16 }}>{chosen.label}</strong>
              </div>
              <div style={{ marginBottom: 12 }}><Badge variant="default">{chosen.depth}</Badge></div>

              <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--text-muted)' }}>Examples in IT organisations:</p>
              <ul style={{ margin: '0 0 16px', paddingLeft: 18, fontSize: 14, lineHeight: 1.8 }}>
                {chosen.examples.map(e => <li key={e}>{e}</li>)}
              </ul>

              <div style={{ padding: '10px 12px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', border: `1px solid ${chosen.color}40`, fontSize: 13, lineHeight: 1.7 }}>
                <strong>Change note:</strong> {chosen.changeNote}
              </div>
            </div>
          )}
        </div>
      </div>

      <div style={{ marginTop: 28, padding: '12px 14px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', border: '1px solid var(--border)', fontSize: 13, lineHeight: 1.7 }}>
        <strong>Key insight:</strong> Changing only the artifact layer (e.g. updating the post-mortem template) without addressing the underlying assumption (e.g. "outages reflect individual competence") produces compliance — engineers follow the new template while still experiencing and expressing blame. Real culture change requires sustained work at Level 3.
      </div>
    </div>
  );
}
