import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Callout } from '@/components/ui/Callout';
import { Card } from '@/components/ui/Card';
import type { ConceptKind, EvidenceClass } from '@/domain/encyclopedia/schema';
import { getArticle, getRelatedArticles } from '@/data/encyclopedia/index';
import { getPathForLesson, getQuizLessonsForConcept, LESSON_BY_ID } from '@/data/learning/paths';
import { VISUALIZATION_BY_ID } from '@/data/visualizations';
import { CHALLENGES } from '@/data/challenges';

const KIND_VARIANT: Record<ConceptKind, 'primary' | 'accent' | 'info' | 'default' | 'success'> = {
  framework: 'primary',
  principle: 'accent',
  model: 'info',
  theory: 'default',
  metric: 'success',
  method: 'info',
  person: 'default',
  pattern: 'default',
};

const EVIDENCE_LABEL: Record<EvidenceClass, string> = {
  research: 'Research-backed',
  theory: 'Theoretical',
  practitioner: 'Practitioner',
  'official-framework': 'Official Framework',
  illustrative: 'Illustrative',
};

const EVIDENCE_VARIANT: Record<EvidenceClass, 'success' | 'info' | 'accent' | 'primary' | 'default'> = {
  research: 'success',
  theory: 'info',
  practitioner: 'accent',
  'official-framework': 'primary',
  illustrative: 'default',
};

function SectionBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <h2 style={{ fontSize: 18, fontWeight: 650, marginBottom: 10 }}>{title}</h2>
      {children}
    </div>
  );
}

const tryLinkStyle: React.CSSProperties = {
  display: 'block',
  padding: '10px 14px',
  borderRadius: 'var(--radius-sm)',
  border: '1px solid var(--border)',
  background: 'var(--bg-elevated)',
  textDecoration: 'none',
};

function TryItLink({ to, title, description }: { to: string; title: string; description: string }) {
  return (
    <Link to={to} style={tryLinkStyle}>
      <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--primary)' }}>{title}</div>
      <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{description}</div>
    </Link>
  );
}

function StringList({ items }: { items: string[] }) {
  return (
    <ul style={{ margin: 0, paddingLeft: 22, lineHeight: 1.8 }}>
      {items.map((item, i) => (
        <li key={i} style={{ color: 'var(--text-muted)', fontSize: 14 }}>{item}</li>
      ))}
    </ul>
  );
}

