import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock, Trophy } from 'lucide-react';
import { CHALLENGES } from '@/data/challenges';
import type { ChallengeAttempt, ChallengeDefinition } from '@/domain/challenges/schema';
import { listChallengeAttempts } from '@/lib/persistence/db';
import { PRACTICE_TONE } from '@/features/learning/tones';
import '@/styles/learn-pages.css';

const TYPE_LABEL: Record<string, string> = {
  scenario: 'scenario',
  matching: 'matching',
  essay: 'memo',
  'single-select': 'quiz',
  'multi-select': 'quiz',
};

const LEVELS: Array<{ id: ChallengeDefinition['difficulty']; title: string }> = [
  { id: 'intro', title: 'Intro' },
  { id: 'intermediate', title: 'Intermediate' },
  { id: 'advanced', title: 'Advanced' },
];

export default function ChallengesPage() {
  const [attempts, setAttempts] = useState<ChallengeAttempt[]>([]);
  useEffect(() => { void listChallengeAttempts().then(setAttempts).catch(() => setAttempts([])); }, []);
  const bestByChallenge = useMemo(() => {
    const best = new Map<string, number>();
    for (const attempt of attempts) best.set(attempt.challengeId, Math.max(best.get(attempt.challengeId) ?? 0, attempt.score));
    return best;
  }, [attempts]);
  const completed = [...bestByChallenge.values()].filter(score => score === 100).length;

  return (
    <div className={`page lrn-page ${PRACTICE_TONE}`}>
      <header className={`lrn-head ${PRACTICE_TONE}`}>
        <Link to="/learn" className="lrn-back"><ArrowLeft size={14} aria-hidden="true" /> Learn</Link>
        <div className="lrn-head-main">
          <span className="lrn-head-icon" aria-hidden="true"><Trophy size={28} /></span>
          <div className="lrn-head-text">
            <p className="lrn-eyebrow">{CHALLENGES.length} exercises · checked in the page</p>
            <h1>Practice exercises</h1>
            <p>Short scenario, matching and reflection exercises with hints and model answers. Reflection criteria are for you (or your teacher) to judge.</p>
          </div>
        </div>
      </header>

      <div className="stat-row practice-stats">
        <div className="stat"><small>Exercises</small><strong>{CHALLENGES.length}</strong></div>
        <div className="stat"><small>Attempted</small><strong>{bestByChallenge.size}</strong></div>
        <div className="stat"><small>At full marks</small><strong>{completed}</strong></div>
      </div>

      {LEVELS.map(level => {
        const list = CHALLENGES.filter(c => c.difficulty === level.id);
        if (list.length === 0) return null;
        return (
          <section key={level.id} className="practice-group" aria-labelledby={`lvl-${level.id}`}>
            <h2 id={`lvl-${level.id}`}>{level.title} <span className={`badge level-${level.id}`}>{list.length}</span></h2>
            <ul className="practice-tiles">
              {list.map(c => {
                const best = bestByChallenge.get(c.id);
                return (
                  <li key={c.id}>
                    <Link to={`/challenges/${c.id}`} className={`practice-tile ${PRACTICE_TONE}`}>
                      <span className="practice-tile-top">
                        <span className="practice-code">{c.code}</span>
                        <span className="badge">{TYPE_LABEL[c.type] ?? c.type}</span>
                        {best !== undefined && <span className={`badge ${best === 100 ? 'success' : 'primary'}`}>Best {best}%</span>}
                      </span>
                      <strong>{c.title}</strong>
                      <span>{c.summary}</span>
                      <span className="tile-meta">
                        {c.timeTargetMinutes ? <><Clock size={12} aria-hidden="true" /> ~{c.timeTargetMinutes} min</> : null}
                        <span className="practice-open">Open <ArrowRight size={13} aria-hidden="true" /></span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
