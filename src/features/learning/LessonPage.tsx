import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, ArrowRight, BookOpen, CheckCircle2, CircleHelp, Info, Lightbulb, Play } from 'lucide-react';
import { Callout } from '@/components/ui/Callout';
import type { LessonBlock, QuizQuestion } from '@/domain/encyclopedia/schema';
import { getLesson, getPath, getLessonsForPath } from '@/data/learning/paths';
import { getArticle } from '@/data/encyclopedia/index';
import { useProgress } from '@/lib/persistence/progress';
import { FigureCard } from '@/ui/figure/FigureCard';
import { pathLook } from './tones';
import '@/styles/learn-pages.css';

const CALLOUT: Record<'info' | 'warning' | 'recommendation', { cls: string; icon: typeof Info }> = {
  info: { cls: 'callout info', icon: Info },
  warning: { cls: 'callout warning', icon: AlertTriangle },
  recommendation: { cls: 'callout recommendation', icon: Lightbulb },
};

// ─── Block renderers ──────────────────────────────────────────────────────────

function renderBlock(block: LessonBlock, i: number, tone: string) {
  switch (block.kind) {
    case 'text':
      return <p key={i}>{block.content}</p>;

    case 'heading':
      return block.level === 2 ? <h2 key={i}>{block.text}</h2> : <h3 key={i}>{block.text}</h3>;

    case 'callout': {
      const c = CALLOUT[block.variant];
      return (
        <div key={i} className={c.cls} role="note">
          {block.title && <strong><c.icon size={15} aria-hidden="true" style={{ verticalAlign: '-2px', marginRight: 6 }} />{block.title}</strong>}
          <span>{block.content}</span>
        </div>
      );
    }

    case 'list':
      return block.ordered
        ? <ol key={i}>{block.items.map((item, j) => <li key={j}>{item}</li>)}</ol>
        : <ul key={i}>{block.items.map((item, j) => <li key={j}>{item}</li>)}</ul>;

    case 'quote':
      return (
        <blockquote key={i} className="lesson-quote">
          <p>“{block.text}”</p>
          <cite>— {block.attribution}</cite>
        </blockquote>
      );

    case 'concept-link':
      // Concept links are gathered into one row of chips at the end of the lesson.
      return null;

    case 'studio-link':
      return (
        <div key={i} className={`lesson-try ${tone}`}>
          <p>{block.description}</p>
          <Link to={block.to} className={`lrn-tool ${tone}`}>
            <span className="lrn-tool-icon" aria-hidden="true"><Play size={15} /></span>
            <span><small>Try it</small><strong>{block.label.replace(/^Try it:\s*/i, '')}</strong></span>
            <ArrowRight size={16} aria-hidden="true" className="lrn-tool-go" />
          </Link>
        </div>
      );

    case 'interactive':
      return (
        <div key={i} className="lesson-figure">
          <FigureCard id={block.vizId} eyebrow="Try it" caption={block.caption} />
        </div>
      );
  }
}

// ─── Quiz component ───────────────────────────────────────────────────────────

