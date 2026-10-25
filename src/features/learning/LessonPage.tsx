import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Clock } from 'lucide-react';
import { Callout } from '@/components/ui/Callout';
import type { LessonBlock, QuizQuestion } from '@/domain/encyclopedia/schema';
import { getLesson, getPath, getLessonsForPath } from '@/data/learning/paths';
import { getArticle } from '@/data/encyclopedia/index';

// ─── Block renderers ──────────────────────────────────────────────────────────

function renderBlock(block: LessonBlock, i: number) {
  switch (block.kind) {
    case 'text':
      return <p key={i} style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--text-muted)', marginBottom: 18 }}>{block.content}</p>;

    case 'heading':
      if (block.level === 2) {
        return <h2 key={i} style={{ fontSize: 19, fontWeight: 650, marginTop: 32, marginBottom: 10 }}>{block.text}</h2>;
      }
      return <h3 key={i} style={{ fontSize: 16, fontWeight: 650, marginTop: 24, marginBottom: 8 }}>{block.text}</h3>;

    case 'callout':
      return (
        <div key={i} style={{ marginBottom: 18 }}>
          <Callout variant={block.variant} title={block.title}>{block.content}</Callout>
        </div>
      );

    case 'list':
      return block.ordered
        ? <ol key={i} style={{ paddingLeft: 24, lineHeight: 1.8, marginBottom: 18 }}>{block.items.map((item, j) => <li key={j} style={{ fontSize: 14, color: 'var(--text-muted)' }}>{item}</li>)}</ol>
        : <ul key={i} style={{ paddingLeft: 24, lineHeight: 1.8, marginBottom: 18 }}>{block.items.map((item, j) => <li key={j} style={{ fontSize: 14, color: 'var(--text-muted)' }}>{item}</li>)}</ul>;

    case 'quote':
      return (
        <blockquote key={i} style={{ margin: '20px 0', padding: '14px 20px', borderLeft: '3px solid var(--primary)', background: 'var(--primary-soft)', borderRadius: '0 var(--radius-sm) var(--radius-sm) 0' }}>
          <p style={{ fontSize: 15, fontStyle: 'italic', color: 'var(--text)', margin: '0 0 8px', lineHeight: 1.7 }}>"{block.text}"</p>
          <cite style={{ fontSize: 13, color: 'var(--text-subtle)', fontStyle: 'normal' }}>— {block.attribution}</cite>
        </blockquote>
      );

    case 'concept-link': {
      const article = getArticle(block.conceptId);
      return (
        <div key={i} style={{ marginBottom: 12 }}>
          <Link
            to={`/encyclopedia/${block.conceptId}`}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--primary)', color: 'var(--primary)', fontSize: 13, fontWeight: 550, textDecoration: 'none' }}
          >
            <BookOpen size={13} aria-hidden="true" />
            {block.label ?? article?.title ?? block.conceptId}
          </Link>
        </div>
      );
    }

    case 'studio-link':
      return (
        <div key={i} style={{ marginBottom: 18, padding: '12px 16px', background: 'var(--bg-subtle)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>{block.description}</div>
          <Link to="/work" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg-elevated)', color: 'var(--text)', fontSize: 13, fontWeight: 550, textDecoration: 'none' }}>
            {block.label}
          </Link>
        </div>
      );
  }
}

// ─── Quiz component ───────────────────────────────────────────────────────────

