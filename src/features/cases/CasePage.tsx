import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Check, Download, LayoutTemplate, Printer } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { CASE_BY_ID, caseStepIds } from '@/data/cases';
import { getArticle } from '@/data/encyclopedia/index';
import { getPathForLesson, LESSON_BY_ID } from '@/data/learning/paths';
import type { CaseDecision, CaseOption, CaseStudy, CaseUnit } from '@/domain/cases/schema';
import { useProgress } from '@/lib/persistence/progress';
import { CaseIcon, caseTone } from './tones';
import '@/styles/pages.css';


const KIND_LABEL: Record<CaseUnit['kind'], string> = { team: 'Team', group: 'Group', person: 'Person', service: 'Service', ai: 'AI assistant' };
const VERDICT: Record<CaseOption['verdict'], { label: string; variant: 'success' | 'warning' | 'error' }> = {
  strong: { label: 'Strong', variant: 'success' },
  defensible: { label: 'Defensible', variant: 'warning' },
  weak: { label: 'Weak', variant: 'error' },
};

function downloadCaseReport(c: CaseStudy) {
  const lines = [
    `# ${c.title}: ${c.hook}`, '', `${c.scale} · fictional teaching case`, '', c.summary, '',
    '## Brief', c.context, '', '### Strategic intent', ...c.strategy.map(x => `- ${x}`), '', '### Constraints', ...c.constraints.map(x => `- ${x}`), '',
    '### Current organisation', ...(c.structure.note ? [c.structure.note, ''] : []),
    '| Name | Kind | Mission | Waits for |', '|---|---|---|---|',
    ...c.structure.units.map(u => `| ${u.name} | ${KIND_LABEL[u.kind]} | ${u.mission ?? ''} | ${(u.waitsFor ?? []).join(', ')} |`), '',
    '### Symptoms', ...c.symptoms.map(x => `- ${x}`), '',
    ...c.decisions.flatMap((d, i) => [
      `## Decision ${i + 1}: ${d.title}`, '', d.situation, '', `**${d.question}**`, '',
      ...d.options.map(o => `- **${VERDICT[o.verdict].label}** — ${o.label}\n  ${o.feedback}`), '',
      `> ${d.takeaway}`, '',
    ]),
    '## Debrief', ...c.debrief.paragraphs.flatMap(p => [p, '']),
    '### What this analysis cannot tell you', ...c.debrief.limits.map(x => `- ${x}`), '',
    '### Discuss', ...c.debrief.prompts.map(x => `- ${x}`), '',
    'This teaching case is fictional. Verdicts are reasoned judgements for discussion, not predicted outcomes.',
  ];
  const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/markdown' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${c.id}-case.md`;
  anchor.click();
  URL.revokeObjectURL(url);
}

function ConceptLinks({ ids }: { ids: string[] }) {
  const articles = ids.map(id => getArticle(id)).filter(a => a !== undefined);
  if (articles.length === 0) return null;
  return (
    <div className="pill-row" style={{ marginTop: 12 }}>
      {articles.map(a => (
        <Link key={a.id} to={`/encyclopedia/${a.id}`} className="lrn-chip"><BookOpen size={13} aria-hidden="true" />{a.title}</Link>
      ))}
    </div>
  );
}

