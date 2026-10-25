import React from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Download, Printer } from 'lucide-react';
import { Callout } from '@/components/ui/Callout';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CASE_BY_ID, CASE_DOCUMENTS } from '@/data/cases';
import type { CaseMode, CaseStudy } from '@/domain/cases/schema';
import type { OrganizationDocument } from '@/domain/organization/schema';
import { isService, isTeamLike } from '@/domain/organization/topology';

const backLink: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-muted)', textDecoration: 'none', marginBottom: 20 };
const sectionHeading: React.CSSProperties = { fontSize: 17, margin: '24px 0 8px' };
const listStyle: React.CSSProperties = { margin: 0, paddingLeft: 20, fontSize: 14, lineHeight: 1.7 };
const cell: React.CSSProperties = { padding: '7px 9px', borderBottom: '1px solid var(--border)', textAlign: 'left', verticalAlign: 'top' };

function snapshotIndicators(doc: OrganizationDocument) {
  const services = doc.units.filter(isService);
  const serviceIds = new Set(services.map(service => service.id));
  const owned = new Set(doc.relations.filter(r => r.kind === 'owns' && serviceIds.has(r.targetId)).map(r => r.targetId));
  return {
    teams: doc.units.filter(u => isTeamLike(u) && !isService(u)).length,
    recurringDependencies: doc.relations.filter(r => r.kind === 'depends-on' && !serviceIds.has(r.sourceId)).length,
    selfServiceInteractions: doc.relations.filter(r => r.interactionMode === 'x-as-a-service').length,
    serviceOwnership: `${owned.size}/${services.length}`,
  };
}