function QuizSection({ questions }: { questions: QuizQuestion[] }) {
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  function select(qid: string, idx: number) {
    if (revealed[qid]) return;
    setAnswers(prev => ({ ...prev, [qid]: idx }));
  }

  function reveal(qid: string) {
    setRevealed(prev => ({ ...prev, [qid]: true }));
  }

  return (
    <div style={{ marginTop: 40 }}>
      <h2 style={{ fontSize: 19, fontWeight: 650, marginBottom: 20 }}>Quiz</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {questions.map((q) => {
          const selected = answers[q.id] ?? null;
          const isRevealed = revealed[q.id] ?? false;
          const isCorrect = selected === q.correctIndex;

          return (
            <div key={q.id} style={{ padding: '16px 18px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
              <p style={{ fontSize: 15, fontWeight: 550, marginBottom: 14, color: 'var(--text)' }}>{q.text}</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
                {q.options.map((opt, idx) => {
                  let bg = 'var(--bg-elevated)';
                  let borderColor = 'var(--border)';
                  let color = 'var(--text-muted)';

                  if (selected === idx && !isRevealed) {
                    bg = 'var(--primary-soft)';
                    borderColor = 'var(--primary)';
                    color = 'var(--text)';
                  } else if (isRevealed && idx === q.correctIndex) {
                    bg = 'var(--success-soft, #e3f4ea)';
                    borderColor = 'var(--success, #2f855a)';
                    color = 'var(--text)';
                  } else if (isRevealed && selected === idx && idx !== q.correctIndex) {
                    bg = 'var(--error-soft, #fbe9e7)';
                    borderColor = 'var(--error, #c0392b)';
                    color = 'var(--text)';
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => select(q.id, idx)}
                      disabled={isRevealed}
                      style={{
                        textAlign: 'left',
                        padding: '8px 12px',
                        borderRadius: 'var(--radius-sm)',
                        border: `1px solid ${borderColor}`,
                        background: bg,
                        color,
                        fontSize: 14,
                        cursor: isRevealed ? 'default' : 'pointer',
                        fontFamily: 'var(--font-sans)',
                        transition: 'background 0.1s, border-color 0.1s',
                      }}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {selected !== null && !isRevealed && (
                <button
                  onClick={() => reveal(q.id)}
                  style={{ padding: '6px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--primary)', background: 'var(--primary)', color: 'var(--text-on-primary)', fontSize: 13, fontWeight: 550, cursor: 'pointer', fontFamily: 'var(--font-sans)' }}
                >
                  Check answer
                </button>
              )}

              {isRevealed && (
                <div style={{ marginTop: 8, padding: '10px 14px', background: isCorrect ? 'var(--success-soft, #e3f4ea)' : 'var(--error-soft, #fbe9e7)', borderRadius: 'var(--radius-sm)', fontSize: 13, color: 'var(--text-muted)' }}>
                  <strong style={{ color: isCorrect ? 'var(--success, #2f855a)' : 'var(--error, #c0392b)' }}>
                    {isCorrect ? 'Correct' : 'Incorrect'}
                  </strong>{' '}
                  — {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LessonPage() {
  const { pathId, lessonId } = useParams<{ pathId: string; lessonId: string }>();
  const lesson = lessonId ? getLesson(lessonId) : undefined;
  const path   = pathId   ? getPath(pathId)    : undefined;

  const siblings     = pathId ? getLessonsForPath(pathId) : [];
  const currentIndex = siblings.findIndex(l => l.id === lessonId);
  const prevLesson   = currentIndex > 0 ? siblings[currentIndex - 1] : null;
  const nextLesson   = currentIndex >= 0 && currentIndex < siblings.length - 1 ? siblings[currentIndex + 1] : null;

  if (!lesson) {
    return (
      <div style={{ maxWidth: 820 }}>
        <Link to={pathId ? `/learn/${pathId}` : '/learn'} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-muted)', textDecoration: 'none', marginBottom: 20 }}>
          <ArrowLeft size={14} aria-hidden="true" /> {path?.title ?? 'Learning paths'}
        </Link>
        <Callout variant="warning" title="Lesson not found">
          No lesson found for <code>{lessonId}</code>.
        </Callout>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 760 }}>
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20, fontSize: 13, color: 'var(--text-subtle)' }}>
        <Link to="/learn" style={{ color: 'var(--text-subtle)', textDecoration: 'none' }}>Learn</Link>
        <span>/</span>
        {path && <Link to={`/learn/${pathId}`} style={{ color: 'var(--text-subtle)', textDecoration: 'none' }}>{path.title}</Link>}
        {path && <span>/</span>}
        <span style={{ color: 'var(--text-muted)' }}>{lesson.title}</span>
      </div>

      {/* Header */}
      <h1 style={{ marginBottom: 6 }}>{lesson.title}</h1>
      <p style={{ color: 'var(--text-muted)', fontSize: 15, marginBottom: 10 }}>{lesson.summary}</p>
      <div style={{ display: 'flex', gap: 14, fontSize: 12, color: 'var(--text-subtle)', marginBottom: 32 }}>
        <span><Clock size={12} style={{ verticalAlign: 'middle', marginRight: 3 }} aria-hidden="true" />{lesson.durationMinutes} min</span>
        {currentIndex >= 0 && (
          <span>Lesson {currentIndex + 1} of {siblings.length}</span>
        )}
      </div>

      {/* Body */}
      <div>
        {lesson.body.map((block, i) => renderBlock(block, i))}
      </div>

      {/* Quiz */}
      {lesson.quiz && lesson.quiz.length > 0 && (
        <QuizSection questions={lesson.quiz} />
      )}

      {/* Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 40, paddingTop: 20, borderTop: '1px solid var(--border)' }}>
        {prevLesson
          ? (
            <Link to={`/learn/${pathId}/${prevLesson.id}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text-muted)', fontSize: 13, textDecoration: 'none' }}>
              <ArrowLeft size={14} aria-hidden="true" /> {prevLesson.title}
            </Link>
          )
          : <span />
        }
        {nextLesson
          ? (
            <Link to={`/learn/${pathId}/${nextLesson.id}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 14px', border: '1px solid var(--primary)', borderRadius: 'var(--radius-sm)', background: 'var(--primary)', color: 'var(--text-on-primary)', fontSize: 13, fontWeight: 550, textDecoration: 'none' }}>
              {nextLesson.title} <ArrowRight size={14} aria-hidden="true" />
            </Link>
          )
          : (
            <Link to={pathId ? `/learn/${pathId}` : '/learn'} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'var(--text-muted)', fontSize: 13, textDecoration: 'none' }}>
              Back to path <ArrowRight size={14} aria-hidden="true" />
            </Link>
          )
        }
      </div>
    </div>
  );
}
