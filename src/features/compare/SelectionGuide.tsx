import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Callout } from '@/components/ui/Callout';
import { ARTICLE_BY_ID } from '@/data/encyclopedia';
import { selectFrameworks, SELECTION_RULE_COUNT, type DesignProblem, type DesignScope, type EnvironmentType, type SelectionAnswers } from '@/domain/encyclopedia/selection';

const labelStyle: React.CSSProperties = { display: 'grid', gap: 5, fontSize: 13, color: 'var(--text-muted)' };
const inputStyle: React.CSSProperties = { border: '1px solid var(--border)', borderRadius: 6, padding: '8px 10px', background: 'var(--bg-elevated)', color: 'var(--text)' };

function useAnswers() {
  return useState<SelectionAnswers>({ problem: 'structure', scope: 'multi-team', environment: 'mixed', regulated: false });
}

export function FrameworkGuide() {
  const [answers, setAnswers] = useAnswers();
  const recommendations = useMemo(() => selectFrameworks(answers), [answers]);
  return <div>
    <p style={{ color: 'var(--text-muted)', maxWidth: '70ch' }}>Answer four questions to shortlist lenses. Results are computed by {SELECTION_RULE_COUNT} visible deterministic rules—no model call, hidden score, or claim that one framework is universally best.</p>
    <AnswerForm answers={answers} setAnswers={setAnswers} />
    <h2 style={{ fontSize: 18, marginTop: 24 }}>Suggested starting lenses</h2>
    <div style={{ display: 'grid', gap: 10 }}>{recommendations.map((result, index) => {
      const article = ARTICLE_BY_ID.get(result.conceptId)!;
      return <section key={result.conceptId} style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 14 }}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}><strong>{index + 1}. <Link to={`/encyclopedia/${article.id}`}>{article.title}</Link></strong><span style={{ color: 'var(--text-subtle)', fontSize: 12 }}>rule score {result.score}</span></div><ul style={{ margin: '8px 0', paddingLeft: 20 }}>{result.reasons.map(reason => <li key={reason}>{reason}</li>)}</ul><p style={{ color: 'var(--text-muted)', fontSize: 13 }}><strong>Limit:</strong> {result.caution}</p></section>;
    })}</div>
    <Callout variant="info" title="Selection rule">Use the first lens to clarify the problem, then compare it with a lens that uses a different unit of analysis. A shortlist is a reading path—not a prescription.</Callout>
  </div>;
}

export function RecommendationPlanner() {
  const [answers, setAnswers] = useAnswers();
  const [hypothesis, setHypothesis] = useState('Giving one outcome-aligned team clearer ownership and a self-service support path will reduce blocked time without weakening control evidence.');
  const recommendations = useMemo(() => selectFrameworks(answers), [answers]);
  const title = `${answers.scope} ${answers.problem} change experiment`;
  const exportReport = () => {
    const lines = [`# ${title}`, '', '## Inputs', `- Problem: ${answers.problem}`, `- Scope: ${answers.scope}`, `- Environment: ${answers.environment}`, `- Regulated: ${answers.regulated ? 'yes' : 'no'}`, '', '## Hypothesis', hypothesis, '', '## Suggested lenses', ...recommendations.map(r => `- ${ARTICLE_BY_ID.get(r.conceptId)?.title}: ${r.reasons.join(' ')} Limit: ${r.caution}`), '', '## Experiment template', '- Boundary and duration: one journey for 6–8 weeks', '- Benefit measures: blocked days, lead time, user task success', '- Harm measures: incidents, control exceptions, cognitive load', '- Stop condition: material safety/control degradation or two review cycles without usable feedback', '', 'Generated deterministically from declared choices. Review with affected people before acting.'];
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/markdown' }));
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'change-recommendation.md'; anchor.click(); URL.revokeObjectURL(url);
  };
  return <div className="print-report">
    <p style={{ color: 'var(--text-muted)', maxWidth: '70ch' }}>Build a transparent change recommendation. The generator combines your stated hypothesis with the same public selection rules used by the guide; it does not predict success.</p>
    <div className="no-print"><AnswerForm answers={answers} setAnswers={setAnswers} /></div>
    <label style={{ ...labelStyle, marginTop: 14 }}>Your causal hypothesis<textarea value={hypothesis} onChange={event => setHypothesis(event.target.value)} rows={4} style={inputStyle} /></label>
    <section style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 16, marginTop: 18 }}>
      <h2>{title}</h2><p><strong>Hypothesis:</strong> {hypothesis}</p>
      <h3>Recommended lenses and why</h3><ul style={{ paddingLeft: 20 }}>{recommendations.map(result => <li key={result.conceptId}><Link to={`/encyclopedia/${result.conceptId}`}>{ARTICLE_BY_ID.get(result.conceptId)?.title}</Link> — {result.reasons.join(' ')} <em>Boundary: {result.caution}</em></li>)}</ul>
      <h3>Safe-to-try experiment</h3><p>Run one journey for 6–8 weeks. Compare blocked days, lead time, user task success, incidents, control exceptions, and reported cognitive load against a baseline. Stop on material safety/control degradation or after two review cycles without usable feedback.</p>
      <h3>Counterargument</h3><p>The observed delay may come from demand volatility, capability gaps, architecture, or incentives rather than ownership. Preserve those as competing explanations and collect evidence that can distinguish them.</p>
      <p style={{ fontSize: 12, color: 'var(--text-subtle)' }}>Generated from problem={answers.problem}, scope={answers.scope}, environment={answers.environment}, regulated={String(answers.regulated)}. No AI inference used.</p>
    </section>
    <div className="no-print" style={{ display: 'flex', gap: 8, marginTop: 12 }}><Button onClick={() => window.print()}>Print recommendation</Button><Button onClick={exportReport}>Export Markdown</Button></div>
  </div>;
}

function AnswerForm({ answers, setAnswers }: { answers: SelectionAnswers; setAnswers: React.Dispatch<React.SetStateAction<SelectionAnswers>> }) {
  return <fieldset style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 14, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}><legend style={{ padding: '0 6px', fontWeight: 600 }}>Decision context</legend>
    <label style={labelStyle}>Primary problem<select value={answers.problem} onChange={e => setAnswers(a => ({ ...a, problem: e.target.value as DesignProblem }))} style={inputStyle}><option value="flow">Flow and delay</option><option value="structure">Team structure</option><option value="governance">Governance</option><option value="culture">Culture and learning</option><option value="uncertainty">Uncertainty</option><option value="measurement">Measurement</option><option value="ai">Human–AI work</option></select></label>
    <label style={labelStyle}>Scope<select value={answers.scope} onChange={e => setAnswers(a => ({ ...a, scope: e.target.value as DesignScope }))} style={inputStyle}><option value="team">One team</option><option value="multi-team">Several teams</option><option value="enterprise">Enterprise</option></select></label>
    <label style={labelStyle}>Environment<select value={answers.environment} onChange={e => setAnswers(a => ({ ...a, environment: e.target.value as EnvironmentType }))} style={inputStyle}><option value="stable">Mostly stable</option><option value="mixed">Mixed</option><option value="uncertain">Highly uncertain</option></select></label>
    <label style={{ ...labelStyle, display: 'flex', alignItems: 'center', gap: 8, alignSelf: 'end', paddingBottom: 8 }}><input type="checkbox" checked={answers.regulated} onChange={e => setAnswers(a => ({ ...a, regulated: e.target.checked }))} />Regulated or safety-critical</label>
  </fieldset>;
}
