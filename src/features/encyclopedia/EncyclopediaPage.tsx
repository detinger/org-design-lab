import React, { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import type { ConceptArticle } from '@/domain/encyclopedia/schema';
import { ALL_ARTICLES, searchArticles } from '@/data/encyclopedia/index';
import { TimelineTab } from './ReferenceTabs';
import { ReferenceChooser, type ReferenceView } from './ReferenceChooser';
import { CATEGORY, KIND_LABEL, STREAMS, streamTone, type Stream } from './categories';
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

const inStream = (s: Stream, a: ConceptArticle) => s.categories.includes(a.category);

function ArticlesTab() {
  const [query, setQuery] = useState('');
  // Filter by stream — the same five the timeline map is drawn in.
  const [stream, setStream] = useState<Stream | null>(null);

  const articles = useMemo(() => {
    let results = searchArticles(query);
    if (stream) results = results.filter(a => inStream(stream, a));
    return results;
  }, [query, stream]);

  return (
    <div className="ref-concepts">
      <div className="ref-search">
        <Search size={16} aria-hidden="true" />
        <input type="search" placeholder="Search concepts, theories, thinkers…" value={query} onChange={e => setQuery(e.target.value)} aria-label="Search encyclopedia" />
      </div>
      <div className="ref-chips" role="group" aria-label="Filter by stream">
        <button type="button" className="lrn-chip tone-teal" aria-pressed={stream === null} onClick={() => setStream(null)}>All ({ALL_ARTICLES.length})</button>
        {STREAMS.map(s => {
          const count = ALL_ARTICLES.filter(a => inStream(s, a)).length;
          if (!count) return null;
          return (
            <button key={s.id} type="button" className={`lrn-chip ${streamTone(s)}`} aria-pressed={stream?.id === s.id} onClick={() => setStream(stream?.id === s.id ? null : s)}>
              {s.label} ({count})
            </button>
          );
        })}
      </div>
      <ul className="ref-core">{articles.map(a => <CoreTile key={a.id} article={a} />)}</ul>
      {articles.length === 0 && (
        <div className="ref-empty">
          No articles matching <strong>“{query}”</strong>{stream && <> in <strong>{stream.label}</strong></>}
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
      {activeTab === 'timeline' && <TimelineTab chooser={chooser} focus={searchParams.get('focus')} />}
    </div>
  );
}
