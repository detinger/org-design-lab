import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

interface StructureType {
  id: string;
  label: string;
  description: string;
  pros: string[];
  cons: string[];
  bestFor: string;
  itExample: string;
  svgContent: React.ReactNode;
}

const STRUCTURES: StructureType[] = [
  {
    id: 'functional',
    label: 'Functional (Silo)',
    description: 'Teams are grouped by technical specialty (Frontend, Backend, QA, DevOps, Security). Cross-functional features require coordination across all silos.',
    pros: ['Deep expertise in each specialty', 'Shared tooling and standards within a function', 'Clear career ladders within the function', 'Efficient use of specialists (no duplication)'],
    cons: ['Every feature needs multiple teams', 'High coordination overhead and hand-offs', 'Optimise for the function, not the product', 'Conway\'s Law: system architecture mirrors functional structure'],
    bestFor: 'Stable, predictable work with low variety. Regulated environments where specialist accountability is required.',
    itExample: 'A traditional enterprise IT department: separate Security, Infrastructure, Applications, and Service Desk teams. Each change request traverses all four departments.',
    svgContent: (
      <svg viewBox="0 0 280 160" style={{ width: '100%', height: 'auto' }}>
        {/* Root */}
        <rect x="115" y="10" width="50" height="25" rx="3" fill="var(--bg-elevated)" stroke="var(--border)" strokeWidth="1.5" />
        <text x="140" y="27" textAnchor="middle" fontSize="9" fill="var(--text)">CTO</text>
        {/* Lines to functions */}
        {[40, 100, 160, 220].map(x => (
          <g key={x}>
            <line x1="140" y1="35" x2={x + 20} y2="65" stroke="var(--border)" strokeWidth="1.5" />
            <rect x={x} y="65" width="40" height="25" rx="3" fill="var(--bg-surface)" stroke="var(--border)" strokeWidth="1.5" />
          </g>
        ))}
        <text x="60" y="82" textAnchor="middle" fontSize="8" fill="var(--text)">FE</text>
        <text x="120" y="82" textAnchor="middle" fontSize="8" fill="var(--text)">BE</text>
        <text x="180" y="82" textAnchor="middle" fontSize="8" fill="var(--text)">QA</text>
        <text x="240" y="82" textAnchor="middle" fontSize="8" fill="var(--text)">DevOps</text>
        {/* Feature crosses all */}
        <path d="M40 110 Q60 100 120 110 Q160 118 200 110 Q230 104 260 110" stroke="#3b82f6" strokeWidth="2" fill="none" strokeDasharray="4 3" />
        <text x="140" y="130" textAnchor="middle" fontSize="8" fill="#3b82f6">Feature X traverses all functions →</text>
      </svg>
    ),
  },
  {
    id: 'divisional',
    label: 'Divisional (Product)',
    description: 'Teams are grouped by product, market, or customer segment. Each division has its own functional capabilities.',
    pros: ['Each division owns its product end to end', 'Faster decision-making within a division', 'Reduces cross-team dependencies for standard work', 'Clear P&L accountability per product'],
    cons: ['Duplication of capability across divisions (e.g. multiple QA teams)', 'Harder to share specialists (e.g. security)', 'Risk of inconsistent practices across divisions', 'Coordination between divisions still needed for shared infrastructure'],
    bestFor: 'Companies with multiple products or markets. Independent product lines with distinct customer needs.',
    itExample: 'A software company with Search, Payments, and Accounts product divisions. Each division has its own engineers, PMs, and QA. Shared infrastructure is a horizontal platform team.',
    svgContent: (
      <svg viewBox="0 0 280 160" style={{ width: '100%', height: 'auto' }}>
        <rect x="115" y="10" width="50" height="25" rx="3" fill="var(--bg-elevated)" stroke="var(--border)" strokeWidth="1.5" />
        <text x="140" y="27" textAnchor="middle" fontSize="9" fill="var(--text)">CPO</text>
        {[40, 120, 200].map((x, i) => (
          <g key={x}>
            <line x1="140" y1="35" x2={x + 25} y2="65" stroke="var(--border)" strokeWidth="1.5" />
            <rect x={x} y="65" width="50" height="25" rx="3" fill="var(--bg-surface)" stroke={['#3b82f6', '#10b981', '#f59e0b'][i]} strokeWidth="2" />
            <text x={x + 25} y="82" textAnchor="middle" fontSize="9" fill="var(--text)">{['Search', 'Payments', 'Accounts'][i]}</text>
            {/* Sub nodes */}
            {[0, 1].map(j => (
              <g key={j}>
                <line x1={x + 10 + j * 25} y1="90" x2={x + 10 + j * 25} y2="115" stroke="var(--border)" strokeWidth="1" />
                <rect x={x + j * 25} y="115" width="20" height="18" rx="2" fill="var(--bg-elevated)" stroke="var(--border)" strokeWidth="1" />
                <text x={x + 10 + j * 25} y="128" textAnchor="middle" fontSize="7" fill="var(--text-muted)">{['Eng', 'QA'][j]}</text>
              </g>
            ))}
          </g>
        ))}
      </svg>
    ),
  },
  {
    id: 'matrix',
    label: 'Matrix',
    description: 'Engineers report to both a functional manager (for career/skills) and a product team lead (for delivery). Dual reporting lines.',
    pros: ['Specialist skill development via functional reporting', 'Product delivery via team lead', 'Flexible allocation of specialists across products', 'Reduces duplication vs pure divisional'],
    cons: ['Engineers receive conflicting priorities from two managers', 'Increased coordination overhead ("two-boss" problem)', 'Ambiguous accountability for outcomes', 'High management complexity; common failure mode in practice'],
    bestFor: 'Large organisations that need to balance specialist depth with cross-functional delivery. Works best when roles and decision rights are very explicitly defined.',
    itExample: 'A consulting firm where engineers report to a Practice Manager (for skills development and certification) and a Delivery Manager per client engagement. Engineers move between engagements quarterly.',
    svgContent: (
      <svg viewBox="0 0 280 160" style={{ width: '100%', height: 'auto' }}>
        {/* Column headers (functional) */}
        {['FE', 'BE', 'QA'].map((f, i) => (
          <g key={f}>
            <rect x={60 + i * 70} y="10" width="50" height="22" rx="3" fill="var(--bg-surface)" stroke="#3b82f6" strokeWidth="1.5" />
            <text x={85 + i * 70} y="25" textAnchor="middle" fontSize="9" fill="#3b82f6">{f}</text>
          </g>
        ))}
        {/* Row headers (product) */}
        {['P1', 'P2'].map((p, i) => (
          <g key={p}>
            <rect x="10" y={45 + i * 50} width="40" height="22" rx="3" fill="var(--bg-surface)" stroke="#10b981" strokeWidth="1.5" />
            <text x="30" y={60 + i * 50} textAnchor="middle" fontSize="9" fill="#10b981">{p}</text>
          </g>
        ))}
        {/* Grid cells */}
        {[0, 1].map(r => [0, 1, 2].map(c => (
          <g key={`${r}-${c}`}>
            <rect x={60 + c * 70} y={45 + r * 50} width="50" height="22" rx="2" fill="var(--bg-elevated)" stroke="var(--border)" strokeWidth="1" />
            <text x={85 + c * 70} y={60 + r * 50} textAnchor="middle" fontSize="8" fill="var(--text-muted)">eng</text>
          </g>
        )))}
        {/* Dual-reporting arrows */}
        <text x="140" y="145" textAnchor="middle" fontSize="8" fill="var(--text-muted)">← product reporting ↔ functional reporting →</text>
      </svg>
    ),
  },
  {
    id: 'network',
    label: 'Network / Platform',
    description: 'A platform team provides shared services (X-as-a-Service) to multiple stream-aligned product teams. Used in Team Topologies and modern platform engineering.',
    pros: ['Product teams own their end-to-end journey', 'Platform reduces cognitive load via self-service', 'Minimal blocking cross-team dependencies', 'Clear team mandates — stream teams focus on customer value'],
    cons: ['Platform team must invest in documentation and golden paths (infrastructure cost)', 'Works only when platform provides genuine self-service, not a gate', 'Stream teams may lack deep infrastructure skills initially', 'Coordination needed when platform capabilities don\'t yet exist'],
    bestFor: 'Fast-moving product companies with multiple independent product lines sharing common infrastructure. Matches Team Topologies stream-aligned + platform model.',
    itExample: 'A fintech with Search, Accounts, and Payments stream teams. A Platform team provides CI/CD pipelines, observability, and auth — all as self-service. Teams deploy independently.',
    svgContent: (
      <svg viewBox="0 0 280 160" style={{ width: '100%', height: 'auto' }}>
        {/* Platform at bottom */}
        <rect x="60" y="115" width="160" height="30" rx="3" fill="var(--bg-surface)" stroke="#6366f1" strokeWidth="2" />
        <text x="140" y="134" textAnchor="middle" fontSize="10" fill="#6366f1" fontWeight="600">Platform Team</text>
        {/* Stream teams */}
        {[40, 120, 200].map((x, i) => (
          <g key={x}>
            <rect x={x} y="40" width="50" height="40" rx="3" fill="var(--bg-surface)" stroke="#10b981" strokeWidth="1.5" />
            <text x={x + 25} y="58" textAnchor="middle" fontSize="9" fill="#10b981">Stream</text>
            <text x={x + 25} y="72" textAnchor="middle" fontSize="9" fill="#10b981">{['A', 'B', 'C'][i]}</text>
            {/* Arrow down to platform */}
            <line x1={x + 25} y1="80" x2={140} y2="115" stroke="#6366f160" strokeWidth="1.5" strokeDasharray="4 3" />
          </g>
        ))}
        <text x="140" y="20" textAnchor="middle" fontSize="8" fill="var(--text-muted)">three independent stream teams</text>
        <text x="140" y="108" textAnchor="middle" fontSize="8" fill="#6366f1">X-as-a-Service (self-service) ↕</text>
      </svg>
    ),
  },
];

