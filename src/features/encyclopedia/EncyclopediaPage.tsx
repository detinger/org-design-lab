import React, { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { TabList } from '@/components/ui/TabList';
import type { ConceptArticle, ConceptCategory } from '@/domain/encyclopedia/schema';
import { ALL_ARTICLES, searchArticles } from '@/data/encyclopedia/index';
import ConceptGraph from './ConceptGraph';
import { CompareTab, TimelineTab } from './ReferenceTabs';
import { CATEGORY, CATEGORY_ORDER, EVIDENCE, KIND_LABEL } from './categories';
import '@/styles/pages.css';

/** The concepts that the cases and lessons depend on; shown first, in this order. */
const CORE_CONCEPT_IDS = [
  'team-topologies', 'conways-law', 'toc-bottleneck', 'cynefin',
  'schein-culture', 'westrum-culture', 'dora-metrics', 'mintzberg-structures',
  'vsm-beer', 'org-topologies', 'littles-law', 'contingency-theory',
];

const TABS = [
  { id: 'articles', label: 'Articles' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'graph', label: 'Concept graph' },
  { id: 'compare', label: 'Compare' },
];

const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

function CoreTile({ article }: { article: ConceptArticle }) {
  const cat = CATEGORY[article.category];
  return (
    <li>
      <Link to={`/encyclopedia/${article.id}`} className={`tile ${cat.tone}`}>
        <span className="tile-icon"><cat.icon size={20} aria-hidden="true" /></span>
        <span className="tile-title">{article.title}</span>
        <span className="tile-text">{article.summary}</span>
        <span className="tile-meta">{KIND_LABEL[article.kind]} · {cat.label} <ArrowRight size={12} aria-hidden="true" /></span>
      </Link>
    </li>
  );
}

function ArticleCard({ article }: { article: ConceptArticle }) {
  const cat = CATEGORY[article.category];
  return (
    <li>
      <Link to={`/encyclopedia/${article.id}`} className={`ref-card ${cat.tone}`}>
        <span className="ref-card-top"><strong>{article.title}</strong><Badge variant="default">{KIND_LABEL[article.kind]}</Badge></span>
        <p>{clip(article.summary, 140)}</p>
        <span className="ref-card-meta"><Badge variant={EVIDENCE[article.evidenceClass].badge}>{EVIDENCE[article.evidenceClass].label}</Badge>{cat.label}</span>
      </Link>
    </li>
  );
}

function ArticlesTab() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ConceptCategory | null>(null);

  const core = useMemo(
    () => CORE_CONCEPT_IDS.map(id => ALL_ARTICLES.find(a => a.id === id)).filter((a): a is ConceptArticle => a !== undefined),
    [],
  );
  const availableCategories = useMemo(() => {
    const cats = new Set(ALL_ARTICLES.map(a => a.category));
    return CATEGORY_ORDER.filter(c => cats.has(c));
  }, []);
  const articles = useMemo(() => {
    let results = searchArticles(query);
    if (category) results = results.filter(a => a.category === category);
    return results;
  }, [query, category]);
  const filtering = query.trim().length > 0 || category !== null;

  return (
    <div>
      {!filtering && (
        <section style={{ marginBottom: 12 }}>
          <div className="section-title" style={{ marginTop: 0 }}><h2>Core concepts</h2></div>
          <p className="muted" style={{ marginTop: -6 }}>The twelve ideas the cases and lessons lean on most. Start here.</p>
          <ul className="ref-core">{core.map(a => <CoreTile key={a.id} article={a} />)}</ul>
        </section>
      )}

      <section>
        {!filtering && <div className="section-title"><h2>All articles</h2></div>}
        <div className="ref-search">
          <Search size={16} aria-hidden="true" />
          <input type="search" placeholder="Search concepts, theories, thinkers…" value={query} onChange={e => setQuery(e.target.value)} aria-label="Search encyclopedia" />
        </div>
        <div className="ref-chips" role="group" aria-label="Filter by category">
          <button type="button" className="lrn-chip tone-teal" aria-pressed={category === null} onClick={() => setCategory(null)}>All ({ALL_ARTICLES.length})</button>
          {availableCategories.map(cat => {
            const count = ALL_ARTICLES.filter(a => a.category === cat).length;
            return (
              <button key={cat} type="button" className={`lrn-chip ${CATEGORY[cat].tone}`} aria-pressed={category === cat} onClick={() => setCategory(cat === category ? null : cat)}>
                {CATEGORY[cat].label} ({count})
              </button>
            );
          })}
        </div>
        <ul className="ref-grid">{articles.map(a => <ArticleCard key={a.id} article={a} />)}</ul>
        {articles.length === 0 && (
          <div className="ref-empty">
            No articles matching <strong>“{query}”</strong>{category && <> in <strong>{CATEGORY[category].label}</strong></>}
          </div>
        )}
      </section>
    </div>
  );
}

export default function EncyclopediaPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab') ?? 'articles';
  const activeTab = TABS.some(tab => tab.id === requestedTab) ? requestedTab : 'articles';
  const initialIds = (searchParams.get('ids') ?? '').split(',').filter(Boolean);
  const focusId = searchParams.get('focus') ?? undefined;
  const setActiveTab = (tab: string) => setSearchParams(tab === 'articles' ? {} : { tab }, { replace: true });

  return (
    <div className="page lrn-page tone-teal">
      <header className="lrn-hero">
        <h1>Reference</h1>
        <p>Theories, frameworks and models behind the cases — with sources, limits and working examples.</p>
      </header>
      <div className="ref-tabs">
        <TabList tabs={TABS} activeTab={activeTab} onTabChange={setActiveTab} aria-label="Reference sections" />
      </div>
      {activeTab === 'articles' && <ArticlesTab />}
      {activeTab === 'timeline' && <TimelineTab />}
      {activeTab === 'graph' && <ConceptGraph focusId={focusId} />}
      {activeTab === 'compare' && <CompareTab initialIds={initialIds} />}
    </div>
  );
}
