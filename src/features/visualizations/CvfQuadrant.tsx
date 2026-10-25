import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

interface Quadrant {
  id: string;
  name: string;
  subtitle: string;
  position: { col: 1 | 2; row: 1 | 2 };
  color: string;
  focus: string;
  values: string[];
  itScenario: string;
  strength: string;
  risk: string;
}

const QUADRANTS: Quadrant[] = [
  {
    id: 'clan',
    name: 'Clan',
    subtitle: 'Internal · Flexible',
    position: { col: 1, row: 1 },
    color: '#10b981',
    focus: 'Collaboration, participation, loyalty, human development',
    values: ['Teamwork and cohesion', 'Employee development', 'Mentoring and morale', 'Consensus-based decisions'],
    itScenario: 'A new team being onboarded uses daily stand-ups that start with personal check-ins; engineers help each other; mistakes are shared openly within the team; the team lead acts as a coach rather than a controller.',
    strength: 'High psychological safety; low turnover; strong knowledge sharing; good at navigating ambiguity together.',
    risk: 'Can become too consensual; hard to make unpopular decisions; may under-deliver in competitive markets.',
  },
  {
    id: 'adhocracy',
    name: 'Adhocracy',
    subtitle: 'External · Flexible',
    position: { col: 2, row: 1 },
    color: '#f59e0b',
    focus: 'Innovation, agility, experimentation, growth through product leadership',
    values: ['New ideas and prototyping', 'Tolerance for ambiguity', 'Entrepreneurial risk-taking', 'Speed over process'],
    itScenario: 'A product company runs two-day hackathons for feature ideas; teams can deploy new experiments daily; failed experiments are celebrated as learning; engineers are encouraged to explore new technologies.',
    strength: 'Fast innovation; high adaptability; attracts creative talent; generates new products and revenue.',
    risk: 'Can become chaotic; insufficient controls create incidents; hard to sustain in regulated environments.',
  },
  {
    id: 'hierarchy',
    name: 'Hierarchy',
    subtitle: 'Internal · Stable',
    position: { col: 1, row: 2 },
    color: '#6366f1',
    focus: 'Control, consistency, efficiency, formal procedures, accountability',
    values: ['Formal rules and policies', 'Stability and predictability', 'Efficiency and repeatability', 'Clear accountability chains'],
    itScenario: 'An IT operations team follows ITIL change management: every change has a written impact assessment, a rollback plan, and approval from a change advisory board. Processes are documented, auditable, and reproducible.',
    strength: 'Reliable; auditable; reduces errors in high-stakes operations; meets regulatory requirements; scales predictably.',
    risk: 'Slow to adapt; innovation is stifled; bureaucracy grows; can frustrate high-performing engineers who need autonomy.',
  },
  {
    id: 'market',
    name: 'Market',
    subtitle: 'External · Stable',
    position: { col: 2, row: 2 },
    color: '#ef4444',
    focus: 'Results, competition, achievement, goal orientation, external customer focus',
    values: ['Competitive advantage', 'Hitting measurable targets', 'Customer results orientation', 'Speed to market'],
    itScenario: 'An engineering team competes on individual velocity metrics; quarterly bonuses are tied to features shipped; the team prioritises delivery speed; engineers are recognised for output, not collaboration.',
    strength: 'Drives performance; clear accountability; works well in competitive product markets; motivates results-oriented people.',
    risk: 'Can create metric gaming (Goodhart\'s Law); may sacrifice quality; teamwork and knowledge sharing decline; burnout.',
  },
];

