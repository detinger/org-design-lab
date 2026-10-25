import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Compass, FlaskConical, LayoutTemplate, Library, Network, Trophy } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ALL_ARTICLES, TIMELINE_EVENTS } from '@/data/encyclopedia/index';
import { ALL_PATHS } from '@/data/learning/paths';
import { CHALLENGES } from '@/data/challenges';

const FEATURED_IDS = ['team-topologies', 'conways-law', 'cynefin', 'org-topologies', 'dora-metrics', 'schein-culture'];
const REVIEWED_ARTICLE_COUNT = ALL_ARTICLES.filter(article => article.reviewStatus === 'verified').length;

const KIND_VARIANT: Record<string, 'primary' | 'accent' | 'info' | 'default' | 'success'> = {
  framework: 'primary', principle: 'accent', model: 'info', theory: 'default',
  metric: 'success', method: 'info', person: 'default', pattern: 'default',
};

const SECTIONS = [
  {
    to: '/learn',
    icon: BookOpen,
    title: 'Learn',
    description: `${ALL_PATHS.length} learning paths — Foundations of Organisation Design through modern structural toolkits.`,
    badge: `${ALL_PATHS.length} paths`,
    badgeVariant: 'primary' as const,
  },
  {
    to: '/encyclopedia',
    icon: Library,
    title: 'Encyclopedia',
    description: `${ALL_ARTICLES.length} articles (${REVIEWED_ARTICLE_COUNT} reviewed) — theories, frameworks, thinkers, and models with primary-source references.`,
    badge: `${ALL_ARTICLES.length} articles`,
    badgeVariant: 'default' as const,
  },
  {
    to: '/explore',
    icon: Compass,
    title: 'Explore',
    description: `Historical timeline, full concept graph, framework comparison, selection guide, and transparent change planner.`,
    badge: 'New',
    badgeVariant: 'accent' as const,
  },
  {
    to: '/work',
    icon: LayoutTemplate,
    title: 'Org Studio',
    description: 'Design and visualise IT organisations with multiple analytical lenses in one canonical model.',
    badge: 'Phase 2',
    badgeVariant: 'info' as const,
  },
  {
    to: '/simulation',
    icon: FlaskConical,
    title: 'Simulation Lab',
    description: 'Reproducible flow and capacity experiments with transparent assumptions and seeded randomness.',
    badge: 'Phase 6',
    badgeVariant: 'info' as const,
  },
  {
    to: '/challenges',
    icon: Trophy,
    title: 'Challenges',
    description: `${CHALLENGES.length} guided design puzzles, scenario decisions, and open missions with deterministic feedback.`,
    badge: 'Phase 7',
    badgeVariant: 'info' as const,
  },
  {
    to: '/cases',
    icon: Network,
    title: 'Case Studies',
    description: 'Fictional IT organisations to diagnose, redesign, and analyse — from campus IT to AI-augmented teams.',
    badge: 'Phase 8',
    badgeVariant: 'info' as const,
  },
];