export default function ConceptPage() {
  const { conceptId } = useParams<{ conceptId: string }>();
  const article = conceptId ? getArticle(conceptId) : undefined;
  const related = conceptId ? getRelatedArticles(conceptId) : [];

  if (!article) {
    return (
      <div style={{ maxWidth: 820 }}>
        <Link to="/encyclopedia" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-muted)', textDecoration: 'none', marginBottom: 20 }}>
          <ArrowLeft size={14} aria-hidden="true" /> Encyclopedia
        </Link>
        <Callout variant="warning" title="Article not found">
          No article found for <code>{conceptId}</code>. It may not be in the current content set.
        </Callout>
      </div>
    );
  }

  const { sections } = article;

  const visuals = article.visualizations
    .map(id => VISUALIZATION_BY_ID.get(id))
    .filter(v => v !== undefined);
  const quizLessonIds = new Set([...article.exercises, ...getQuizLessonsForConcept(article.id).map(l => l.id)]);
  const quizLessons = [...quizLessonIds]
    .map(id => LESSON_BY_ID.get(id))
    .filter(l => l !== undefined)
    .map(lesson => ({ lesson, path: getPathForLesson(lesson.id) }))
    .filter(x => x.path !== undefined);
  const compareIds = [article.id, ...related.slice(0, 2).map(r => r.id)];
  const challenges = CHALLENGES.filter(c => c.expectedConceptIds.includes(article.id));

  return (
    <div style={{ maxWidth: 820 }}>
      {/* Back link */}
      <Link to="/encyclopedia" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-muted)', textDecoration: 'none', marginBottom: 20 }}>
        <ArrowLeft size={14} aria-hidden="true" /> Encyclopedia
      </Link>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
        <h1 style={{ margin: 0, flex: 1, minWidth: 200 }}>{article.title}</h1>
        <div style={{ display: 'flex', gap: 6, flexShrink: 0, flexWrap: 'wrap', marginTop: 4 }}>
          <Badge variant={KIND_VARIANT[article.kind] ?? 'default'}>{article.kind}</Badge>
          <Badge variant={EVIDENCE_VARIANT[article.evidenceClass]}>{EVIDENCE_LABEL[article.evidenceClass]}</Badge>
          {article.reviewStatus === 'verified' && <Badge variant="success">Verified</Badge>}
        </div>
      </div>

      {/* Meta */}
      <div style={{ fontSize: 13, color: 'var(--text-subtle)', marginBottom: 16, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        {article.historicalPeriod && <span>Period: {article.historicalPeriod}</span>}
        {article.authors.length > 0 && <span>Authors: {article.authors.map(a => a.name).join(', ')}</span>}
        {article.versionLabel && <span>Version: {article.versionLabel}</span>}
      </div>

      {/* Summary */}
      <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--text)', marginBottom: 28, padding: '14px 16px', background: 'var(--primary-soft)', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--primary)' }}>
        {article.summary}
      </p>

      {/* Main sections */}
      <SectionBlock title="The problem addressed">
        <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--text-muted)' }}>{sections.problem}</p>
      </SectionBlock>

      <SectionBlock title="How it works">
        <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--text-muted)' }}>{sections.mechanism}</p>
      </SectionBlock>

      <SectionBlock title="IT example">
        <div style={{ padding: '12px 16px', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
          <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--text-muted)', margin: 0 }}>{sections.itExample}</p>
        </div>
      </SectionBlock>

      <SectionBlock title="How to apply">
        <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--text-muted)' }}>{sections.howToApply}</p>
      </SectionBlock>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16, marginBottom: 24 }}>
        <div>
          <h3 style={{ fontSize: 15, fontWeight: 650, marginBottom: 8 }}>Strengths</h3>
          <StringList items={sections.strengths} />
        </div>
        <div>
          <h3 style={{ fontSize: 15, fontWeight: 650, marginBottom: 8 }}>Limits</h3>
          <StringList items={sections.limits} />
        </div>
      </div>

      {sections.comparisons.length > 0 && (
        <SectionBlock title="Comparisons">
          <StringList items={sections.comparisons} />
        </SectionBlock>
      )}

      {sections.whenNotToUse.length > 0 && (
        <SectionBlock title="When not to use">
          <StringList items={sections.whenNotToUse} />
        </SectionBlock>
      )}

      {sections.misconceptions.length > 0 && (
        <SectionBlock title="Common misconceptions">
          <StringList items={sections.misconceptions} />
        </SectionBlock>
      )}

      {/* Try it: working visuals, quizzes and comparison */}
      <SectionBlock title="Try it">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {visuals.map(v => (
            <TryItLink key={v.id} to={v.to} title={v.title} description={v.description} />
          ))}
          {quizLessons.map(({ lesson, path }) => (
            <TryItLink
              key={lesson.id}
              to={`/learn/${path!.id}/${lesson.id}`}
              title={`Lesson & quiz: ${lesson.title}`}
              description={`${lesson.durationMinutes} min · ${lesson.quiz?.length ?? 0} questions with explained answers`}
            />
          ))}
          {related.length > 0 && (
            <TryItLink
              to={`/explore?tab=compare&ids=${compareIds.join(',')}`}
              title="Compare with related concepts"
              description={`Side-by-side: ${[article, ...related.slice(0, 2)].map(a => a.title).join(' · ')}`}
            />
          )}
          {challenges.map(c => (
            <TryItLink
              key={c.id}
              to={`/challenges/${c.id}`}
              title={`Challenge ${c.code}: ${c.title}`}
              description={`${c.difficulty} · ${c.summary}`}
            />
          ))}
        </div>
      </SectionBlock>

      {/* Primary sources */}
      {article.primarySources.length > 0 && (
        <SectionBlock title="Primary sources">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {article.primarySources.map((src, i) => (
              <div key={i} style={{ padding: '10px 14px', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', fontSize: 13 }}>
                <div style={{ fontWeight: 600, color: 'var(--text)', marginBottom: 2 }}>{src.title}</div>
                <div style={{ color: 'var(--text-muted)' }}>
                  {src.authorOrOrganization}
                  {src.year && <span style={{ marginLeft: 8 }}>({src.year})</span>}
                  {src.sourceType && <span style={{ marginLeft: 8, color: 'var(--text-subtle)' }}>{src.sourceType}</span>}
                </div>
                {src.note && <div style={{ color: 'var(--text-subtle)', marginTop: 4 }}>{src.note}</div>}
                {src.url && (
                  <a href={src.url} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--primary)', marginTop: 4, fontSize: 12 }}>
                    Source <ExternalLink size={11} aria-hidden="true" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </SectionBlock>
      )}

      {/* Related concepts */}
      {related.length > 0 && (
        <SectionBlock title="Related concepts">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {related.map(rel => (
              <Link
                key={rel.id}
                to={`/encyclopedia/${rel.id}`}
                style={{
                  padding: '5px 12px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border)',
                  background: 'var(--bg-elevated)',
                  fontSize: 13,
                  color: 'var(--primary)',
                  textDecoration: 'none',
                  fontWeight: 500,
                }}
              >
                {rel.title}
              </Link>
            ))}
          </div>
        </SectionBlock>
      )}

      {/* Footer meta */}
      <div style={{ marginTop: 32, padding: '10px 14px', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', fontSize: 12, color: 'var(--text-subtle)' }}>
        Last reviewed: {article.lastReviewed} · Provenance: {article.provenance.join(', ')} · ID: <code style={{ fontFamily: 'var(--font-mono)' }}>{article.id}</code>
      </div>
    </div>
  );
}
