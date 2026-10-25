import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Callout } from '@/components/ui/Callout';
import { getPath, getLessonsForPath } from '@/data/learning/paths';

export default function PathPage() {
  const { pathId } = useParams<{ pathId: string }>();
  const path = pathId ? getPath(pathId) : undefined;
  const lessons = pathId ? getLessonsForPath(pathId) : [];

  if (!path) {
    return (
      <div style={{ maxWidth: 820 }}>
        <Link to="/learn" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-muted)', textDecoration: 'none', marginBottom: 20 }}>
          <ArrowLeft size={14} aria-hidden="true" /> Learning paths
        </Link>
        <Callout variant="warning" title="Path not found">
          No learning path found for <code>{pathId}</code>.
        </Callout>
      </div>
    );
  }

  const totalMinutes = lessons.reduce((sum, l) => sum + l.durationMinutes, 0);

  return (
    <div style={{ maxWidth: 820 }}>
      <Link to="/learn" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-muted)', textDecoration: 'none', marginBottom: 20 }}>
        <ArrowLeft size={14} aria-hidden="true" /> Learning paths
      </Link>

      <h1 style={{ marginBottom: 8 }}>{path.title}</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 12, maxWidth: '68ch' }}>{path.description}</p>

      <div style={{ display: 'flex', gap: 16, fontSize: 13, color: 'var(--text-subtle)', marginBottom: 28 }}>
        <span>
          <BookOpen size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} aria-hidden="true" />
          {lessons.length} lessons
        </span>
        <span>
          <Clock size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} aria-hidden="true" />
          ~{totalMinutes} minutes total
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {lessons.map((lesson, i) => (
          <Link key={lesson.id} to={`/learn/${pathId}/${lesson.id}`} style={{ textDecoration: 'none' }}>
            <Card style={{ cursor: 'pointer', transition: 'border-color 0.12s' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <div style={{
                  width: 28,
                  height: 28,
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                  fontWeight: 650,
                  flexShrink: 0,
                }}>
                  {i + 1}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 650, color: 'var(--text)', marginBottom: 3 }}>{lesson.title}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>{lesson.summary}</div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{ fontSize: 11, color: 'var(--text-subtle)' }}>
                      <Clock size={11} style={{ verticalAlign: 'middle', marginRight: 3 }} aria-hidden="true" />
                      {lesson.durationMinutes} min
                    </span>
                    {lesson.quiz && lesson.quiz.length > 0 && (
                      <Badge variant="info">{lesson.quiz.length} quiz question{lesson.quiz.length !== 1 ? 's' : ''}</Badge>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
