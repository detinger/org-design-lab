import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { CHALLENGES } from '@/data/challenges';
import type { ChallengeAttempt } from '@/domain/challenges/schema';
import { listChallengeAttempts } from '@/lib/persistence/db';

const LEVEL_VARIANT: Record<string, 'success' | 'warning' | 'error'> = {
  intro: 'success',
  intermediate: 'warning',
  advanced: 'error',
};

const TYPE_LABEL: Record<string, string> = {
  'model-diagnosis': 'diagnosis',
  'graph-edit': 'graph',
  'scenario': 'scenario',
  'matching': 'matching',
  'essay': 'essay',
};

const byDifficulty = (a: { difficulty: string }, b: { difficulty: string }) => {
  const order = ['intro', 'intermediate', 'advanced'];
  return order.indexOf(a.difficulty) - order.indexOf(b.difficulty);
};

export default function ChallengesPage() {
  const [attempts, setAttempts] = useState<ChallengeAttempt[]>([]);
  useEffect(() => { void listChallengeAttempts().then(setAttempts).catch(() => setAttempts([])); }, []);
  const bestByChallenge = useMemo(() => {
    const best = new Map<string, number>();
    for (const attempt of attempts) {
      best.set(attempt.challengeId, Math.max(best.get(attempt.challengeId) ?? 0, attempt.score));
    }
    return best;
  }, [attempts]);

  const sorted = [...CHALLENGES].sort(byDifficulty);
  const intro = sorted.filter(c => c.difficulty === 'intro');
  const intermediate = sorted.filter(c => c.difficulty === 'intermediate');
  const advanced = sorted.filter(c => c.difficulty === 'advanced');

  const renderGroup = (challenges: typeof sorted) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 28 }}>
      {challenges.map(c => (
        <Link key={c.id} to={`/challenges/${c.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
          <Card>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
              <code style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-subtle)', width: 40, paddingTop: 2 }}>{c.code}</code>
              <div style={{ flex: 1, minWidth: 220 }}>
                <div style={{ fontWeight: 600 }}>{c.title}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{c.summary}</div>
                {c.timeTargetMinutes && (
                  <div style={{ fontSize: 12, color: 'var(--text-subtle)', marginTop: 2 }}>~{c.timeTargetMinutes} min</div>
                )}
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {bestByChallenge.has(c.id) && (
                  <Badge variant={bestByChallenge.get(c.id) === 100 ? 'success' : 'info'}>
                    Best {bestByChallenge.get(c.id)}%
                  </Badge>
                )}
                <Badge variant="default">{TYPE_LABEL[c.type] ?? c.type}</Badge>
                <Badge variant={LEVEL_VARIANT[c.difficulty] ?? 'default'}>{c.difficulty}</Badge>
              </div>
            </div>
          </Card>
        </Link>
      ))}
    </div>
  );

  return (
    <div style={{ maxWidth: 900 }}>
      <h1 style={{ marginBottom: 8 }}>Challenges</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 24, maxWidth: '66ch' }}>
        Design problems with rubrics, hints and model answers. Scores come from deterministic checks on your model;
        several different designs can earn full marks. Reflection criteria are for you (or your teacher) to judge.
      </p>

      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{CHALLENGES.length} challenges total</span>
        <Badge variant="info">{bestByChallenge.size} attempted</Badge>
        <Badge variant="success">{[...bestByChallenge.values()].filter(score => score === 100).length} completed</Badge>
        <Badge variant="success">{intro.length} intro</Badge>
        <Badge variant="warning">{intermediate.length} intermediate</Badge>
        <Badge variant="error">{advanced.length} advanced</Badge>
      </div>

      <h2 style={{ fontSize: 17, marginBottom: 10 }}>Intro</h2>
      {renderGroup(intro)}

      <h2 style={{ fontSize: 17, marginBottom: 10 }}>Intermediate</h2>
      {renderGroup(intermediate)}

      <h2 style={{ fontSize: 17, marginBottom: 10 }}>Advanced</h2>
      {renderGroup(advanced)}
    </div>
  );
}