function Brief({ c, onStart }: { c: CaseStudy; onStart: () => void }) {
  return (
    <div className="cs-body">
      <h2>Brief</h2>
      <p className="cs-lead">{c.context}</p>
      <div className="cs-cards">
        <div className="card"><h3>Strategic intent</h3><ul>{c.strategy.map(x => <li key={x}>{x}</li>)}</ul></div>
        <div className="card"><h3>Constraints</h3><ul>{c.constraints.map(x => <li key={x}>{x}</li>)}</ul></div>
      </div>
      <h3>Current organisation</h3>
      {c.structure.note && <p className="muted">{c.structure.note}</p>}
      <div className="table-wrap cs-table-wrap">
        <table className="data">
          <caption className="sr-only">Current organisation</caption>
          <thead><tr><th scope="col">Name</th><th scope="col">Kind</th><th scope="col">Mission</th><th scope="col">Waits for</th></tr></thead>
          <tbody>
            {c.structure.units.map(u => (
              <tr key={u.name}>
                <th scope="row">{u.name}</th>
                <td className="muted">{KIND_LABEL[u.kind]}</td>
                <td>{u.mission ?? ''}</td>
                <td className={`cs-waits${u.waitsFor?.length ? '' : ' is-none'}`}>{u.waitsFor?.length ? u.waitsFor.join(', ') : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3>Symptoms</h3>
      <ul className="list-plain">{c.symptoms.map(x => <li key={x}>{x}</li>)}</ul>
      <div className="no-print cs-actions">
        <Button variant="primary" onClick={onStart}>Start the first decision <ArrowRight size={14} aria-hidden="true" /></Button>
        <Link to={`/studio?case=${c.id}`}>Open this organisation in Studio</Link>
      </div>
    </div>
  );
}

function Decision({ decision, index, total, onNext, isLast }: { decision: CaseDecision; index: number; total: number; onNext: () => void; isLast: boolean }) {
  const [chosen, setChosen] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="cs-body">
      <p className="cs-decision-eyebrow">Decision {index + 1} of {total} · {decision.title}</p>
      <p className="cs-lead">{decision.situation}</p>
      <h2 className="cs-question">{decision.question}</h2>
      <div role="radiogroup" aria-label={decision.question} className="cs-options">
        {decision.options.map(o => {
          const selected = chosen === o.id;
          const v = VERDICT[o.verdict];
          return (
            <div key={o.id}>
              <button
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={revealed}
                onClick={() => setChosen(o.id)}
                className={`cs-option${revealed ? ` verdict-${o.verdict}` : ''}`}
              >
                <span className="cs-option-mark" aria-hidden="true" />
                <span className="cs-option-text">
                  {revealed && <span className="cs-verdict"><Badge variant={v.variant}>{v.label}</Badge></span>}
                  {o.label}
                  {revealed && selected && <span className="cs-yours">(your choice)</span>}
                </span>
              </button>
              {revealed && <p className="cs-feedback">{o.feedback}</p>}
            </div>
          );
        })}
      </div>
      {!revealed ? (
        <div className="no-print cs-actions" style={{ marginTop: 16 }}>
          <Button variant="primary" disabled={!chosen} onClick={() => setRevealed(true)}>Check my choice</Button>
        </div>
      ) : (
        <div aria-live="polite" className="cs-takeaway">
          <div className="big-idea"><span className="cs-takeaway-label">Takeaway</span>{decision.takeaway}</div>
          <ConceptLinks ids={decision.conceptIds ?? []} />
          <div className="no-print cs-actions" style={{ marginTop: 18 }}>
            <Button variant="primary" onClick={onNext}>{isLast ? 'Next: debrief' : 'Next'} <ArrowRight size={14} aria-hidden="true" /></Button>
          </div>
        </div>
      )}
    </div>
  );
}

function Debrief({ c, done, onComplete }: { c: CaseStudy; done: boolean; onComplete: () => void }) {
  const lessons = (c.lessonIds ?? [])
    .map(id => ({ lesson: LESSON_BY_ID.get(id), path: getPathForLesson(id) }))
    .filter(x => x.lesson && x.path);
  return (
    <div className="cs-body">
      <h2>Debrief</h2>
      {c.debrief.paragraphs.map((p, i) => <p key={i} className="cs-lead">{p}</p>)}
      <h3>What this analysis cannot tell you</h3>
      <ul className="list-plain">{c.debrief.limits.map(x => <li key={x}>{x}</li>)}</ul>
      <h3>Discuss</h3>
      <ol className="list-plain">{c.debrief.prompts.map(x => <li key={x}>{x}</li>)}</ol>
      {lessons.length > 0 && (
        <>
          <h3>Related lessons</h3>
          <div className="cs-lessons">
            {lessons.map(({ lesson, path }) => (
              <Link key={lesson!.id} to={`/learn/${path!.id}/${lesson!.id}`} className="lrn-tool tone-purple">
                <span className="lrn-tool-icon"><BookOpen size={16} aria-hidden="true" /></span>
                <span><small className="muted">Lesson</small><strong>{lesson!.title}</strong></span>
                <ArrowRight size={16} className="lrn-tool-go" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </>
      )}
      <h3>Concepts</h3>
      <ConceptLinks ids={c.conceptIds} />
      <Link to={`/studio?case=${c.id}`} className="try-card no-print" style={{ marginTop: 22 }}>
        <span className="tile-icon" style={{ width: 40, height: 40, borderRadius: 12, display: 'grid', placeItems: 'center', background: 'var(--accent)', color: 'var(--bg-elevated)', flex: 'none' }}><LayoutTemplate size={20} aria-hidden="true" /></span>
        <span>
          <strong style={{ display: 'block' }}>Design it yourself</strong>
          <span className="muted" style={{ fontSize: 13 }}>Open the current organisation in Studio, change a proposal to match your decisions, and compare it with today.</span>
        </span>
        <span className="go">Open in Studio <ArrowRight size={14} aria-hidden="true" /></span>
      </Link>
      <div className="no-print cs-actions">
        {done
          ? <p className="cs-done"><Check size={16} aria-hidden="true" /> Case complete</p>
          : <Button variant="primary" onClick={onComplete}>Mark case complete</Button>}
      </div>
    </div>
  );
}

export default function CasePage() {
  const { caseId } = useParams<{ caseId: string }>();
  const [params, setParams] = useSearchParams();
  const resolvedCaseId = caseId === 'e-commerce-platform' ? 'ecommerce-platform' : caseId;
  const caseStudy = resolvedCaseId ? CASE_BY_ID.get(resolvedCaseId) : undefined;

  const caseSteps = useProgress(s => s.caseSteps);
  const done = useMemo(() => (resolvedCaseId ? caseSteps[resolvedCaseId] : undefined) ?? {}, [caseSteps, resolvedCaseId]);
  const completeCaseStep = useProgress(s => s.completeCaseStep);
  const resetCase = useProgress(s => s.resetCase);
  const touch = useProgress(s => s.touch);
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    if (caseStudy) touch({ kind: 'case', title: caseStudy.title, to: `/cases/${caseStudy.id}` });
  }, [caseStudy, touch]);

  if (!caseStudy) {
    return (
      <div className="page">
        <Link to="/cases" className="lrn-back"><ArrowLeft size={14} aria-hidden="true" />Cases</Link>
        <h1>Case not found</h1>
      </div>
    );
  }

  const tracked = caseStepIds(caseStudy);
  const completedCount = tracked.filter(id => done[id]).length;
  const steps = [
    { id: 'brief', title: 'Brief', sub: 'Read' },
    ...caseStudy.decisions.map((d, i) => ({ id: d.id, title: d.title, sub: `Decision ${i + 1}` })),
    { id: 'debrief', title: 'Debrief', sub: 'Reflect' },
  ];
  const requested = params.get('step');
  const firstIncomplete = tracked.find(id => !done[id]) ?? 'debrief';
  const currentId = steps.some(s => s.id === requested) ? requested! : completedCount > 0 ? firstIncomplete : 'brief';
  const decisionIndex = caseStudy.decisions.findIndex(d => d.id === currentId);
  const goTo = (stepId: string) => { setParams({ step: stepId }, { replace: true }); window.scrollTo?.(0, 0); };
  const pct = Math.round((completedCount / tracked.length) * 100);

  return (
    <article className={`page lrn-page print-report ${caseTone(caseStudy.id)}`}>
      <header className="lrn-head">
        <Link to="/cases" className="lrn-back no-print"><ArrowLeft size={14} aria-hidden="true" />Cases</Link>
        <div className="lrn-head-main">
          <span className="lrn-head-icon"><CaseIcon id={caseStudy.id} size={26} /></span>
          <div className="lrn-head-text">
            <p className="lrn-eyebrow">Case · {caseStudy.title} · {caseStudy.scale}</p>
            <h1>{caseStudy.hook}</h1>
            <p>{caseStudy.summary}</p>
          </div>
          <div className="lrn-head-aside no-print">
            <div className="btn-row">
              <Button size="sm" onClick={() => window.print()}><Printer size={14} aria-hidden="true" /> Print</Button>
              <Button size="sm" onClick={() => downloadCaseReport(caseStudy)}><Download size={14} aria-hidden="true" /> Export .md</Button>
            </div>
          </div>
        </div>
      </header>

      <nav aria-label="Case steps" className="no-print">
        <ol className="cs-steps">
          {steps.map((step, i) => {
            const isDone = Boolean(done[step.id]);
            return (
              <li key={step.id}>
                <button
                  type="button"
                  onClick={() => goTo(step.id)}
                  aria-current={step.id === currentId ? 'step' : undefined}
                  className={`cs-step${isDone ? ' is-done' : ''}`}
                >
                  <span className="cs-step-num" aria-hidden="true">{isDone ? <Check size={13} /> : i + 1}</span>
                  <span className="cs-step-label">{step.title}<span className="cs-step-sub">{step.sub}{isDone ? ' · done' : ''}</span></span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
      <div className="cs-progress-row no-print">
        <span className="progress" aria-hidden="true"><span style={{ width: `${pct}%` }} /></span>
        <span>{completedCount} of {tracked.length} done</span>
        {completedCount > 0 && <button type="button" className="cs-link-btn" onClick={() => setResetOpen(true)}>Reset progress</button>}
      </div>

      <section style={{ minWidth: 0 }}>
        {currentId === 'brief' && <Brief c={caseStudy} onStart={() => goTo(caseStudy.decisions[0]!.id)} />}
        {decisionIndex >= 0 && (
          <Decision
            key={currentId}
            decision={caseStudy.decisions[decisionIndex]!}
            index={decisionIndex}
            total={caseStudy.decisions.length}
            isLast={decisionIndex === caseStudy.decisions.length - 1}
            onNext={() => {
              completeCaseStep(caseStudy.id, currentId);
              goTo(caseStudy.decisions[decisionIndex + 1]?.id ?? 'debrief');
            }}
          />
        )}
        {currentId === 'debrief' && (
          <Debrief c={caseStudy} done={Boolean(done['debrief'])} onComplete={() => completeCaseStep(caseStudy.id, 'debrief')} />
        )}
      </section>

      <Dialog
        open={resetOpen}
        title="Reset progress for this case?"
        onClose={() => setResetOpen(false)}
        footer={<><Button variant="ghost" onClick={() => setResetOpen(false)}>Cancel</Button><Button variant="danger" onClick={() => { resetCase(caseStudy.id); setResetOpen(false); goTo('brief'); }}>Reset</Button></>}
      >
        <p style={{ margin: 0, fontSize: 14, color: 'var(--text-muted)' }}>Completion marks for this case are cleared. You can work through the decisions again.</p>
      </Dialog>
    </article>
  );
}
