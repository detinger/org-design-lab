import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Clock, Trophy } from 'lucide-react';
import { Callout } from '@/components/ui/Callout';
import { ALL_PATHS, getPath, getLessonsForPath } from '@/data/learning/paths';
import { CHALLENGE_BY_ID } from '@/data/challenges';
import { getArticle } from '@/data/encyclopedia/index';
import { pathCompletion, useProgress } from '@/lib/persistence/progress';
import { ProgressBar } from './ProgressBar';
import { hours, pathLook } from './tones';
import '@/styles/learn-pages.css';

export default function PathPage() {
  const { pathId } = useParams<{ pathId: string }>();
  const path = pathId ? getPath(pathId) : undefined;
  const lessons = pathId ? getLessonsForPath(pathId) : [];
  const lessonProgress = useProgress(s => s.lessons);

  if (!path) {
    return (
      <div className="page lrn-page">
        <Link to="/learn" className="lrn-back"><ArrowLeft size={14} aria-hidden="true" /> Learn</Link>
        <Callout variant="warning" title="Path not found">
          No learning path found for <code>{pathId}</code>.
        </Callout>
      </div>
    );
  }

  const { tone, icon: Icon, index } = pathLook(path.id);
  const totalMinutes = lessons.reduce((sum, l) => sum + l.durationMinutes, 0);
  const done = lessons.filter(l => lessonProgress[l.id]).length;
  const next = lessons.find(l => !lessonProgress[l.id]);
  const allDone = lessons.length > 0 && !next;
  const capstoneChallenge = path.capstoneChallengeId ? CHALLENGE_BY_ID.get(path.capstoneChallengeId) : undefined;
  const capstoneConcept = path.capstoneConceptId ? getArticle(path.capstoneConceptId) : undefined;

  return (
    <div className={`page lrn-page ${tone}`}>
      <header className={`lrn-head ${tone}`}>
        <Link to="/learn" className="lrn-back"><ArrowLeft size={14} aria-hidden="true" /> Learn</Link>
        <div className="lrn-head-main">
          <span className="lrn-head-icon" aria-hidden="true"><Icon size={28} /></span>
          <div className="lrn-head-text">
            <p className="lrn-eyebrow">Path {index + 1} of {ALL_PATHS.length} · about {hours(totalMinutes)}</p>
            <h1>{path.title}</h1>
            <p>{path.description}</p>
          </div>
          {next && (
            <div className="lrn-head-aside">
              <Link to={`/learn/${path.id}/${next.id}`} className="btn primary">
                {done === 0 ? 'Start' : 'Continue'}: {next.title} <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </header>

      <div className="path-progress">
        <ProgressBar fraction={pathCompletion(lessonProgress, path.lessonIds)} label={`${done} of ${lessons.length} lessons complete`} />
        <span>{done} of {lessons.length} complete</span>
        <span className="path-meta">
          <span><BookOpen size={13} aria-hidden="true" /> {lessons.length} lessons</span>
          <span><Clock size={13} aria-hidden="true" /> ~{totalMinutes} minutes</span>
        </span>
      </div>

      <ol className="lesson-list" aria-label="Lessons">
        {lessons.map((lesson, i) => {
          const progress = lessonProgress[lesson.id];
          const isNext = next?.id === lesson.id;
          const interactive = lesson.body.some(b => b.kind === 'interactive');
          const tryIt = !interactive && lesson.body.some(b => b.kind === 'studio-link');
          return (
            <li key={lesson.id}>
              <Link to={`/learn/${path.id}/${lesson.id}`} className={`lesson-card${progress ? ' is-done' : ''}${isNext ? ' is-next' : ''}`}>
                <span className="lesson-num">{progress ? <CheckCircle2 size={18} aria-label="Completed" /> : i + 1}</span>
                <span className="lesson-body">
                  <strong>{lesson.title}</strong>
                  <span>{lesson.summary}</span>
                  <span className="lesson-tags">
                    <span className="min"><Clock size={12} aria-hidden="true" /> {lesson.durationMinutes} min</span>
                    {lesson.quiz && lesson.quiz.length > 0 && (
                      <span className={`badge${progress?.quizTotal ? ' success' : ''}`}>
                        {progress?.quizTotal
                          ? `Quiz ${progress.quizScore}/${progress.quizTotal}`
                          : `${lesson.quiz.length} quiz question${lesson.quiz.length !== 1 ? 's' : ''}`}
                      </span>
                    )}
                    {interactive && <span className="badge tone">Interactive</span>}
                    {tryIt && <span className="badge">Try it</span>}
                    {isNext && <span className="badge accent">Up next</span>}
                  </span>
                </span>
                <ArrowRight size={18} aria-hidden="true" className="lesson-go" />
              </Link>
            </li>
          );
        })}
      </ol>

      {(capstoneChallenge || capstoneConcept) && (
        <section className="path-capstone" aria-labelledby="capstone-h">
          <h2 id="capstone-h">Capstone</h2>
          {capstoneChallenge && (
            <Link to={`/challenges/${capstoneChallenge.id}`} className="try-card">
              <Trophy size={20} aria-hidden="true" />
              <span><strong>Challenge {capstoneChallenge.code}: {capstoneChallenge.title}</strong><br /><span className="subtle-text">{allDone ? 'You have finished the lessons — try it now.' : 'Best attempted after the lessons above.'}</span></span>
              <span className="go">Open <ArrowRight size={14} aria-hidden="true" /></span>
            </Link>
          )}
          {capstoneConcept && (
            <p>Anchor concept: <Link to={`/encyclopedia/${capstoneConcept.id}`}>{capstoneConcept.title}</Link></p>
          )}
        </section>
      )}
    </div>
  );
}
