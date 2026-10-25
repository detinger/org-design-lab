import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Callout } from '@/components/ui/Callout';
import { Card } from '@/components/ui/Card';
import { CHALLENGES } from '@/data/challenges';
import { ecommerceInitial, ecommerceTarget } from '@/data/cases/ecommerce-checkout';
import type { OrganizationDocument } from '@/domain/organization/schema';
import { analyzeConway, analyzeValueStreams, isService, isTeamLike } from '@/domain/organization/topology';
import { assessCognitiveLoad } from '@/domain/organization/cognitive-load';

const backLink: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13,
  color: 'var(--text-muted)', textDecoration: 'none', marginBottom: 20,
};
const cell: React.CSSProperties = { padding: '6px 8px', borderBottom: '1px solid var(--border)', textAlign: 'left', verticalAlign: 'top' };

function indicators(doc: OrganizationDocument) {
  const conway = analyzeConway(doc);
  const streams = analyzeValueStreams(doc);
  const loads = assessCognitiveLoad(doc);
  const handoffs = (id: string) => streams.find(s => s.valueStreamId === id)?.handoffs ?? '—';
  return {
    teams: doc.units.filter(u => isTeamLike(u) && !isService(u)).length,
    savedAddress: handoffs('vs-saved-address'),
    payByCard: handoffs('vs-pay-by-card'),
    congruence: conway.congruence === null ? '—' : `${Math.round(conway.congruence * 100)}%`,
    unsupported: conway.unsupported.length,
    overloaded: loads.filter(l => l.status === 'over').length,
  };
}

function EcommerceCase() {
  const before = indicators(ecommerceInitial);
  const after = indicators(ecommerceTarget);
  const rows: Array<[string, keyof typeof before]> = [
    ['Teams', 'teams'],
    ['Hand-offs: saved checkout address', 'savedAddress'],
    ['Hand-offs: pay by card', 'payByCard'],
    ['Socio-technical congruence', 'congruence'],
    ['Dependencies without team interaction', 'unsupported'],
    ['Teams over the load-proxy threshold (default weights)', 'overloaded'],
  ];
  const challenges = CHALLENGES.filter(c => c.initialDocumentId === 'ecommerce-initial');
  const studio = (sample: string, view: string) => `/studio?sample=${sample}&view=${view}`;

  return (
    <>
      <h1 style={{ marginBottom: 8 }}>E-commerce checkout redesign</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 20, maxWidth: '66ch' }}>Flagship case · fictional · ~120 people</p>

      <Callout variant="info" title="Brief">{ecommerceInitial.scenario?.context}</Callout>

      <h2 style={{ fontSize: 17, margin: '24px 0 8px' }}>Goal and constraints</h2>
      <p style={{ fontSize: 14, margin: '0 0 6px' }}>{ecommerceInitial.designIntent.strategicGoal}</p>
      <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, lineHeight: 1.7 }}>
        {ecommerceInitial.designIntent.constraints?.map(c => <li key={c}>{c}</li>)}
      </ul>

      <h2 style={{ fontSize: 17, margin: '24px 0 8px' }}>Inspect the current design</h2>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: 14 }}>
        <Link to={studio('ecommerce-initial', 'org-chart')}>Reporting structure</Link>
        <Link to={studio('ecommerce-initial', 'team-topologies')}>Teams and hand-offs</Link>
        <Link to={studio('ecommerce-initial', 'architecture')}>Services and ownership</Link>
      </div>

      <h2 style={{ fontSize: 17, margin: '24px 0 8px' }}>Structural indicators: current vs. reference redesign</h2>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ borderCollapse: 'collapse', fontSize: 14, minWidth: 480 }}>
          <thead>
            <tr style={{ color: 'var(--text-muted)' }}>
              <th scope="col" style={cell}>Indicator</th>
              <th scope="col" style={cell}>Component teams</th>
              <th scope="col" style={cell}>Reference redesign</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, key]) => (
              <tr key={key}>
                <th scope="row" style={{ ...cell, fontWeight: 500 }}>{label}</th>
                <td style={{ ...cell, fontVariantNumeric: 'tabular-nums' }}>{before[key]}</td>
                <td style={{ ...cell, fontVariantNumeric: 'tabular-nums' }}>{after[key]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={{ fontSize: 13, color: 'var(--text-muted)', maxWidth: '66ch' }}>
        Computed live from the two model files. These are structural indicators under stated assumptions, not
        predicted lead times; the redesign also has costs (skills stream teams must learn, release controls the payment
        provider must accept). <Link to={studio('ecommerce-target', 'team-topologies')}>Open the reference redesign</Link>.
      </p>

      <h2 style={{ fontSize: 17, margin: '24px 0 8px' }}>Work on it</h2>
      <div style={{ display: 'grid', gap: 10 }}>
        {challenges.map(c => (
          <Link key={c.id} to={`/challenges/${c.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
            <Card>
              <div style={{ fontWeight: 600 }}>{c.code}: {c.title}</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{c.summary}</div>
            </Card>
          </Link>
        ))}
      </div>

      <Callout variant="info" title="Still to come for this case">
        Org Topologies, unFIX and LeSS lenses (Phase 5) and same-seed flow simulations (Phase 6).
      </Callout>
    </>
  );
}

export default function CasePage() {
  const { caseId } = useParams<{ caseId: string }>();
  return (
    <div style={{ maxWidth: 900 }}>
      <Link to="/cases" style={backLink}>
        <ArrowLeft size={14} aria-hidden="true" />
        Case Studies
      </Link>
      {caseId === 'ecommerce-platform' ? <EcommerceCase /> : (
        <>
          <h1 style={{ marginBottom: 8 }}>{caseId?.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</h1>
          <Callout variant="info" title="Planned case">
            This case is planned for the Phase 8 case library. The e-commerce flagship case is available now.
          </Callout>
        </>
      )}
    </div>
  );
}
