import React from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { CHALLENGES } from '@/data/challenges';

const PLANNED = [
  { code: 'C01', title: 'Coordination vs. specialization', topic: 'Org design fundamentals' },
  { code: 'C15', title: 'Map teams onto Org Topologies 4×4', topic: 'Org Topologies' },
  { code: 'C17', title: 'Redesign for LeSS single-product', topic: 'LeSS' },
  { code: 'C19', title: 'AI bottleneck migration', topic: 'AI & org design' },
  { code: 'C24', title: 'Compare hierarchy, TT and OT', topic: 'Multi-framework' },
];

const LEVEL_VARIANT: Record<string, 'success' | 'warning' | 'error'> = {
  intro: 'success',
  intermediate: 'warning',
  advanced: 'error',
};

export default function ChallengesPage() {
  return (
    <div style={{ maxWidth: 900 }}>
      <h1 style={{ marginBottom: 8 }}>Challenges</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 24, maxWidth: '66ch' }}>
        Design problems with rubrics, hints and model answers. Scores come from deterministic checks on your model;
        several different designs can earn full marks. Reflection criteria are for you (or your teacher) to judge.
      </p>

      <h2 style={{ fontSize: 17, marginBottom: 10 }}>Available</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 28 }}>
        {CHALLENGES.map(c => (
          <Link key={c.id} to={`/challenges/${c.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
            <Card>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                <code style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-subtle)', width: 40, paddingTop: 2 }}>{c.code}</code>
                <div style={{ flex: 1, minWidth: 220 }}>
                  <div style={{ fontWeight: 600 }}>{c.title}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{c.summary}</div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <Badge variant="default">{c.type === 'model-diagnosis' ? 'diagnosis' : 'redesign'}</Badge>
                  <Badge variant={LEVEL_VARIANT[c.difficulty] ?? 'default'}>{c.difficulty}</Badge>
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>

      <h2 style={{ fontSize: 17, marginBottom: 10 }}>Planned</h2>
      <ul style={{ margin: 0, paddingLeft: 20, color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.8 }}>
        {PLANNED.map(c => <li key={c.code}><code>{c.code}</code> {c.title} — {c.topic}</li>)}
      </ul>
    </div>
  );
}
