import React, { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import type { ConceptArticle, ConceptCategory } from '@/domain/encyclopedia/schema';
import { ALL_ARTICLES, searchArticles } from '@/data/encyclopedia/index';
import { TimelineTab } from './ReferenceTabs';
import { ReferenceChooser, type ReferenceView } from './ReferenceChooser';
import { CATEGORY, CATEGORY_ORDER, KIND_LABEL } from './categories';
import '@/styles/pages.css';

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

function ArticlesTab() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ConceptCategory | null>(null);

  const availableCategories = useMemo(() => {
    const cats = new Set(ALL_ARTICLES.map(a => a.category));
    return CATEGORY_ORDER.filter(c => cats.has(c));
  }, []);
  const articles = useMemo(() => {
    let results = searchArticles(query);
    if (category) results = results.filter(a => a.category === category);
    return results;
  }, [query, category]);

  return (
    <div className="ref-concepts">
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
      <ul className="ref-core">{articles.map(a => <CoreTile key={a.id} article={a} />)}</ul>
      {articles.length === 0 && (
        <div className="ref-empty">
          No articles matching <strong>“{query}”</strong>{category && <> in <strong>{CATEGORY[category].label}</strong></>}
        </div>
      )}
    </div>
  );
}

export default function EncyclopediaPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab') ?? 'articles';
  const activeTab: ReferenceView = requestedTab === 'timeline' ? 'timeline' : 'articles';
  const setActiveTab = (tab: string) => setSearchParams(tab === 'articles' ? {} : { tab }, { replace: true });

  const onTimeline = activeTab === 'timeline';

  const chooser = <ReferenceChooser active={activeTab} onChange={setActiveTab} />;

  return (
    <div className={`page lrn-page tone-teal ref-page${onTimeline ? ' ref-page--timeline' : ''}`}>
      {onTimeline ? (
        // The map takes the whole height: no hero, just the chooser floating over the map.
        <h1 className="sr-only">Reference timeline</h1>
      ) : (
        <div className="ref-page-head">
          <header className="lrn-hero">
            <h1>Reference</h1>
            <p>Theories, frameworks and models behind the cases — with sources, limits and working examples.</p>
          </header>
          {chooser}
        </div>
      )}
      {activeTab === 'articles' && <ArticlesTab />}
      {activeTab === 'timeline' && <TimelineTab chooser={chooser} />}
    </div>
  );
}
