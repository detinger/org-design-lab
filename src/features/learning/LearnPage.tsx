import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { ALL_PATHS, getLessonsForPath } from '@/data/learning/paths';

export default function LearnPage() {
  return (
    <div>
      <h1 style={{ marginBottom: 8 }}>Learn</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 28, maxWidth: '66ch' }}>
        Structured learning paths from classical management theory to modern structural toolkits.
        Each path has lessons, quizzes, and links to the encyclopedia and Org Studio.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {ALL_PATHS.map((path, i) => {
          const lessons = getLessonsForPath(path.id);
          const totalMinutes = lessons.reduce((sum, l) => sum + l.durationMinutes, 0);
          return (
            <Link key={path.id} to={`/learn/${path.id}`} style={{ textDecoration: 'none' }}>
              <Card style={{ cursor: 'pointer', transition: 'border-color 0.12s', display: 'block' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                  <div style={{
                    width: 36,
                    height: 36,
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--primary-soft)',
                    color: 'var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: 15,
                    flexShrink: 0,
                  }}>
                    {i + 1}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 15, fontWeight: 650, color: 'var(--text)' }}>{path.title}</span>
                      {path.prerequisitePathIds.length > 0 && (
                        <Badge variant="info">Requires: Foundations</Badge>
                      )}
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '0 0 10px', maxWidth: '70ch' }}>{path.description}</p>
                    <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--text-subtle)' }}>
                      <span>
                        <BookOpen size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} aria-hidden="true" />
                        {lessons.length} lesson{lessons.length !== 1 ? 's' : ''}
                      </span>
                      <span>
                        <Clock size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} aria-hidden="true" />
                        ~{Math.round(totalMinutes / 60 * 10) / 10} hours
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
