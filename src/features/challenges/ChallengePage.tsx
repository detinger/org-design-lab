import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Callout } from '@/components/ui/Callout';
import { Card } from '@/components/ui/Card';
import { CHALLENGE_BY_ID } from '@/data/challenges';
import { CASE_DOCUMENTS } from '@/data/cases';
import { getArticle } from '@/data/encyclopedia/index';
import { gradeChallenge } from '@/domain/challenges/evaluators';
import type { ChallengeAttempt, ChallengeDefinition, ChallengeGrade, MatchingScenario, QuizScenario } from '@/domain/challenges/schema';
import { analyzeConway } from '@/domain/organization/topology';
import { deleteChallengeAttempts, deleteDocument, listChallengeAttempts, saveChallengeAttempt } from '@/lib/persistence/db';

const backLink: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13,
  color: 'var(--text-muted)', textDecoration: 'none', marginBottom: 20,
};

function RubricResults({ challenge, grade }: { challenge: ChallengeDefinition; grade: ChallengeGrade }) {
  return (
    <section aria-live="polite" style={{ marginTop: 16 }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'baseline', marginBottom: 10 }}>
        <span style={{ fontSize: 28, fontWeight: 700 }}>{grade.score}%</span>
        <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>of deterministic criteria met</span>
      </div>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 10 }}>
        {challenge.rubric.map(c => {
          const r = grade.criterionResults.find(x => x.criterionId === c.id);
          return (
            <li key={c.id}>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                {r?.achieved === true && <Badge variant="success">Met</Badge>}
                {r?.achieved === false && <Badge variant="error">Not yet</Badge>}
                {r?.achieved === null && <Badge variant="info">Reflect</Badge>}
                <strong style={{ fontSize: 14 }}>{c.description}</strong>
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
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

  const cellBorder: React.CSSProperties = {
    borderRadius: 'var(--radius-sm)',
    padding: '10px 12px',
    border: '1px solid var(--border)',
    background: 'var(--bg-elevated)',
    fontSize: 14,
    lineHeight: 1.6,
  };

  return (
    <Card>
      {scenario.context && (
        <div style={{ fontSize: 13, lineHeight: 1.7, whiteSpace: 'pre-line', padding: '10px 12px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', border: '1px solid var(--border)', marginBottom: 16 }}>
          {scenario.context}
        </div>
      )}
      <div style={{ display: 'grid', gap: 20 }}>
        {scenario.questions.map((q, qi) => (
          <fieldset key={q.id} style={{ border: 0, padding: 0, margin: 0 }}>
            <legend style={{ fontWeight: 600, fontSize: 14, marginBottom: 8 }}>
              {scenario.questions.length > 1 && <span style={{ color: 'var(--text-subtle)', marginRight: 6 }}>Q{qi + 1}</span>}
              {q.prompt}
            </legend>
            <div style={{ display: 'grid', gap: 8 }}>
              {q.options.map(opt => {
                const selected = q.multiSelect
                  ? (responses[q.id] ?? '').split(',').includes(opt.id)
                  : responses[q.id] === opt.id;
                return (
                  <label
                    key={opt.id}
                    style={{
                      ...cellBorder,
                      display: 'flex', gap: 10, alignItems: 'flex-start', cursor: 'pointer',
                      background: selected ? 'var(--bg-accent-subtle, var(--bg-elevated))' : 'var(--bg-elevated)',
                      borderColor: selected ? 'var(--color-accent, var(--border))' : 'var(--border)',
                    }}
                  >
                    <input
                      type={q.multiSelect ? 'checkbox' : 'radio'}
                      name={`q-${q.id}`}
                      checked={selected}
                      onChange={() => choose(q.id, opt.id, !!q.multiSelect)}
                      style={{ marginTop: 3, flexShrink: 0 }}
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
        <Button
          variant="primary"
          onClick={check}
          disabled={!complete}
        >
          Check answers
        </Button>
      </div>
      {grade && <RubricResults challenge={challenge} grade={grade} />}
    </Card>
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
    <Card>
      {scenario.context && (
        <div style={{ fontSize: 13, lineHeight: 1.7, padding: '10px 12px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', border: '1px solid var(--border)', marginBottom: 16 }}>
          {scenario.context}
        </div>
      )}
      <div style={{ display: 'grid', gap: 10 }}>
        {scenario.leftItems.map(left => (
          <div key={left.id} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10, alignItems: 'start' }}>
            <div style={{ fontSize: 14, lineHeight: 1.6, padding: '8px 10px', borderRadius: 'var(--radius-sm)', background: 'var(--bg-surface)', border: '1px solid var(--border)' }}>
              {left.label}
            </div>
            <select
              value={matching[left.id] ?? ''}
              onChange={e => assign(left.id, e.target.value)}
              aria-label={`Match for: ${left.label}`}
              style={{ fontSize: 14, padding: '8px 10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg-elevated)', color: 'var(--text)', height: '100%' }}
            >
              <option value="">— select —</option>
              {scenario.rightItems.map(r => (
                <option
                  key={r.id}
                  value={r.id}
                  disabled={matching[left.id] !== r.id && Object.values(matching).includes(r.id)}
                >
                  {r.label}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 14 }}>
        <Button variant="primary" onClick={check} disabled={!complete}>
          Check matches
        </Button>
      </div>
      {grade && <RubricResults challenge={challenge} grade={grade} />}
    </Card>
  );
}

/** C07-style diagnosis: choose among the model's cross-team dependencies; grading reads the same model. */
function DiagnosisExercise({ challenge, onSubmit }: {
  challenge: ChallengeDefinition;
  onSubmit: (grade: ChallengeGrade, answers: unknown) => void;
}) {
  const doc = CASE_DOCUMENTS[challenge.initialDocumentId!]!;
  const candidates = useMemo(() => analyzeConway(doc).crossTeamDependencies, [doc]);
  const [selected, setSelected] = useState<string[]>([]);
  const [grade, setGrade] = useState<ChallengeGrade | null>(null);
  const name = (id: string) => doc.units.find(u => u.id === id)?.name ?? id;

  const check = () => {
    const result = gradeChallenge(challenge, { doc, answers: { selected } });
    setGrade(result);
    onSubmit(result, { selected });
  };

  return (
    <Card>
      <h2 style={{ fontSize: 17, margin: '0 0 6px' }}>Your diagnosis</h2>
      <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '0 0 12px' }}>
        These are all service dependencies that cross a team boundary. Select the ones whose owning teams have <em>no</em> defined interaction.
      </p>
      <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'grid', gap: 8 }}>
        <legend className="sr-only">Cross-team dependencies</legend>
        {candidates.map(d => (
          <label key={d.relationId} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 14 }}>
            <input
              type="checkbox"
              checked={selected.includes(d.relationId)}
              onChange={e => setSelected(s => e.target.checked ? [...s, d.relationId] : s.filter(x => x !== d.relationId))}
              style={{ marginTop: 3 }}
            />
            <span>
              <strong>{name(d.fromServiceId)} → {name(d.toServiceId)}</strong>
              <span style={{ color: 'var(--text-muted)' }}> — owned by {d.fromTeamIds.map(name).join(', ')} → {d.toTeamIds.map(name).join(', ')}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <div style={{ marginTop: 14 }}>
        <Button variant="primary" onClick={check}>
          Check diagnosis
        </Button>
      </div>
      {grade && <RubricResults challenge={challenge} grade={grade} />}
    </Card>
  );
}

export default function ChallengePage() {
  const { challengeId } = useParams<{ challengeId: string }>();
  const resolvedChallengeId = challengeId === 'feature-team-redesign' ? 'tt-checkout-redesign' : challengeId;
  const challenge = resolvedChallengeId ? CHALLENGE_BY_ID.get(resolvedChallengeId) : undefined;
  const [hintLevel, setHintLevel] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [reflection, setReflection] = useState(() => {
    try { return localStorage.getItem(`org-design-lab:reflection:${resolvedChallengeId}`) ?? ''; } catch { return ''; }
  });
  const [attempts, setAttempts] = useState<ChallengeAttempt[]>([]);
  const [historyError, setHistoryError] = useState('');
  const [exerciseKey, setExerciseKey] = useState(0);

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
      <div style={{ maxWidth: 820 }}>
        <Link to="/challenges" style={backLink}><ArrowLeft size={14} aria-hidden="true" /> Challenges</Link>
        <Callout variant="warning" title="Challenge not found">
          No challenge with id <code>{challengeId}</code>.
        </Callout>
      </div>
    );
  }

  const isInlineExercise = challenge.exerciseData !== undefined;
  const isGraphExercise = challenge.type === 'graph-edit' || challenge.type === 'model-diagnosis';
  const studioView = challenge.studioView ?? (challenge.type === 'model-diagnosis' ? 'architecture' : 'team-topologies');
  const startUrl = `/studio?sample=${challenge.initialDocumentId}&challenge=${challenge.id}&view=${studioView}`;
  const inspectUrl = `/studio?sample=${challenge.initialDocumentId}&view=architecture`;
  const referenceKey = challenge.referenceDocumentId;
  const deterministic = challenge.rubric.filter(c => c.grading === 'deterministic');
  const reflective = challenge.rubric.filter(c => c.grading !== 'deterministic');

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
    if (!window.confirm(`Reset local progress for ${challenge.code}? This removes saved checks, your reflection, and any Studio attempt for this challenge.`)) return;
    try {
      await Promise.all([
        deleteChallengeAttempts(challenge.id),
        deleteDocument(`attempt-${challenge.id}`),
      ]);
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
    <div style={{ maxWidth: 820 }}>
      <Link to="/challenges" style={backLink}><ArrowLeft size={14} aria-hidden="true" /> Challenges</Link>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6, flexWrap: 'wrap' }}>
        <code style={{ fontSize: 12, color: 'var(--text-subtle)' }}>{challenge.code}</code>
        <Badge variant="default">{challenge.difficulty}</Badge>
        {challenge.timeTargetMinutes && <span style={{ fontSize: 12, color: 'var(--text-subtle)' }}>~{challenge.timeTargetMinutes} min</span>}
      </div>
      <h1 style={{ marginBottom: 8 }}>{challenge.title}</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 20, maxWidth: '66ch' }}>{challenge.summary}</p>

      {challenge.initialDocumentId && CASE_DOCUMENTS[challenge.initialDocumentId]?.description && (
        <Callout variant="info" title="Scenario (fictional)">
          {CASE_DOCUMENTS[challenge.initialDocumentId]!.description}
        </Callout>
      )}

      <h2 style={{ fontSize: 17, margin: '24px 0 8px' }}>What to do</h2>
      <ol style={{ margin: 0, paddingLeft: 20, lineHeight: 1.7, fontSize: 14 }}>
        {challenge.instructions.map((s, i) => <li key={i}>{s}</li>)}
      </ol>

      {isGraphExercise && (
        <div style={{ display: 'flex', gap: 8, margin: '16px 0 24px', flexWrap: 'wrap' }}>
          {challenge.type === 'model-diagnosis' ? (
            <Link to={inspectUrl}><Button>Inspect model in Studio</Button></Link>
          ) : (
            <Link to={startUrl}><Button variant="primary">Start in Studio</Button></Link>
          )}
        </div>
      )}

      {challenge.type === 'model-diagnosis' && <DiagnosisExercise key={`${challenge.id}:${exerciseKey}`} challenge={challenge} onSubmit={recordAttempt} />}

      {isInlineExercise && challenge.exerciseData!.kind === 'quiz' && (
        <>
          <h2 style={{ fontSize: 17, margin: '24px 0 12px' }}>Exercise</h2>
          <QuizExercise key={`${challenge.id}:${exerciseKey}`} challenge={challenge} scenario={challenge.exerciseData as QuizScenario} onSubmit={recordAttempt} />
        </>
      )}

      {isInlineExercise && challenge.exerciseData!.kind === 'matching' && (
        <>
          <h2 style={{ fontSize: 17, margin: '24px 0 12px' }}>Exercise</h2>
          <MatchingExercise key={`${challenge.id}:${exerciseKey}`} challenge={challenge} scenario={challenge.exerciseData as MatchingScenario} onSubmit={recordAttempt} />
        </>
      )}

      <h2 style={{ fontSize: 17, margin: '24px 0 8px' }}>How it is assessed</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr style={{ textAlign: 'left', color: 'var(--text-muted)' }}>
            <th scope="col" style={{ padding: '6px 4px', borderBottom: '1px solid var(--border)' }}>Criterion</th>
            <th scope="col" style={{ padding: '6px 4px', borderBottom: '1px solid var(--border)' }}>Points</th>
            <th scope="col" style={{ padding: '6px 4px', borderBottom: '1px solid var(--border)' }}>Why it matters</th>
          </tr>
        </thead>
        <tbody>
          {[...deterministic, ...reflective].map(c => (
            <tr key={c.id}>
              <td style={{ padding: '6px 4px', borderBottom: '1px solid var(--border)', verticalAlign: 'top' }}>{c.description}</td>
              <td style={{ padding: '6px 4px', borderBottom: '1px solid var(--border)', verticalAlign: 'top' }}>{c.grading === 'deterministic' ? c.weight : 'reflection'}</td>
              <td style={{ padding: '6px 4px', borderBottom: '1px solid var(--border)', verticalAlign: 'top', color: 'var(--text-muted)' }}>{c.rationale}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 style={{ fontSize: 17, margin: '24px 0 8px' }}>Attempt history</h2>
      {historyError && <Callout variant="warning">{historyError}</Callout>}
      {!historyError && attempts.length === 0 && (
        <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '0 0 10px' }}>No checked attempts saved yet.</p>
      )}
      {attempts.length > 0 && (
        <ol style={{ margin: '0 0 12px', paddingLeft: 20, fontSize: 13, lineHeight: 1.8 }}>
          {attempts.slice(0, 5).map(attempt => (
            <li key={attempt.id}>
              <strong>{attempt.score}%</strong>
              <span style={{ color: 'var(--text-muted)' }}> · {new Date(attempt.submittedAt).toLocaleString()}</span>
            </li>
          ))}
        </ol>
      )}
      <Button size="sm" variant="danger" onClick={() => void resetProgress()}>Reset local progress</Button>

      {reflective.length > 0 && (
        <>
          <h2 style={{ fontSize: 17, margin: '24px 0 8px' }}>Your reflection</h2>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '0 0 8px' }}>
            {reflective.map(c => c.description).join(' · ')} — saved in this browser only, never graded automatically.
          </p>
          <textarea
            value={reflection}
            onChange={e => saveReflection(e.target.value)}
            aria-label="Your reflection"
            style={{ width: '100%', minHeight: 100, padding: 10, fontSize: 14, fontFamily: 'var(--font-sans)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg-elevated)', color: 'var(--text)' }}
          />
        </>
      )}

      <h2 style={{ fontSize: 17, margin: '24px 0 8px' }}>Hints</h2>
      {challenge.hints.slice(0, hintLevel).map(h => <p key={h.level} style={{ fontSize: 14, margin: '0 0 8px' }}>{h.text}</p>)}
      {hintLevel < challenge.hints.length && (
        <Button size="sm" variant="ghost" onClick={() => setHintLevel(l => l + 1)}>
          Show hint {hintLevel + 1} of {challenge.hints.length} (no penalty)
        </Button>
      )}

      <h2 style={{ fontSize: 17, margin: '24px 0 8px' }}>Model answer</h2>
      {showAnswer ? (
        <>
          <p style={{ fontSize: 14, lineHeight: 1.7, margin: '0 0 8px' }}>{challenge.modelAnswer}</p>
          {referenceKey && (
            <Link to={`/studio?sample=${referenceKey}&view=${studioView}`}>Open the reference design in Studio</Link>
          )}
        </>
      ) : (
        <Button size="sm" variant="ghost" onClick={() => setShowAnswer(true)}>Reveal model answer</Button>
      )}

      <h2 style={{ fontSize: 17, margin: '24px 0 8px' }}>Related concepts</h2>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {challenge.expectedConceptIds.map(id => getArticle(id)).filter(a => a !== undefined).map(a => (
          <Link key={a.id} to={`/encyclopedia/${a.id}`} style={{ fontSize: 13 }}>{a.title}</Link>
        ))}
      </div>

      <h2 style={{ fontSize: 17, margin: '24px 0 8px' }}>Sources</h2>
      <ul style={{ margin: 0, paddingLeft: 20, fontSize: 13, lineHeight: 1.7 }}>
        {challenge.sources.map((source, index) => (
          <li key={`${source.title}:${index}`}>
            {source.url
              ? <a href={source.url} target="_blank" rel="noreferrer">{source.title}</a>
              : <cite>{source.title}</cite>}
            {' — '}{source.authorOrOrganization}{source.year ? ` (${source.year})` : ''}
            {source.note ? <span style={{ color: 'var(--text-muted)' }}> · {source.note}</span> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
