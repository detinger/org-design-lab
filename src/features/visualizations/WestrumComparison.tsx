import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const COLUMNS = [
  { id: 'pathological', label: 'Pathological', color: '#dc2626', subtitle: 'Power-oriented' },
  { id: 'bureaucratic', label: 'Bureaucratic', color: '#d97706', subtitle: 'Rule-oriented' },
  { id: 'generative', label: 'Generative', color: '#16a34a', subtitle: 'Performance-oriented' },
] as const;

type Culture = (typeof COLUMNS)[number]['id'];

interface Row {
  dimension: string;
  pathological: string;
  bureaucratic: string;
  generative: string;
}

const ROWS: Row[] = [
  {
    dimension: 'Information flow',
    pathological: 'Information is withheld or hidden for political reasons.',
    bureaucratic: 'Information may arrive, but can be ignored or diluted as it passes through layers.',
    generative: 'Information is actively sought and shared across teams and levels.',
  },
  {
    dimension: 'Failure and incidents',
    pathological: 'Failures are hidden; messengers are shot or punished.',
    bureaucratic: 'Failures are investigated for rule compliance; justice is served.',
    generative: 'Failures are treated as learning opportunities; the system (not the person) is the focus.',
  },
  {
    dimension: 'Cross-team collaboration',
    pathological: 'Cooperation is discouraged; silos protect power bases.',
    bureaucratic: 'Cooperation is allowed but filtered through formal channels.',
    generative: 'Risks and responsibilities are shared; collaboration is the default.',
  },
  {
    dimension: 'New ideas',
    pathological: 'Novelty is a threat; it challenges existing power structures.',
    bureaucratic: 'New ideas face bureaucratic resistance ("not how we do things here").',
    generative: 'New ideas are actively implemented when they survive scrutiny.',
  },
  {
    dimension: 'Response to messengers of bad news',
    pathological: '"Messengers are shot" — people who raise problems are punished.',
    bureaucratic: '"Messengers are tolerated" — problems can be raised but may be dismissed.',
    generative: '"Messengers are trained" — raising problems is valued as part of system improvement.',
  },
  {
    dimension: 'Failures of process',
    pathological: 'Process failures are used as political tools against rivals.',
    bureaucratic: 'Process failures trigger compliance reviews and rule additions.',
    generative: 'Process failures trigger root-cause analysis and system improvement.',
  },
  {
    dimension: 'DORA / DevOps correlation',
    pathological: 'Low deployment frequency; high change failure rate; long recovery time. Engineers cannot surface problems without career risk.',
    bureaucratic: 'Moderate performance: gated processes provide stability but constrain throughput. Reviews slow deployment frequency.',
    generative: 'Highest deployment frequency; lowest change failure rate; shortest mean time to restore. DORA research: generative culture is the strongest predictor of software delivery performance.',
  },
];

export function WestrumComparison() {
  const [highlight, setHighlight] = useState<Culture | null>(null);

  return (
    <div style={{ maxWidth: 900 }}>
      <Link to="/encyclopedia/westrum-culture" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-muted)', textDecoration: 'none', marginBottom: 20 }}>
        <ArrowLeft size={14} aria-hidden="true" /> Westrum Culture Typology
      </Link>

      <h1 style={{ marginBottom: 6 }}>Westrum Culture Comparison</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 20, maxWidth: '66ch', fontSize: 14 }}>
        Ron Westrum's three-type model — originally from healthcare and aerospace — describes how organisations handle information and safety. DORA research validated it as the strongest cultural predictor of software delivery performance.
      </p>

      {/* Column selector */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        {COLUMNS.map(col => (
          <button
            key={col.id}
            onClick={() => setHighlight(h => h === col.id ? null : col.id)}
            style={{
              padding: '6px 14px', borderRadius: 'var(--radius-sm)', fontSize: 13, fontWeight: 600,
              border: `2px solid ${col.color}`,
              background: highlight === col.id ? col.color : 'transparent',
              color: highlight === col.id ? 'white' : col.color,
              cursor: 'pointer', transition: 'all 0.15s',
            }}
          >
            {col.label}
          </button>
        ))}
        {highlight && (
          <button onClick={() => setHighlight(null)} style={{ padding: '6px 14px', borderRadius: 'var(--radius-sm)', fontSize: 13, border: '1px solid var(--border)', background: 'transparent', cursor: 'pointer', color: 'var(--text-muted)' }}>
            Show all
          </button>
        )}
      </div>

      {/* Comparison table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr>
              <th scope="col" style={{ padding: '8px 10px', borderBottom: '2px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)', width: '15%' }}>Dimension</th>
              {COLUMNS.map(col => (
                <th
                  key={col.id}
                  scope="col"
                  style={{
                    padding: '8px 10px',
                    borderBottom: `2px solid ${col.color}`,
                    textAlign: 'left',
                    width: '28.33%',
                    opacity: highlight && highlight !== col.id ? 0.3 : 1,
                    transition: 'opacity 0.15s',
                  }}
                >
                  <span style={{ color: col.color, fontWeight: 700 }}>{col.label}</span>
                  <br />
                  <span style={{ fontSize: 11, fontWeight: 400, color: 'var(--text-muted)' }}>{col.subtitle}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row, i) => (
              <tr key={row.dimension} style={{ background: i % 2 === 0 ? 'var(--bg-surface)' : 'transparent' }}>
                <td style={{ padding: '9px 10px', borderBottom: '1px solid var(--border)', verticalAlign: 'top', fontWeight: 600, color: 'var(--text-muted)', fontSize: 12 }}>
                  {row.dimension}
                </td>
                {COLUMNS.map(col => (
                  <td
                    key={col.id}
                    style={{
                      padding: '9px 10px',
                      borderBottom: '1px solid var(--border)',
                      verticalAlign: 'top',
                      lineHeight: 1.6,
                      opacity: highlight && highlight !== col.id ? 0.25 : 1,
                      transition: 'opacity 0.15s',
                      background: highlight === col.id ? `${col.color}08` : undefined,
                    }}
                  >
                    {row[col.id]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop: 20, padding: '12px 14px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', border: '1px solid var(--border)', fontSize: 13, lineHeight: 1.7 }}>
        <strong>DORA finding:</strong> Generative culture is the most powerful predictor of software delivery performance (lead time, deployment frequency, change failure rate, mean time to restore) — more predictive than technology choices or process frameworks. The causal mechanism is information flow: teams that share information about failures and risks catch problems earlier and recover faster.
      </div>
    </div>
  );
}