export default function HomePage() {
  const featuredArticles = FEATURED_IDS.map(id => ALL_ARTICLES.find(a => a.id === id)).filter(Boolean);
  const recentEvents = TIMELINE_EVENTS.slice(-4).reverse();

  return (
    <div>
      {/* Hero */}
      <div style={{ marginBottom: 32 }}>
        <p className="eyebrow" style={{ marginBottom: 8 }}>Org Design Lab</p>
        <h1 style={{ fontSize: 32, fontWeight: 650, letterSpacing: '-0.02em', marginBottom: 12 }}>
          Learn to design IT organisations
        </h1>
        <p style={{ fontSize: 15, color: 'var(--text-muted)', maxWidth: '62ch', lineHeight: 1.6, margin: 0 }}>
          Explore theories from Taylor to Team Topologies. Design, simulate, and compare organisational structures.
          Solve real-world IT challenges with transparent, evidence-based tools.
        </p>
      </div>

      {/* Start learning CTA */}
      <div style={{ background: 'var(--primary-soft)', border: '1px solid var(--primary)', borderRadius: 'var(--radius)', padding: '14px 18px', marginBottom: 28, display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        <BookOpen size={18} style={{ color: 'var(--primary)', marginTop: 1, flexShrink: 0 }} aria-hidden="true" />
        <div>
          <div style={{ fontWeight: 650, color: 'var(--primary-strong)', marginBottom: 4 }}>
            Start here: Foundations of Organisation Design
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            7 lessons · ~3.5 hours · Classical theory, contingency, systems thinking, Conway's Law, and alignment.
          </div>
        </div>
        <Link
          to="/learn/foundations"
          style={{ marginLeft: 'auto', flexShrink: 0, display: 'inline-flex', alignItems: 'center', padding: '6px 14px', background: 'var(--primary)', color: 'var(--text-on-primary)', borderRadius: 'var(--radius-sm)', fontSize: 13, fontWeight: 550, textDecoration: 'none' }}
        >
          Start learning
        </Link>
      </div>

      {/* Featured articles */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <h2 style={{ fontSize: 16, fontWeight: 650, margin: 0 }}>Featured articles</h2>
          <Link to="/encyclopedia" style={{ fontSize: 13, color: 'var(--primary)', textDecoration: 'none' }}>All {ALL_ARTICLES.length} articles →</Link>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 10 }}>
          {featuredArticles.map(article => article && (
            <Link key={article.id} to={`/encyclopedia/${article.id}`} style={{ textDecoration: 'none' }}>
              <Card style={{ cursor: 'pointer', transition: 'border-color 0.12s', height: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 5, gap: 6 }}>
                  <span style={{ fontSize: 13, fontWeight: 650, color: 'var(--text)' }}>{article.title}</span>
                  <Badge variant={KIND_VARIANT[article.kind] ?? 'default'}>{article.kind}</Badge>
                </div>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5, margin: 0 }}>
                  {article.summary.length > 80 ? article.summary.slice(0, 78) + '…' : article.summary}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Timeline preview */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <h2 style={{ fontSize: 16, fontWeight: 650, margin: 0 }}>Recent intellectual history</h2>
          <Link to="/explore" style={{ fontSize: 13, color: 'var(--primary)', textDecoration: 'none' }}>Full timeline →</Link>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {recentEvents.map(event => (
            <div key={event.id} style={{ display: 'flex', gap: 12, padding: '10px 14px', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
              <span style={{ fontSize: 12, fontWeight: 650, color: 'var(--primary)', fontVariantNumeric: 'tabular-nums', minWidth: 36, flexShrink: 0, paddingTop: 1 }}>{event.year}</span>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginBottom: 2 }}>
                  {event.conceptId
                    ? <Link to={`/encyclopedia/${event.conceptId}`} style={{ color: 'var(--text)', textDecoration: 'none' }}>{event.title}</Link>
                    : event.title}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{event.description.slice(0, 100)}…</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section grid */}
      <div style={{ marginBottom: 32, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
        {SECTIONS.map(section => {
          const Icon = section.icon;
          return (
            <Link key={section.to} to={section.to} style={{ textDecoration: 'none', display: 'block' }}>
              <Card style={{ height: '100%', transition: 'border-color 0.12s, box-shadow 0.12s', cursor: 'pointer' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Icon size={18} style={{ color: 'var(--primary)' }} aria-hidden="true" />
                    <span style={{ fontSize: 16, fontWeight: 650, color: 'var(--text)' }}>{section.title}</span>
                  </div>
                  <Badge variant={section.badgeVariant}>{section.badge}</Badge>
                </div>
                <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5, margin: 0 }}>{section.description}</p>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Build status */}
      <div style={{ padding: '16px', background: 'var(--bg-subtle)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
          Implementation status
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6 }}>
          <strong style={{ color: 'var(--success, #2f855a)' }}>Phase 0 ✓</strong> Schema, docs, architecture decisions — complete.<br />
          <strong style={{ color: 'var(--success, #2f855a)' }}>Phase 1 ✓</strong> Shell, design system, routing — complete.<br />
          <strong style={{ color: 'var(--success, #2f855a)' }}>Phase 2 ✓</strong> Canonical editor + Cytoscape graph — complete.<br />
          <strong style={{ color: 'var(--success, #2f855a)' }}>Phase 3 ✓</strong> Encyclopedia ({ALL_ARTICLES.length} articles), learning paths ({ALL_PATHS.length} paths, {ALL_PATHS.reduce((s, p) => s + p.lessonIds.length, 0)} lessons), Explore — complete.
        </div>
      </div>
    </div>
  );
}
