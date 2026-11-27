import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, LayoutTemplate, Network } from 'lucide-react';
import { ALL_PATHS, getLessonsForPath, getPath } from '@/data/learning/paths';
import { CHALLENGES } from '@/data/challenges';
import type { ChallengeDefinition } from '@/domain/challenges/schema';
import { pathCompletion, useProgress } from '@/lib/persistence/progress';
import { ProgressBar } from './ProgressBar';
import { hours, pathLook, PRACTICE_TONE } from './tones';
import '@/styles/learn-pages.css';

/** A small road with one stop per lesson; completed stops are filled. Decorative — the tile text says the same. */
function PathArt({ total, done }: { total: number; done: (i: number) => boolean }) {
  const pts = Array.from({ length: total }, (_, i) => {
    const t = total === 1 ? 0.5 : i / (total - 1);
    return [14 + t * 192, 50 - Math.sin(t * Math.PI * 2.2) * 24] as const;
  });
  const road = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const next = Array.from({ length: total }, (_, i) => i).find(i => !done(i));
  return (
    <svg className="lrn-art" viewBox="0 0 220 96" aria-hidden="true">
      <path className="lrn-art-road" d={road} strokeLinejoin="round" />
      {pts.map(([x, y], i) => (
        <g key={i}>
          <circle className={`lrn-art-stop${done(i) ? ' is-done' : ''}${i === next ? ' is-next' : ''}`} cx={x} cy={y} r={9} />
          <text className={`lrn-art-num${done(i) ? ' is-done' : ''}`} x={x} y={y + 3.5} textAnchor="middle">{i + 1}</text>
        </g>
      ))}
      {next !== undefined && <circle className="lrn-art-traveller" cx={pts[next]![0]} cy={pts[next]![1]} r={14} />}
    </svg>
  );
}

export default function LearnPage() {
  const lessonProgress = useProgress(s => s.lessons);
  const totalMinutes = ALL_PATHS.reduce((sum, p) => sum + getLessonsForPath(p.id).reduce((s, l) => s + l.durationMinutes, 0), 0);

  return (
    <div className="page lrn-page">
      <header className="lrn-hero">
        <h1>Learn</h1>
        <p>Four paths from classical theory to AI-era governance — {ALL_PATHS.reduce((n, p) => n + p.lessonIds.length, 0)} lessons, about {hours(totalMinutes)} in all. Progress is saved in this browser.</p>
      </header>

      <ul className="lrn-doors">
        {ALL_PATHS.map((path, i) => {
          const { tone, icon: Icon } = pathLook(path.id);
          const lessons = getLessonsForPath(path.id);
          const minutes = lessons.reduce((sum, l) => sum + l.durationMinutes, 0);
          const done = lessons.filter(l => lessonProgress[l.id]).length;
          const interactive = lessons.filter(l => l.body.some(b => b.kind === 'interactive')).length;
          const after = path.prerequisitePathIds.map(id => getPath(id)?.title).filter(Boolean);
          return (
            <li key={path.id} style={{ display: 'flex' }}>
              <Link to={`/learn/${path.id}`} className={`lrn-door ${tone}`} style={{ flex: 1 }}>
                <span className="lrn-door-art"><PathArt total={lessons.length} done={k => !!lessonProgress[lessons[k]!.id]} /></span>
                <span className="lrn-door-body">
                  <span className="lrn-door-top">
                    <span className="lrn-door-icon" aria-hidden="true"><Icon size={20} /></span>
                    <span className="lrn-door-num" aria-hidden="true">{i + 1}</span>
                  </span>
                  <span className="lrn-door-title">{path.title}</span>
                  <span className="lrn-door-text">{path.description}</span>
                  <span className="lrn-door-inside">
                    <span>{lessons.length} lessons</span>
                    {interactive > 0 && <span>{interactive} interactive</span>}
                    <span>quiz each</span>
                  </span>
                  {after.length > 0 && <span className="lrn-door-after">After {after.join(' and ')}</span>}
                  <ProgressBar fraction={pathCompletion(lessonProgress, path.lessonIds)} label={`${path.title}: ${done} of ${lessons.length} lessons`} />
                  <span className="lrn-door-foot">
                    <span className="lrn-door-meta">
                      <span>~{hours(minutes)}</span>
                      <span>{done === lessons.length && done > 0 ? <><CheckCircle2 size={13} aria-hidden="true" /> done</> : `${done} of ${lessons.length}`}</span>
                    </span>
                    <ArrowRight size={18} aria-hidden="true" className="lrn-door-go" />
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <PracticeSection />

      <nav className="lrn-onward" aria-label="Beyond Learn">
        <Link to="/cases" className="lrn-onward-link tone-orange"><Network size={18} aria-hidden="true" /><span><strong>Cases</strong> Put the ideas to work on a fictional organisation</span></Link>
        <Link to="/studio" className="lrn-onward-link tone-primary"><LayoutTemplate size={18} aria-hidden="true" /><span><strong>Studio</strong> Model your own organisation and compare a proposal</span></Link>
      </nav>
    </div>
  );
}

/** Practice exercises grouped under the path whose lessons cover most of their concepts. */
function groupChallengesByPath(): Array<{ title: string; pathId?: string; challenges: ChallengeDefinition[] }> {
  const pathConcepts = ALL_PATHS.map(path => ({
    path,
    concepts: new Set(getLessonsForPath(path.id).flatMap(lesson => lesson.conceptIds)),
  }));
  const groups = new Map<string, ChallengeDefinition[]>();
  for (const challenge of CHALLENGES) {
    let best: { id: string; overlap: number } = { id: 'more', overlap: 0 };
    for (const { path, concepts } of pathConcepts) {
      const overlap = challenge.expectedConceptIds.filter(id => concepts.has(id)).length;
      if (overlap > best.overlap) best = { id: path.id, overlap };
    }
    groups.set(best.id, [...(groups.get(best.id) ?? []), challenge]);
  }
  return [...ALL_PATHS.map(p => ({ title: p.title, pathId: p.id })), { title: 'More practice', pathId: 'more' }]
    .filter(g => groups.has(g.pathId))
    .map(g => ({ title: g.title, pathId: g.pathId === 'more' ? undefined : g.pathId, challenges: groups.get(g.pathId)! }));
}

function PracticeSection() {
  const groups = groupChallengesByPath();
  if (groups.length === 0) return null;
  return (
    <section className={`lrn-quick ${PRACTICE_TONE}`} aria-labelledby="practice-heading">
      <h2 id="practice-heading">Practice</h2>
      <p>Scenario decisions, matching exercises and short memos with explained feedback. Use them after a path, or on their own. <Link to="/challenges">All exercises</Link></p>
      <div className="lrn-quick-fams">
        {groups.map(group => (
          <div key={group.title} className={`lrn-quick-fam ${PRACTICE_TONE}`}>
            <span className="lrn-quick-label">{group.title}</span>
            <ul className="practice-list">
              {group.challenges.map(c => (
                <li key={c.id}>
                  <Link to={`/challenges/${c.id}`} className="practice-item">
                    <span className="practice-code">{c.code}</span>
                    <span className="practice-title">{c.title}</span>
                    <span className={`badge level-${c.difficulty}`}>{c.difficulty}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
