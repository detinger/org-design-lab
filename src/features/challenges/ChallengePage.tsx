import React, { useMemo, useState } from 'react';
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
import type { ChallengeDefinition, ChallengeGrade } from '@/domain/challenges/schema';
import { analyzeConway } from '@/domain/organization/topology';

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
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{r?.feedback}</div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** C07-style diagnosis: choose among the model's cross-team dependencies; grading reads the same model. */
function DiagnosisExercise({ challenge }: { challenge: ChallengeDefinition }) {
  const doc = CASE_DOCUMENTS[challenge.initialDocumentId]!;
  const candidates = useMemo(() => analyzeConway(doc).crossTeamDependencies, [doc]);
  const [selected, setSelected] = useState<string[]>([]);
  const [grade, setGrade] = useState<ChallengeGrade | null>(null);
  const name = (id: string) => doc.units.find(u => u.id === id)?.name ?? id;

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
        <Button variant="primary" onClick={() => setGrade(gradeChallenge(challenge, { doc, answers: { selected } }))}>
          Check diagnosis
        </Button>
      </div>
      {grade && <RubricResults challenge={challenge} grade={grade} />}
    </Card>
  );
}

export default function ChallengePage() {
  const { challengeId } = useParams<{ challengeId: string }>();
  const challenge = challengeId ? CHALLENGE_BY_ID.get(challengeId) : undefined;
  const [hintLevel, setHintLevel] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [reflection, setReflection] = useState(() => {
    try { return localStorage.getItem(`org-design-lab:reflection:${challengeId}`) ?? ''; } catch { return ''; }
  });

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

  const studioView = challenge.type === 'model-diagnosis' ? 'architecture' : 'team-topologies';
  const startUrl = `/studio?sample=${challenge.initialDocumentId}&challenge=${challenge.id}&view=${studioView}`;
  const inspectUrl = `/studio?sample=${challenge.initialDocumentId}&view=architecture`;
  const referenceKey = challenge.referenceDocumentId;
  const deterministic = challenge.rubric.filter(c => c.grading === 'deterministic');
  const reflective = challenge.rubric.filter(c => c.grading !== 'deterministic');

  const saveReflection = (text: string) => {
    setReflection(text);
    try { localStorage.setItem(`org-design-lab:reflection:${challenge.id}`, text); } catch { /* private mode */ }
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

      {CASE_DOCUMENTS[challenge.initialDocumentId]?.description && (
        <Callout variant="info" title="Scenario (fictional)">
          {CASE_DOCUMENTS[challenge.initialDocumentId]!.description}
        </Callout>
      )}

      <h2 style={{ fontSize: 17, margin: '24px 0 8px' }}>What to do</h2>
      <ol style={{ margin: 0, paddingLeft: 20, lineHeight: 1.7, fontSize: 14 }}>
        {challenge.instructions.map((s, i) => <li key={i}>{s}</li>)}
      </ol>

      <div style={{ display: 'flex', gap: 8, margin: '16px 0 24px', flexWrap: 'wrap' }}>
        {challenge.type === 'model-diagnosis' ? (
          <Link to={inspectUrl}><Button>Inspect model in Studio</Button></Link>
        ) : (
          <Link to={startUrl}><Button variant="primary">Start in Studio</Button></Link>
        )}
      </div>

      {challenge.type === 'model-diagnosis' && <DiagnosisExercise challenge={challenge} />}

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
    </div>
  );
}
