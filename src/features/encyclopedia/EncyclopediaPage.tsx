import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import type { ConceptCategory, ConceptKind } from '@/domain/encyclopedia/schema';
import { ALL_ARTICLES, searchArticles } from '@/data/encyclopedia/index';

const CATEGORY_LABELS: Record<ConceptCategory, string> = {
  classic: 'Classical',
  human: 'Human Relations',
  systems: 'Systems',
  strategy: 'Strategy',
  agile: 'Agile & Lean',
  'it-operations': 'IT Operations',
  'org-design': 'Org Design',
  culture: 'Culture',
  governance: 'Governance',
  measurement: 'Measurement',
  ai: 'AI Era',
};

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

const EVIDENCE_LABEL: Record<string, string> = {
  research: 'Research',
  theory: 'Theory',
  practitioner: 'Practitioner',
  'official-framework': 'Official',
  illustrative: 'Illustrative',
};

const EVIDENCE_VARIANT: Record<string, 'success' | 'info' | 'accent' | 'primary' | 'default'> = {
  research: 'success',
  theory: 'info',
  practitioner: 'accent',
  'official-framework': 'primary',
  illustrative: 'default',
};

export default function EncyclopediaPage() {
  const [query, setQuery]   = useState('');
  const [category, setCategory] = useState<ConceptCategory | null>(null);
  const reviewedCount = ALL_ARTICLES.filter(article => article.reviewStatus === 'verified').length;

  const availableCategories = useMemo(() => {
    const cats = new Set(ALL_ARTICLES.map(a => a.category));
    return (Object.keys(CATEGORY_LABELS) as ConceptCategory[]).filter(c => cats.has(c));
  }, []);

  const articles = useMemo(() => {
    let results = searchArticles(query);
    if (category) results = results.filter(a => a.category === category);
    return results;
  }, [query, category]);

  return (
    <div>
      <h1 style={{ marginBottom: 8 }}>Encyclopedia</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 24, maxWidth: '66ch' }}>
        {ALL_ARTICLES.length} articles · {reviewedCount} reviewed — theories, frameworks, thinkers, and models with primary-source
        references, critical context, and IT examples.
      </p>

      {/* Search */}
      <div style={{ position: 'relative', maxWidth: 480, marginBottom: 16 }}>
        <Search
          size={16}
          style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-subtle)', pointerEvents: 'none' }}
          aria-hidden="true"
        />
        <input
          type="search"
          placeholder="Search concepts, theories, thinkers…"
          value={query}
          onChange={e => setQuery(e.target.value)}
          aria-label="Search encyclopedia"
          style={{
            width: '100%',
            height: 34,
            padding: '0 10px 0 34px',
            fontSize: 14,
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border)',
            background: 'var(--bg-elevated)',
            color: 'var(--text)',
            fontFamily: 'var(--font-sans)',
          }}
        />
      </div>

      {/* Category filters */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 24 }}>
        <button
          onClick={() => setCategory(null)}
          style={{
            padding: '3px 10px',
            borderRadius: 99,
            fontSize: 12,
            fontWeight: 550,
            border: '1px solid',
            cursor: 'pointer',
            borderColor: category === null ? 'var(--primary)' : 'var(--border)',
            background: category === null ? 'var(--primary-soft)' : 'var(--bg-elevated)',
            color: category === null ? 'var(--primary-strong)' : 'var(--text-muted)',
          }}
        >
          All ({ALL_ARTICLES.length})
        </button>
        {availableCategories.map(cat => {
          const count = ALL_ARTICLES.filter(a => a.category === cat).length;
          return (
            <button
              key={cat}
              onClick={() => setCategory(cat === category ? null : cat)}
              style={{
                padding: '3px 10px',
                borderRadius: 99,
                fontSize: 12,
                fontWeight: 550,
                border: '1px solid',
                cursor: 'pointer',
                borderColor: category === cat ? 'var(--primary)' : 'var(--border)',
                background: category === cat ? 'var(--primary-soft)' : 'var(--bg-elevated)',
                color: category === cat ? 'var(--primary-strong)' : 'var(--text-muted)',
              }}
            >
              {CATEGORY_LABELS[cat]} ({count})
            </button>
          );
        })}
      </div>

      {/* Results */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: 12 }}>
        {articles.map(article => (
          <Link key={article.id} to={`/encyclopedia/${article.id}`} style={{ textDecoration: 'none' }}>
            <Card style={{ cursor: 'pointer', transition: 'border-color 0.12s, box-shadow 0.12s', height: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6, gap: 8 }}>
                <span style={{ fontSize: 14, fontWeight: 650, color: 'var(--text)', lineHeight: 1.3 }}>{article.title}</span>
                <Badge variant={KIND_VARIANT[article.kind] ?? 'default'}>{article.kind}</Badge>
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5, margin: '0 0 10px' }}>
                {article.summary.length > 110 ? article.summary.slice(0, 108) + '…' : article.summary}
              </p>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <Badge variant={EVIDENCE_VARIANT[article.evidenceClass] ?? 'default'}>
                  {EVIDENCE_LABEL[article.evidenceClass]}
                </Badge>
                <span style={{ fontSize: 11, color: 'var(--text-subtle)' }}>
                  {CATEGORY_LABELS[article.category]}
                </span>
              </div>
            </Card>
          </Link>
        ))}
      </div>

      {articles.length === 0 && (
        <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
          No articles matching <strong>"{query}"</strong>
          {category && <> in <strong>{CATEGORY_LABELS[category]}</strong></>}
        </div>
      )}
    </div>
  );
}