export function CvfQuadrant() {
  const [active, setActive] = useState<string | null>(null);

  const chosen = QUADRANTS.find(q => q.id === active);

  const cell: React.CSSProperties = {
    padding: '12px 14px',
    borderRadius: 'var(--radius-sm)',
    cursor: 'pointer',
    border: '2px solid transparent',
    transition: 'opacity 0.15s, border-color 0.15s',
    minHeight: 100,
  };

  return (
    <div style={{ maxWidth: 820 }}>
      <Link to="/encyclopedia/cvf-culture" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-muted)', textDecoration: 'none', marginBottom: 20 }}>
        <ArrowLeft size={14} aria-hidden="true" /> Competing Values Framework
      </Link>

      <h1 style={{ marginBottom: 6 }}>CVF Quadrant Explorer</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 24, maxWidth: '66ch', fontSize: 14 }}>
        The Competing Values Framework maps culture along two axes. Click a quadrant to see its IT scenario, strengths, and risks.
      </p>

      {/* Axis labels */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0, position: 'relative' }}>
        {/* Column headers */}
        <div style={{ textAlign: 'center', fontSize: 12, fontWeight: 600, color: 'var(--text-subtle)', paddingBottom: 6 }}>Internal focus</div>
        <div style={{ textAlign: 'center', fontSize: 12, fontWeight: 600, color: 'var(--text-subtle)', paddingBottom: 6 }}>External focus</div>
      </div>

      {/* Row label: Flexible */}
      <div style={{ display: 'flex', alignItems: 'stretch' }}>
        <div style={{ writingMode: 'vertical-lr', transform: 'rotate(180deg)', fontSize: 12, fontWeight: 600, color: 'var(--text-subtle)', paddingRight: 8, display: 'flex', alignItems: 'center' }}>
          Flexibility
        </div>
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8 }}>
          {QUADRANTS.filter(q => q.position.row === 1).map(q => (
            <button
              key={q.id}
              onClick={() => setActive(a => a === q.id ? null : q.id)}
              style={{
                ...cell,
                background: `${q.color}22`,
                borderColor: active === q.id ? q.color : active === null ? 'transparent' : 'transparent',
                opacity: active !== null && active !== q.id ? 0.4 : 1,
                textAlign: 'left',
              }}
            >
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: q.color, flexShrink: 0 }} />
                <strong style={{ fontSize: 15 }}>{q.name}</strong>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{q.subtitle}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6, lineHeight: 1.5 }}>{q.focus}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Row label: Stable */}
      <div style={{ display: 'flex', alignItems: 'stretch' }}>
        <div style={{ writingMode: 'vertical-lr', transform: 'rotate(180deg)', fontSize: 12, fontWeight: 600, color: 'var(--text-subtle)', paddingRight: 8, display: 'flex', alignItems: 'center' }}>
          Stability
        </div>
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {QUADRANTS.filter(q => q.position.row === 2).map(q => (
            <button
              key={q.id}
              onClick={() => setActive(a => a === q.id ? null : q.id)}
              style={{
                ...cell,
                background: `${q.color}22`,
                borderColor: active === q.id ? q.color : 'transparent',
                opacity: active !== null && active !== q.id ? 0.4 : 1,
                textAlign: 'left',
              }}
            >
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: q.color, flexShrink: 0 }} />
                <strong style={{ fontSize: 15 }}>{q.name}</strong>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{q.subtitle}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6, lineHeight: 1.5 }}>{q.focus}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Detail panel */}
      {chosen && (
        <div style={{ marginTop: 20, padding: '14px 16px', borderRadius: 'var(--radius-sm)', border: `1px solid ${chosen.color}60`, background: 'var(--bg-surface)' }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
            <div style={{ width: 14, height: 14, borderRadius: '50%', background: chosen.color }} />
            <strong style={{ fontSize: 16 }}>{chosen.name}</strong>
            <Badge variant="default">{chosen.subtitle}</Badge>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 14 }}>
            <div>
              <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', margin: '0 0 6px' }}>Values in this quadrant:</p>
              <ul style={{ margin: 0, paddingLeft: 16, fontSize: 13, lineHeight: 1.8 }}>
                {chosen.values.map(v => <li key={v}>{v}</li>)}
              </ul>
            </div>
            <div>
              <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', margin: '0 0 6px' }}>IT scenario:</p>
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.7 }}>{chosen.itScenario}</p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
            <div style={{ padding: '8px 10px', borderRadius: 'var(--radius-sm)', background: '#10b98112', border: '1px solid #10b98130' }}>
              <p style={{ margin: '0 0 4px', fontSize: 12, fontWeight: 600 }}>Strengths</p>
              <p style={{ margin: 0, fontSize: 12, lineHeight: 1.6 }}>{chosen.strength}</p>
            </div>
            <div style={{ padding: '8px 10px', borderRadius: 'var(--radius-sm)', background: '#ef444412', border: '1px solid #ef444430' }}>
              <p style={{ margin: '0 0 4px', fontSize: 12, fontWeight: 600 }}>Risks</p>
              <p style={{ margin: 0, fontSize: 12, lineHeight: 1.6 }}>{chosen.risk}</p>
            </div>
          </div>
        </div>
      )}

      {!chosen && (
        <p style={{ marginTop: 16, fontSize: 13, color: 'var(--text-muted)' }}>
          No quadrant is universally best — the right profile depends on strategy, environment, and the nature of the work. Most organisations need elements of all four quadrants; the key is knowing which tensions are present and managing them deliberately.
        </p>
      )}
    </div>
  );
}