export function OrgStructureGallery() {
  const [active, setActive] = useState('functional');

  const chosen = STRUCTURES.find(s => s.id === active)!;

  return (
    <div style={{ maxWidth: 820 }}>
      <Link to="/encyclopedia/administrative-principles-fayol" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-muted)', textDecoration: 'none', marginBottom: 20 }}>
        <ArrowLeft size={14} aria-hidden="true" /> Classical Organisation Design
      </Link>

      <h1 style={{ marginBottom: 6 }}>Org Structure Gallery</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 24, maxWidth: '66ch', fontSize: 14 }}>
        The four most common IT organisation structural patterns. Each diagram shows the reporting and dependency relationships; each has different trade-offs for delivery speed, specialisation, and coordination cost.
      </p>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {STRUCTURES.map(s => (
          <button
            key={s.id}
            onClick={() => setActive(s.id)}
            style={{
              padding: '6px 14px', borderRadius: 'var(--radius-sm)', fontSize: 13,
              border: '1px solid var(--border)',
              background: active === s.id ? 'var(--bg-accent-subtle, var(--bg-surface))' : 'var(--bg-elevated)',
              color: active === s.id ? 'var(--text)' : 'var(--text-muted)',
              fontWeight: active === s.id ? 600 : 400,
              cursor: 'pointer', transition: 'all 0.15s',
            }}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24, alignItems: 'start' }}>
        {/* Diagram */}
        <div style={{ padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg-surface)' }}>
          {chosen.svgContent}
        </div>

        {/* Details */}
        <div>
          <p style={{ fontSize: 14, lineHeight: 1.7, margin: '0 0 14px' }}>{chosen.description}</p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 14 }}>
            <div>
              <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', margin: '0 0 6px' }}>Advantages</p>
              <ul style={{ margin: 0, paddingLeft: 16, fontSize: 13, lineHeight: 1.8 }}>
                {chosen.pros.map(p => <li key={p}>{p}</li>)}
              </ul>
            </div>
            <div>
              <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', margin: '0 0 6px' }}>Disadvantages</p>
              <ul style={{ margin: 0, paddingLeft: 16, fontSize: 13, lineHeight: 1.8 }}>
                {chosen.cons.map(c => <li key={c}>{c}</li>)}
              </ul>
            </div>
          </div>

          <div style={{ padding: '10px 12px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', border: '1px solid var(--border)', fontSize: 13, marginBottom: 10, lineHeight: 1.7 }}>
            <strong>Best for:</strong> {chosen.bestFor}
          </div>
          <div style={{ padding: '10px 12px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', border: '1px solid var(--border)', fontSize: 13, lineHeight: 1.7 }}>
            <strong>IT example:</strong> {chosen.itExample}
          </div>
        </div>
      </div>
    </div>
  );
}