function downloadCaseReport(caseStudy: CaseStudy, mode: CaseMode, initial: OrganizationDocument, target?: OrganizationDocument) {
  const lines = [
    `# ${caseStudy.title}`, '', `Mode: ${mode}`, `Source status: ${caseStudy.sourceStatus}`, `Scale: ${caseStudy.scale}`, '',
    '## Brief', caseStudy.context, '', '## Strategy', ...caseStudy.strategy.map(x => `- ${x}`), '',
    '## Workstreams', ...caseStudy.workstreams.map(x => `- ${x}`), '', '## Constraints', ...caseStudy.constraints.map(x => `- ${x}`), '', '## Risks', ...caseStudy.risks.map(x => `- ${x}`), '',
    '## Symptoms', ...caseStudy.symptoms.map(x => `- ${x}`), '', '## Suggested experiments', ...caseStudy.suggestedExperiments.map(x => `- ${x}`), '',
    '## Discussion questions', ...caseStudy.discussionQuestions.map(x => `- ${x}`), '', '## Model inventory',
    `- Current snapshot: ${initial.units.length} units, ${initial.relations.length} relations`,
    ...(target ? [`- Reference snapshot: ${target.units.length} units, ${target.relations.length} relations`] : []), '',
    'This teaching case is fictional. Recommendations are hypotheses to test, not predicted outcomes.',
  ];
  const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/markdown' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${caseStudy.id}-${mode}-case-report.md`;
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function CasePage() {
  const { caseId } = useParams<{ caseId: string }>();
  const [params, setParams] = useSearchParams();
  const resolvedCaseId = caseId === 'e-commerce-platform' ? 'ecommerce-platform' : caseId;
  const caseStudy = resolvedCaseId ? CASE_BY_ID.get(resolvedCaseId) : undefined;
  if (!caseStudy) return <div><Link to="/cases" style={backLink}><ArrowLeft size={14} />Case Studies</Link><h1>Case not found</h1></div>;

  const requested = params.get('mode');
  const mode: CaseMode = requested === 'unguided' || !caseStudy.modes.includes('guided') ? 'unguided' : 'guided';
  const initial = CASE_DOCUMENTS[caseStudy.initialDocumentId]!;
  const target = caseStudy.targetDocumentId ? CASE_DOCUMENTS[caseStudy.targetDocumentId] : undefined;
  const before = snapshotIndicators(initial);
  const after = target ? snapshotIndicators(target) : undefined;
  const studio = (documentId: string, view = 'org-chart') => `/studio?sample=${documentId}&view=${view}`;

  return (
    <article style={{ maxWidth: 920 }} className="print-report">
      <Link to="/cases" style={backLink} className="no-print"><ArrowLeft size={14} aria-hidden="true" />Case Studies</Link>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
        <div><h1 style={{ marginBottom: 8 }}>{caseStudy.title}</h1><p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>{caseStudy.scale} · {caseStudy.sourceStatus} teaching case</p></div>
        <div className="no-print" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button size="sm" onClick={() => window.print()}><Printer size={14} aria-hidden="true" /> Print</Button>
          <Button size="sm" onClick={() => downloadCaseReport(caseStudy, mode, initial, target)}><Download size={14} aria-hidden="true" /> Export .md</Button>
        </div>
      </div>
      {caseStudy.modes.length === 2 && (
        <div className="no-print" style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 18 }} aria-label="Case study mode">
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Study mode:</span>
          <Button size="sm" variant={mode === 'guided' ? 'selected' : 'ghost'} onClick={() => setParams({ mode: 'guided' }, { replace: true })} aria-pressed={mode === 'guided'}>Guided</Button>
          <Button size="sm" variant={mode === 'unguided' ? 'selected' : 'ghost'} onClick={() => setParams({ mode: 'unguided' }, { replace: true })} aria-pressed={mode === 'unguided'}>Unguided</Button>
        </div>
      )}
      <Callout variant="info" title="Brief">{caseStudy.context}</Callout>
      <h2 style={sectionHeading}>Strategy and constraints</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
        <Card><h3>Strategic intent</h3><ul style={listStyle}>{caseStudy.strategy.map(x => <li key={x}>{x}</li>)}</ul></Card>
        <Card><h3>Constraints</h3><ul style={listStyle}>{caseStudy.constraints.map(x => <li key={x}>{x}</li>)}</ul></Card>
      </div>
      <h2 style={sectionHeading}>Inspect the current organization</h2>
      <div className="no-print" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: 14 }}>
        <Link to={studio(caseStudy.initialDocumentId)}>Reporting structure</Link>
        <Link to={studio(caseStudy.initialDocumentId, 'team-topologies')}>Teams and interactions</Link>
        <Link to={studio(caseStudy.initialDocumentId, 'architecture')}>Services and ownership</Link>
        {caseStudy.id === 'nimbus-frameworks' && <Link to={studio(caseStudy.initialDocumentId, 'compare')}>Compare four lenses</Link>}
      </div>
      {mode === 'guided' ? (
        <><h2 style={sectionHeading}>Observed symptoms</h2><ul style={listStyle}>{caseStudy.symptoms.map(x => <li key={x}>{x}</li>)}</ul>
          <details style={{ marginTop: 12 }}><summary style={{ cursor: 'pointer', fontWeight: 600 }}>Reveal diagnostic hints</summary><ul style={{ ...listStyle, marginTop: 8 }}>{caseStudy.groundTruthHints.map(x => <li key={x}>{x}</li>)}</ul></details></>
      ) : (
        <Callout variant="warning" title="Unguided analysis">Symptoms and diagnostic hints are intentionally hidden. Inspect the model, state your own observations, and identify evidence that could falsify them before opening a reference design.</Callout>
      )}
      <h2 style={sectionHeading}>Form a hypothesis and redesign</h2>
      <p style={{ color: 'var(--text-muted)' }}>Recommended workstream sequence:</p>
      <ol style={{ ...listStyle, marginBottom: 10 }}>{caseStudy.workstreams.map(x => <li key={x}>{x}</li>)}</ol>
      <ol style={listStyle}><li>Describe one structural cause—not just a visible symptom.</li><li>Name the decision rights, capabilities, or interaction modes that would change.</li><li>State a counterargument and a stop condition.</li><li>Choose measures that could show benefit and harm.</li></ol>
      {target && after && (
        <><h2 style={sectionHeading}>Current vs. reference snapshot</h2><div style={{ overflowX: 'auto' }}>
          <table style={{ borderCollapse: 'collapse', fontSize: 14, minWidth: 520 }}><caption className="sr-only">Structural comparison of current and reference organization snapshots</caption><thead><tr><th style={cell}>Structural indicator</th><th style={cell}>Current</th><th style={cell}>Reference</th></tr></thead>
            <tbody><tr><th scope="row" style={cell}>Teams</th><td style={cell}>{before.teams}</td><td style={cell}>{after.teams}</td></tr><tr><th scope="row" style={cell}>Recurring team dependencies</th><td style={cell}>{before.recurringDependencies}</td><td style={cell}>{after.recurringDependencies}</td></tr><tr><th scope="row" style={cell}>Explicit self-service interactions</th><td style={cell}>{before.selfServiceInteractions}</td><td style={cell}>{after.selfServiceInteractions}</td></tr><tr><th scope="row" style={cell}>Services with named owners</th><td style={cell}>{before.serviceOwnership}</td><td style={cell}>{after.serviceOwnership}</td></tr></tbody>
          </table></div><p style={{ fontSize: 13, color: 'var(--text-muted)', maxWidth: '70ch' }}>These are structural facts computed from the model, not predicted performance. The reference is one alternative with explicit trade-offs.</p>
          <div className="no-print" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}><Link to={studio(caseStudy.targetDocumentId!)}>Inspect reference redesign</Link>{caseStudy.simulationScenarioId && <Link to="/simulate">Run paired simulation</Link>}</div></>
      )}
      <h2 style={sectionHeading}>Suggested safe-to-try experiments</h2><ul style={listStyle}>{caseStudy.suggestedExperiments.map(x => <li key={x}>{x}</li>)}</ul>
      <h2 style={sectionHeading}>Risks and counterarguments</h2><ul style={listStyle}>{caseStudy.risks.map(x => <li key={x}>{x}</li>)}</ul>
      <h2 style={sectionHeading}>Discussion</h2><ol style={listStyle}>{caseStudy.discussionQuestions.map(x => <li key={x}>{x}</li>)}</ol>
      <div style={{ marginTop: 20, display: 'flex', gap: 8, flexWrap: 'wrap' }}>{caseStudy.conceptIds.map(id => <Link key={id} to={`/encyclopedia/${id}`}><Badge variant="info">{id.replace(/-/g, ' ')}</Badge></Link>)}</div>
    </article>
  );
}