function QuizSection({ questions, tone, onAllRevealed }: { questions: QuizQuestion[]; tone: string; onAllRevealed: (score: number) => void }) {
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  function select(qid: string, idx: number) {
    if (revealed[qid]) return;
    setAnswers(prev => ({ ...prev, [qid]: idx }));
  }

  function reveal(qid: string) {
    const nextRevealed = { ...revealed, [qid]: true };
    setRevealed(nextRevealed);
    if (questions.every(q => nextRevealed[q.id])) {
      onAllRevealed(questions.filter(q => answers[q.id] === q.correctIndex).length);
    }
  }

  return (
    <section className={`quiz ${tone}`} aria-labelledby="quiz-h">
      <div className="quiz-head">
        <span className="tile-icon" aria-hidden="true"><CircleHelp size={20} /></span>
        <div>
          <p>Check yourself · {questions.length} question{questions.length === 1 ? '' : 's'}</p>
          <h2 id="quiz-h">Quiz</h2>
        </div>
      </div>
      {questions.map(q => {
        const selected = answers[q.id] ?? null;
        const isRevealed = revealed[q.id] ?? false;
        const isCorrect = selected === q.correctIndex;
        return (
          <div key={q.id} className="quiz-q">
            <p>{q.text}</p>
            <div className="quiz-options">
              {q.options.map((opt, idx) => {
                const state = isRevealed
                  ? idx === q.correctIndex ? ' is-right' : selected === idx ? ' is-wrong' : ''
                  : selected === idx ? ' is-chosen' : '';
                return (
                  <button key={idx} type="button" className={`quiz-option${state}`} onClick={() => select(q.id, idx)} disabled={isRevealed} aria-pressed={selected === idx}>
                    <span className="dot" aria-hidden="true" />
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
            {selected !== null && !isRevealed && (
              <button type="button" className="btn primary small" onClick={() => reveal(q.id)}>Check answer</button>
            )}
            {isRevealed && (
              <div className={`quiz-feedback ${isCorrect ? 'is-right' : 'is-wrong'}`} role="status">
                <strong>{isCorrect ? 'Correct' : 'Incorrect'}</strong> — {q.explanation}
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LessonPage() {
  const { pathId, lessonId } = useParams<{ pathId: string; lessonId: string }>();
  const lesson = lessonId ? getLesson(lessonId) : undefined;
  const path   = pathId   ? getPath(pathId)    : undefined;
  const { tone, icon: Icon } = pathLook(pathId);

  const siblings     = pathId ? getLessonsForPath(pathId) : [];
  const currentIndex = siblings.findIndex(l => l.id === lessonId);
  const prevLesson   = currentIndex > 0 ? siblings[currentIndex - 1] : null;
  const nextLesson   = currentIndex >= 0 && currentIndex < siblings.length - 1 ? siblings[currentIndex + 1] : null;

  const progress = useProgress(s => (lessonId ? s.lessons[lessonId] : undefined));
  const completeLesson = useProgress(s => s.completeLesson);

  useEffect(() => {
    if (!lesson || !pathId) return;
    useProgress.getState().touch({ kind: 'lesson', title: lesson.title, to: `/learn/${pathId}/${lesson.id}` });
  }, [lesson, pathId]);

  if (!lesson) {
    return (
      <div className="page lrn-page">
        <Link to={pathId ? `/learn/${pathId}` : '/learn'} className="lrn-back"><ArrowLeft size={14} aria-hidden="true" /> {path?.title ?? 'Learn'}</Link>
        <Callout variant="warning" title="Lesson not found">
          No lesson found for <code>{lessonId}</code>.
        </Callout>
      </div>
    );
  }

  const quizTotal = lesson.quiz?.length ?? 0;
  const conceptLinks = lesson.body.filter((b): b is Extract<LessonBlock, { kind: 'concept-link' }> => b.kind === 'concept-link');

  return (
    <div className={`page lrn-page lesson-page ${tone}`}>
      <header className={`lrn-head ${tone}`}>
        <Link to={pathId ? `/learn/${pathId}` : '/learn'} className="lrn-back"><ArrowLeft size={14} aria-hidden="true" /> {path?.title ?? 'Learn'}</Link>
        <div className="lrn-head-main">
          <span className="lrn-head-icon" aria-hidden="true"><Icon size={28} /></span>
          <div className="lrn-head-text">
            <p className="lrn-eyebrow">
              {currentIndex >= 0 ? `Lesson ${currentIndex + 1} of ${siblings.length} · ` : ''}{lesson.durationMinutes} min
            </p>
            <h1>{lesson.title}</h1>
            <p>{lesson.summary}</p>
          </div>
          {progress && (
            <div className="lrn-head-aside">
              <span className="badge success"><CheckCircle2 size={13} aria-hidden="true" /> Completed{progress.quizTotal ? ` · quiz ${progress.quizScore}/${progress.quizTotal}` : ''}</span>
            </div>
          )}
        </div>
      </header>

      <article className="lesson-article">
        {lesson.body.map((block, i) => renderBlock(block, i, tone))}
      </article>

      {lesson.quiz && lesson.quiz.length > 0 && (
        <QuizSection questions={lesson.quiz} tone={tone} onAllRevealed={score => completeLesson(lesson.id, { score, total: quizTotal })} />
      )}

      {conceptLinks.length > 0 && (
        <section className="lesson-concepts" aria-labelledby="concepts-h">
          <h2 id="concepts-h">Concepts in this lesson</h2>
          <div className="lrn-jump">
            {conceptLinks.map((b, i) => (
              <Link key={`${b.conceptId}-${i}`} to={`/encyclopedia/${b.conceptId}`} className={`lrn-chip ${tone}`}>
                <BookOpen size={13} aria-hidden="true" /> {b.label ?? getArticle(b.conceptId)?.title ?? b.conceptId}
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="lesson-complete">
        <button
          type="button"
          className={`btn${progress ? ' is-complete' : ' primary'}`}
          onClick={() => completeLesson(lesson.id)}
          disabled={!!progress}
        >
          <CheckCircle2 size={16} aria-hidden="true" /> {progress ? 'Lesson complete' : 'Mark lesson complete'}
        </button>
      </div>

      <nav className="lrn-pager" aria-label="Lessons in this path">
        {prevLesson ? (
          <Link to={`/learn/${pathId}/${prevLesson.id}`} className={`lrn-pager-link is-prev ${tone}`}>
            <ArrowLeft size={18} aria-hidden="true" />
            <span><small>Previous</small>{prevLesson.title}</span>
          </Link>
        ) : (
          <Link to={pathId ? `/learn/${pathId}` : '/learn'} className="lrn-pager-link is-prev">
            <ArrowLeft size={18} aria-hidden="true" />
            <span><small>Back to</small>{path?.title ?? 'Learn'}</span>
          </Link>
        )}
        {nextLesson ? (
          <Link to={`/learn/${pathId}/${nextLesson.id}`} className={`lrn-pager-link is-next ${tone}`}>
            <span><small>Next</small>{nextLesson.title}</span>
            <span className="lrn-pager-icon" aria-hidden="true"><Icon size={20} /></span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        ) : (
          <Link to={pathId ? `/learn/${pathId}` : '/learn'} className={`lrn-pager-link is-next ${tone}`}>
            <span><small>Path finished?</small>Back to {path?.title ?? 'Learn'}</span>
            <span className="lrn-pager-icon" aria-hidden="true"><Icon size={20} /></span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        )}
      </nav>
    </div>
  );
}
