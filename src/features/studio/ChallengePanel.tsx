import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { ChallengeDefinition, ChallengeGrade } from '@/domain/challenges/schema';
import styles from './Studio.module.css';

interface Props {
  challenge: ChallengeDefinition;
  grade: ChallengeGrade | null;
  onCheck: () => void;
}

export function ChallengePanel({ challenge, grade, onCheck }: Props) {
  const [hintLevel, setHintLevel] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  return (
    <div className={styles.analysis}>
      <section>
        <div className={styles.small}>{challenge.code} · {challenge.difficulty}</div>
        <h3 className={styles.panelHeading} style={{ marginTop: 2 }}>{challenge.title}</h3>
        <ol className={styles.instructions}>
          {challenge.instructions.map((s, i) => <li key={i}>{s}</li>)}
        </ol>
        <div className={styles.detailActions}>
          <Button variant="primary" size="sm" onClick={onCheck}>Check design</Button>
          <Link to={`/challenges/${challenge.id}`} className={styles.small}>Challenge page</Link>
        </div>
      </section>

      {grade && (
        <section aria-live="polite">
          <div className={styles.metricRow}>
            <span className={styles.metricValue}>{grade.score}%</span>
            <span className={styles.muted}>of deterministic criteria met, computed from your current model.</span>
          </div>
          <ul className={styles.rubricList}>
            {challenge.rubric.map(c => {
              const r = grade.criterionResults.find(x => x.criterionId === c.id);
              return (
                <li key={c.id}>
                  <div className={styles.rubricHead}>
                    {r?.achieved === true && <Badge variant="success">Met</Badge>}
                    {r?.achieved === false && <Badge variant="error">Not yet</Badge>}
                    {r?.achieved === null && <Badge variant="info">Reflect</Badge>}
                    <strong>{c.description}</strong>
                    {c.weight > 0 && <span className={styles.small}>{c.weight} pts</span>}
                  </div>
                  <div className={styles.small}>{r?.feedback}</div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section>
        <h4 className={styles.subHeading}>Hints</h4>
        {challenge.hints.slice(0, hintLevel).map(h => <p key={h.level} className={styles.small}>{h.text}</p>)}
        {hintLevel < challenge.hints.length && (
          <button type="button" className={styles.linkButton} onClick={() => setHintLevel(l => l + 1)}>
            Show hint {hintLevel + 1} of {challenge.hints.length} (no score penalty)
          </button>
        )}
        <h4 className={styles.subHeading}>Model answer</h4>
        {showAnswer
          ? <p className={styles.small}>{challenge.modelAnswer}</p>
          : <button type="button" className={styles.linkButton} onClick={() => setShowAnswer(true)}>Reveal model answer</button>}
      </section>
    </div>
  );
}
