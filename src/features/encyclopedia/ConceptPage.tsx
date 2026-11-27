import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Columns3, ExternalLink, Play, Trophy } from 'lucide-react';
import { Callout } from '@/components/ui/Callout';
import { getArticle, getRelatedArticles } from '@/data/encyclopedia/index';
import { getPathForLesson, getQuizLessonsForConcept, LESSON_BY_ID } from '@/data/learning/paths';
import { VISUALIZATION_BY_ID } from '@/data/visualizations';
import { CHALLENGES } from '@/data/challenges';
import { CATEGORY, EVIDENCE, KIND_LABEL } from './categories';
import '@/styles/pages.css';

function Section({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={className}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function TryIt({ to, label, title, icon: Icon, tone }: { to: string; label: string; title: string; icon: typeof Play; tone: string }) {
  return (
    <Link to={to} className={`lrn-tool ${tone}`}>
      <span className="lrn-tool-icon"><Icon size={16} aria-hidden="true" /></span>
      <span><small>{label}</small><strong>{title}</strong></span>
      <ArrowRight size={16} className="lrn-tool-go" aria-hidden="true" />
    </Link>
  );
}

const List = ({ items }: { items: string[] }) => <ul className="list-plain">{items.map((item, i) => <li key={i}>{item}</li>)}</ul>;

export default function ConceptPage() {
  const { conceptId } = useParams<{ conceptId: string }>();
  const article = conceptId ? getArticle(conceptId) : undefined;
  const related = conceptId ? getRelatedArticles(conceptId) : [];

  if (!article) {
    return (
      <div className="page page-narrow">
        <Link to="/encyclopedia" className="lrn-back"><ArrowLeft size={14} aria-hidden="true" />Reference</Link>
        <Callout variant="warning" title="Article not found">
          No article found for <code>{conceptId}</code>. It may not be in the current content set.
        </Callout>
      </div>
    );
  }

  const { sections } = article;
  const cat = CATEGORY[article.category];
  const visuals = article.visualizations.map(id => VISUALIZATION_BY_ID.get(id)).filter(v => v !== undefined);
  const quizLessonIds = new Set([...article.exercises, ...getQuizLessonsForConcept(article.id).map(l => l.id)]);
  const quizLessons = [...quizLessonIds]
    .map(id => LESSON_BY_ID.get(id))
    .filter(l => l !== undefined)
    .map(lesson => ({ lesson, path: getPathForLesson(lesson.id) }))
    .filter(x => x.path !== undefined);
  const compareIds = [article.id, ...related.slice(0, 2).map(r => r.id)];
  const challenges = CHALLENGES.filter(c => c.expectedConceptIds.includes(article.id));

  return (
    <article className={`page lrn-page ${cat.tone}`}>
      <header className="lrn-head">
        <Link to="/encyclopedia" className="lrn-back"><ArrowLeft size={14} aria-hidden="true" />Reference</Link>
        <div className="lrn-head-main">
          <span className="lrn-head-icon"><cat.icon size={26} aria-hidden="true" /></span>
          <div className="lrn-head-text">
            <p className="lrn-eyebrow">{KIND_LABEL[article.kind]} · {cat.label} · {EVIDENCE[article.evidenceClass].label}</p>
            <h1>{article.title}</h1>
            <p className="ref-meta">
              {article.historicalPeriod && <span>Period: {article.historicalPeriod}</span>}
              {article.authors.length > 0 && <span> · Authors: {article.authors.map(a => a.name).join(', ')}</span>}
            </p>
            {article.versionLabel && <p className="ref-meta"><span>Version: {article.versionLabel}</span></p>}
          </div>
        </div>
      </header>

      <div className="ref-article article">
        <p className="ref-summary">{article.summary}</p>

        <Section title="How it works"><p>{sections.mechanism}</p></Section>
        <Section title="IT example"><div className="ref-example"><p style={{ margin: 0 }}>{sections.itExample}</p></div></Section>
        <Section title="Limits" className="ref-limits"><List items={sections.limits} /></Section>

        <Section title="Try it">
          <div className="ref-try">
            {visuals.map(v => <TryIt key={v.id} to={v.to} label="Interactive figure" title={v.title} icon={Play} tone="tone-purple" />)}
            {quizLessons.map(({ lesson, path }) => (
              <TryIt key={lesson.id} to={`/learn/${path!.id}/${lesson.id}`} label={`Lesson & quiz · ${lesson.durationMinutes} min`} title={`Lesson & quiz: ${lesson.title}`} icon={BookOpen} tone="tone-blue" />
            ))}
            {related.length > 0 && (
              <TryIt to={`/encyclopedia?tab=compare&ids=${compareIds.join(',')}`} label={[article, ...related.slice(0, 2)].map(a => a.title).join(' · ')} title="Compare with related concepts" icon={Columns3} tone="tone-teal" />
            )}
            {challenges.map(c => (
              <TryIt key={c.id} to={`/challenges/${c.id}`} label={`Practice · ${c.difficulty}`} title={`Challenge ${c.code}: ${c.title}`} icon={Trophy} tone="tone-orange" />
            ))}
          </div>
        </Section>

        <Section title="The problem addressed"><p>{sections.problem}</p></Section>
        <Section title="How to apply"><p>{sections.howToApply}</p></Section>
        <div className="ref-two">
          <Section title="Strengths"><List items={sections.strengths} /></Section>
          {sections.whenNotToUse.length > 0 && <Section title="When not to use"><List items={sections.whenNotToUse} /></Section>}
        </div>
        {sections.comparisons.length > 0 && <Section title="Comparisons"><List items={sections.comparisons} /></Section>}
        {sections.misconceptions.length > 0 && <Section title="Common misconceptions"><List items={sections.misconceptions} /></Section>}

        {article.primarySources.length > 0 && (
          <Section title="Primary sources">
            <div className="ref-sources">
              {article.primarySources.map((src, i) => (
                <div key={i} className="card">
                  <strong>{src.title}</strong>
                  <span className="muted">{src.authorOrOrganization}{src.year ? ` (${src.year})` : ''}{src.sourceType ? ` · ${src.sourceType}` : ''}</span>
                  {src.note && <div className="muted" style={{ marginTop: 4 }}>{src.note}</div>}
                  {src.url && (
                    <a href={src.url} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 4, fontSize: 12 }}>
                      Source <ExternalLink size={11} aria-hidden="true" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </Section>
        )}

        {related.length > 0 && (
          <Section title="Related concepts">
            <div className="pill-row">
              {related.map(rel => <Link key={rel.id} to={`/encyclopedia/${rel.id}`} className={`lrn-chip ${CATEGORY[rel.category].tone}`}>{rel.title}</Link>)}
            </div>
          </Section>
        )}

        <details className="ref-about">
          <summary>About this entry</summary>
          <p>Review status: {article.reviewStatus} · Last reviewed: {article.lastReviewed} · Provenance: {article.provenance.join(', ')} · ID: <code>{article.id}</code></p>
        </details>
      </div>
    </article>
  );
}
