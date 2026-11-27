import React, { useCallback, useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Callout } from '@/components/ui/Callout';
import { Dialog } from '@/components/ui/Dialog';
import { CHALLENGE_BY_ID } from '@/data/challenges';
import { getArticle } from '@/data/encyclopedia/index';
import { gradeChallenge } from '@/domain/challenges/evaluators';
import type { ChallengeAttempt, ChallengeDefinition, ChallengeGrade, MatchingScenario, QuizScenario } from '@/domain/challenges/schema';
import { deleteChallengeAttempts, listChallengeAttempts, saveChallengeAttempt } from '@/lib/persistence/db';
import { PRACTICE_TONE } from '@/features/learning/tones';
import '@/styles/learn-pages.css';

function RubricResults({ challenge, grade }: { challenge: ChallengeDefinition; grade: ChallengeGrade }) {
  return (
    <section aria-live="polite" style={{ marginTop: 16 }}>
      <div className="challenge-score">
        <b>{grade.score}%</b>
        <span className="muted">of deterministic criteria met</span>
      </div>
      <ul className="rubric-list">
        {challenge.rubric.map(c => {
          const r = grade.criterionResults.find(x => x.criterionId === c.id);
          return (
            <li key={c.id}>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                {r?.achieved === true && <span className="badge success">Met</span>}
                {r?.achieved === false && <span className="badge error">Not yet</span>}
                {r?.achieved === null && <span className="badge primary">Reflect</span>}
                <strong style={{ fontSize: 14 }}>{c.description}</strong>
              </div>
              <div className="muted" style={{ fontSize: 13, marginTop: 2 }}>
                {r?.feedback}
                {r?.achieved === false && <> {c.rationale}</>}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function QuizExercise({ challenge, scenario, onSubmit }: {
  challenge: ChallengeDefinition;
  scenario: QuizScenario;
  onSubmit: (grade: ChallengeGrade, answers: unknown) => void;
}) {
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [grade, setGrade] = useState<ChallengeGrade | null>(null);

  const choose = (qId: string, optId: string, multi: boolean) => {
    if (multi) {
      setResponses(prev => {
        const current = (prev[qId] ?? '').split(',').filter(Boolean);
        const next = current.includes(optId) ? current.filter(x => x !== optId) : [...current, optId];
        return { ...prev, [qId]: next.join(',') };
      });
    } else {
      setResponses(prev => ({ ...prev, [qId]: optId }));
    }
    setGrade(null);
  };

  const check = () => {
    const result = gradeChallenge(challenge, { answers: { responses } });
    setGrade(result);
    onSubmit(result, { responses });
  };
  const complete = scenario.questions.every(q => (responses[q.id] ?? '').split(',').some(Boolean));

  return (
    <div className="card">
      {scenario.context && <div className="challenge-context">{scenario.context}</div>}
      <div style={{ display: 'grid', gap: 20 }}>
        {scenario.questions.map((q, qi) => (
          <fieldset key={q.id} style={{ border: 0, padding: 0, margin: 0 }}>
            <legend style={{ fontWeight: 600, fontSize: 14, marginBottom: 8, padding: 0 }}>
              {scenario.questions.length > 1 && <span className="muted" style={{ marginRight: 6 }}>Q{qi + 1}</span>}
              {q.prompt}
            </legend>
            <div style={{ display: 'grid', gap: 8 }}>
              {q.options.map(opt => {
                const selected = q.multiSelect
                  ? (responses[q.id] ?? '').split(',').includes(opt.id)
                  : responses[q.id] === opt.id;
                return (
                  <label key={opt.id} className={`challenge-option${selected ? ' is-chosen' : ''}`}>
                    <input
                      type={q.multiSelect ? 'checkbox' : 'radio'}
                      name={`q-${q.id}`}
                      checked={selected}
                      onChange={() => choose(q.id, opt.id, !!q.multiSelect)}
                    />
                    <span>{opt.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>
      <div style={{ marginTop: 16 }}>
        <Button variant="primary" onClick={check} disabled={!complete}>Check answers</Button>
      </div>
      {grade && <RubricResults challenge={challenge} grade={grade} />}
    </div>
  );
}

function MatchingExercise({ challenge, scenario, onSubmit }: {
  challenge: ChallengeDefinition;
  scenario: MatchingScenario;
  onSubmit: (grade: ChallengeGrade, answers: unknown) => void;
}) {
  const [matching, setMatching] = useState<Record<string, string>>({});
  const [grade, setGrade] = useState<ChallengeGrade | null>(null);

  const assign = (leftId: string, rightId: string) => {
    setMatching(prev => ({ ...prev, [leftId]: rightId }));
    setGrade(null);
  };

  const check = () => {
    const result = gradeChallenge(challenge, { answers: { matching } });
    setGrade(result);
    onSubmit(result, { matching });
  };

  const complete = scenario.leftItems.every(l => matching[l.id]);

  return (
    <div className="card">
      {scenario.context && <div className="challenge-context">{scenario.context}</div>}
      <div style={{ display: 'grid', gap: 10 }}>
        {scenario.leftItems.map(left => (
          <div key={left.id} className="challenge-match">
            <div className="challenge-match-left">{left.label}</div>
            <select value={matching[left.id] ?? ''} onChange={e => assign(left.id, e.target.value)} aria-label={`Match for: ${left.label}`}>
              <option value="">— select —</option>
              {scenario.rightItems.map(r => (
                <option key={r.id} value={r.id} disabled={matching[left.id] !== r.id && Object.values(matching).includes(r.id)}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 14 }}>
        <Button variant="primary" onClick={check} disabled={!complete}>Check matches</Button>
      </div>
      {grade && <RubricResults challenge={challenge} grade={grade} />}
    </div>
  );
}

export default function ChallengePage() {
  const { challengeId } = useParams<{ challengeId: string }>();
  const resolvedChallengeId = challengeId;
  const challenge = resolvedChallengeId ? CHALLENGE_BY_ID.get(resolvedChallengeId) : undefined;
  const [hintLevel, setHintLevel] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [reflection, setReflection] = useState(() => {
    try { return localStorage.getItem(`org-design-lab:reflection:${resolvedChallengeId}`) ?? ''; } catch { return ''; }
  });
  const [attempts, setAttempts] = useState<ChallengeAttempt[]>([]);
  const [historyError, setHistoryError] = useState('');
  const [exerciseKey, setExerciseKey] = useState(0);
  const [resetOpen, setResetOpen] = useState(false);

  const refreshAttempts = useCallback(async () => {
    if (!resolvedChallengeId) return;
    try {
      setAttempts(await listChallengeAttempts(resolvedChallengeId));
      setHistoryError('');
    } catch {
      setHistoryError('Attempt history is unavailable in this browser.');
    }
  }, [resolvedChallengeId]);

  useEffect(() => { void refreshAttempts(); }, [refreshAttempts]);

  useEffect(() => {
    try { setReflection(localStorage.getItem(`org-design-lab:reflection:${resolvedChallengeId}`) ?? ''); } catch { setReflection(''); }
    setAttempts([]);
    setHintLevel(0);
    setShowAnswer(false);
    setExerciseKey(key => key + 1);
  }, [resolvedChallengeId]);

  if (!challenge) {
    return (
      <div className="page lrn-page challenge-page">
        <Link to="/challenges" className="lrn-back"><ArrowLeft size={14} aria-hidden="true" /> Practice</Link>
        <Callout variant="warning" title="Challenge not found">
          No challenge with id <code>{challengeId}</code>.
        </Callout>
      </div>
    );
  }

  const isInlineExercise = challenge.exerciseData !== undefined;
  const deterministic = challenge.rubric.filter(c => c.grading === 'deterministic');
  const reflective = challenge.rubric.filter(c => c.grading !== 'deterministic');
  const concepts = challenge.expectedConceptIds.map(id => getArticle(id)).filter(a => a !== undefined);

  const saveReflection = (text: string) => {
    setReflection(text);
    try { localStorage.setItem(`org-design-lab:reflection:${challenge.id}`, text); } catch { /* private mode */ }
  };

  const recordAttempt = (result: ChallengeGrade, answers: unknown) => {
    const submittedAt = new Date().toISOString();
    const attempt: ChallengeAttempt = {
      id: `${challenge.id}:${submittedAt}:${globalThis.crypto.randomUUID()}`,
      challengeId: challenge.id,
      challengeVersion: challenge.version,
      submittedAt,
      answers,
      criterionResults: result.criterionResults,
      score: result.score,
      reflection: reflection.trim() || undefined,
    };
    void saveChallengeAttempt(attempt).then(refreshAttempts).catch(() => {
      setHistoryError('This result was checked, but its attempt history could not be saved.');
    });
  };

  const resetProgress = async () => {
    setResetOpen(false);
    try {
      await deleteChallengeAttempts(challenge.id);
      localStorage.removeItem(`org-design-lab:reflection:${challenge.id}`);
      setReflection('');
      setHintLevel(0);
      setShowAnswer(false);
      setAttempts([]);
      setExerciseKey(key => key + 1);
      setHistoryError('');
    } catch {
      setHistoryError('Progress could not be reset. Try again after reloading the page.');
    }
  };

  return (
    <div className={`page lrn-page challenge-page ${PRACTICE_TONE}`}>
      <header className={`lrn-head ${PRACTICE_TONE}`}>
        <Link to="/challenges" className="lrn-back"><ArrowLeft size={14} aria-hidden="true" /> Practice</Link>
        <div className="lrn-head-main">
          <span className="lrn-head-icon" aria-hidden="true"><Trophy size={28} /></span>
          <div className="lrn-head-text">
            <p className="lrn-eyebrow">{challenge.code} · {challenge.difficulty}{challenge.timeTargetMinutes ? ` · ~${challenge.timeTargetMinutes} min` : ''}</p>
            <h1>{challenge.title}</h1>
            <p>{challenge.summary}</p>
          </div>
        </div>
      </header>

      <section className="card challenge-section" aria-labelledby="todo-h">
        <h2 id="todo-h" className="panel-title">What to do</h2>
        <ol className="challenge-steps">
          {challenge.instructions.map((s, i) => <li key={i}>{s}</li>)}
        </ol>
      </section>

      {isInlineExercise && challenge.exerciseData!.kind === 'quiz' && (
        <section className="challenge-section" aria-labelledby="ex-h">
          <h2 id="ex-h">Exercise</h2>
          <QuizExercise key={`${challenge.id}:${exerciseKey}`} challenge={challenge} scenario={challenge.exerciseData as QuizScenario} onSubmit={recordAttempt} />
        </section>
      )}

      {isInlineExercise && challenge.exerciseData!.kind === 'matching' && (
        <section className="challenge-section" aria-labelledby="ex-h">
          <h2 id="ex-h">Exercise</h2>
          <MatchingExercise key={`${challenge.id}:${exerciseKey}`} challenge={challenge} scenario={challenge.exerciseData as MatchingScenario} onSubmit={recordAttempt} />
        </section>
      )}

      {reflective.length > 0 && (
        <section className="card challenge-section" aria-labelledby="refl-h">
          <h2 id="refl-h" className="panel-title">Your reflection</h2>
          <p className="muted" style={{ fontSize: 13 }}>
            {reflective.map(c => c.description).join(' · ')} — saved in this browser only, never graded automatically.
          </p>
          <textarea className="challenge-reflection" value={reflection} onChange={e => saveReflection(e.target.value)} aria-label="Your reflection" />
        </section>
      )}

      <section className="card challenge-section" aria-labelledby="help-h">
        <h2 id="help-h" className="panel-title">Hints</h2>
        {challenge.hints.slice(0, hintLevel).map(h => <p key={h.level} style={{ fontSize: 14 }}>{h.text}</p>)}
        {hintLevel < challenge.hints.length && (
          <Button size="sm" variant="ghost" onClick={() => setHintLevel(l => l + 1)}>
            Show hint {hintLevel + 1} of {challenge.hints.length} (no penalty)
          </Button>
        )}
        <h2 className="panel-title" style={{ marginTop: 16 }}>Model answer</h2>
        {showAnswer ? (
          <p style={{ fontSize: 14, lineHeight: 1.7 }}>{challenge.modelAnswer}</p>
        ) : (
          <Button size="sm" variant="ghost" onClick={() => setShowAnswer(true)}>Reveal model answer</Button>
        )}
      </section>

      <section className="challenge-section" aria-labelledby="assess-h">
        <h2 id="assess-h">How it is assessed</h2>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th scope="col">Criterion</th>
                <th scope="col">Points</th>
                <th scope="col">Why it matters</th>
              </tr>
            </thead>
            <tbody>
              {[...deterministic, ...reflective].map(c => (
                <tr key={c.id}>
                  <td>{c.description}</td>
                  <td>{c.grading === 'deterministic' ? c.weight : 'reflection'}</td>
                  <td className="muted">{c.rationale}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card challenge-section" aria-labelledby="hist-h">
        <h2 id="hist-h" className="panel-title">Attempt history</h2>
        {historyError && <Callout variant="warning">{historyError}</Callout>}
        {!historyError && attempts.length === 0 && <p className="muted" style={{ fontSize: 13 }}>No checked attempts saved yet.</p>}
        {attempts.length > 0 && (
          <ol className="challenge-attempts">
            {attempts.slice(0, 5).map(attempt => (
              <li key={attempt.id}>
                <strong>{attempt.score}%</strong>
                <span className="muted"> · {new Date(attempt.submittedAt).toLocaleString()}</span>
              </li>
            ))}
          </ol>
        )}
        <Button size="sm" variant="danger" onClick={() => setResetOpen(true)}>Reset local progress</Button>
        <Dialog
          open={resetOpen}
          title={`Reset ${challenge.code}?`}
          onClose={() => setResetOpen(false)}
          footer={<><Button variant="ghost" onClick={() => setResetOpen(false)}>Cancel</Button><Button variant="danger" onClick={() => void resetProgress()}>Reset</Button></>}
        >
          <p style={{ margin: 0, fontSize: 14, color: 'var(--text-muted)' }}>This removes saved checks and your reflection for this exercise from this browser.</p>
        </Dialog>
      </section>

      {concepts.length > 0 && (
        <section className="challenge-section" aria-labelledby="rel-h">
          <h2 id="rel-h">Related concepts</h2>
          <div className="lrn-jump">
            {concepts.map(a => (
              <Link key={a.id} to={`/encyclopedia/${a.id}`} className={`lrn-chip ${PRACTICE_TONE}`}><BookOpen size={13} aria-hidden="true" /> {a.title}</Link>
            ))}
          </div>
        </section>
      )}

      <section className="challenge-section" aria-labelledby="src-h">
        <h2 id="src-h">Sources</h2>
        <ul style={{ margin: 0, paddingLeft: 20, fontSize: 13, lineHeight: 1.7 }}>
          {challenge.sources.map((source, index) => (
            <li key={`${source.title}:${index}`}>
              {source.url ? <a href={source.url} target="_blank" rel="noreferrer">{source.title}</a> : <cite>{source.title}</cite>}
              {' — '}{source.authorOrOrganization}{source.year ? ` (${source.year})` : ''}
              {source.note ? <span className="muted"> · {source.note}</span> : null}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
