import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import type { ConceptArticle, EvidenceClass } from '@/domain/encyclopedia/schema';
import { CATEGORY } from './categories';
import { ALL_ARTICLES, TIMELINE_EVENTS, searchArticles } from '@/data/encyclopedia/index';

// ─── Timeline ─────────────────────────────────────────────────────────────────

const DECADE_LABELS = [...new Set(TIMELINE_EVENTS.map(e => e.decade))];

export function TimelineTab() {
  const [selectedDecade, setSelectedDecade] = useState<string | null>(null);
  const events = selectedDecade ? TIMELINE_EVENTS.filter(e => e.decade === selectedDecade) : TIMELINE_EVENTS;

  return (
    <div className="ref-article" style={{ maxWidth: 860 }}>
      <p className="muted">{TIMELINE_EVENTS.length} key moments — from Taylor's scientific management (1911) to platform engineering (2020).</p>
      <div className="ref-chips" role="group" aria-label="Filter by decade">
        <button type="button" className="lrn-chip tone-teal" aria-pressed={!selectedDecade} onClick={() => setSelectedDecade(null)}>All</button>
        {DECADE_LABELS.map(d => (
          <button key={d} type="button" className="lrn-chip tone-teal" aria-pressed={selectedDecade === d} onClick={() => setSelectedDecade(d === selectedDecade ? null : d)}>{d}</button>
        ))}
      </div>
      <ol className="ref-timeline">
        {events.map(event => (
          <li key={event.id} className={`${CATEGORY[event.category].tone}${event.significance === 'major' ? ' is-major' : ''}`}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--tone-ink)', fontVariantNumeric: 'tabular-nums', minWidth: 36, flexShrink: 0, paddingTop: 2 }}>{event.year}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14.5, fontWeight: 650, marginBottom: 2 }}>
                  {event.conceptId ? <Link to={`/encyclopedia/${event.conceptId}`}>{event.title}</Link> : event.title}
                </div>
                <div className="muted" style={{ fontSize: 13, lineHeight: 1.55 }}>{event.description}</div>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

// ─── Compare desk ─────────────────────────────────────────────────────────────

const EVIDENCE_LABEL: Record<EvidenceClass, string> = {
  research: 'Research',
  theory: 'Theory',
  practitioner: 'Practitioner',
  'official-framework': 'Official',
  illustrative: 'Illustrative',
};

function unitOfAnalysis(article: ConceptArticle): string {
  if (article.category === 'culture' || article.category === 'human') return 'People, groups, and shared practice';
  if (article.category === 'systems') return 'Relationships, feedback, and system boundaries';
  if (article.category === 'governance') return 'Decision rights, accountability, and oversight';
  if (article.category === 'measurement') return 'Measures, outcomes, and behavior under measurement';
  if (article.category === 'it-operations') return 'Digital service and delivery system';
  if (article.category === 'ai') return 'Joint human–AI task and lifecycle risk';
  if (article.category === 'org-design') return 'Teams, units, roles, and coordination';
  return 'Work system and organizational context';
}

const bulletList = (items: string[]) => <ul style={{ margin: 0, paddingLeft: 16 }}>{items.map((item, i) => <li key={i} style={{ fontSize: 12, marginBottom: 3 }}>{item}</li>)}</ul>;

const COMPARE_FIELDS: Array<{ key: string; label: string; render: (a: ConceptArticle) => React.ReactNode }> = [
  { key: 'kind', label: 'Kind', render: a => a.kind },
  { key: 'evidence', label: 'Evidence', render: a => EVIDENCE_LABEL[a.evidenceClass] },
  { key: 'review', label: 'Review / version', render: a => `${a.reviewStatus} · ${a.versionLabel ?? a.lastReviewed}` },
  { key: 'period', label: 'Period', render: a => a.historicalPeriod ?? '—' },
  { key: 'authors', label: 'Authors', render: a => a.authors.map(x => x.name).join(', ') || '—' },
  { key: 'unit', label: 'Unit of analysis', render: unitOfAnalysis },
  { key: 'problem', label: 'Problem', render: a => <span style={{ fontSize: 12 }}>{a.sections.problem}</span> },
  { key: 'mechanism', label: 'Mechanism / assumptions', render: a => <span style={{ fontSize: 12 }}>{a.sections.mechanism}</span> },
  { key: 'apply', label: 'How to apply', render: a => <span style={{ fontSize: 12 }}>{a.sections.howToApply}</span> },
  { key: 'strengths', label: 'Strengths', render: a => bulletList(a.sections.strengths) },
  { key: 'limits', label: 'Limits', render: a => bulletList(a.sections.limits) },
  { key: 'avoid', label: 'When not to use', render: a => bulletList(a.sections.whenNotToUse) },
  { key: 'misconceptions', label: 'Common misconceptions', render: a => bulletList(a.sections.misconceptions) },
  { key: 'sources', label: 'Canonical reading', render: a => bulletList(a.primarySources.map(source => `${source.authorOrOrganization} (${source.year ?? 'n.d.'}), ${source.title}`)) },
];

const MAX_COMPARE = 4;

export function CompareTab({ initialIds }: { initialIds: string[] }) {
  const [selected, setSelected] = useState<string[]>(
    () => initialIds.filter(id => ALL_ARTICLES.some(a => a.id === id)).slice(0, MAX_COMPARE),
  );
  const [query, setQuery] = useState('');

  const matches = useMemo(() => {
    if (!query.trim()) return [];
    return searchArticles(query).filter(a => !selected.includes(a.id)).slice(0, 8);
  }, [query, selected]);

  const add = (id: string) => {
    if (selected.length >= MAX_COMPARE || selected.includes(id)) return;
    setSelected(prev => [...prev, id]);
    setQuery('');
  };
  const remove = (id: string) => setSelected(prev => prev.filter(x => x !== id));

  const selectedArticles = selected.map(id => ALL_ARTICLES.find(a => a.id === id)).filter((a): a is ConceptArticle => a !== undefined);
  const full = selected.length >= MAX_COMPARE;

  return (
    <div>
      <p className="muted" style={{ maxWidth: '66ch' }}>
        Compare 2–{MAX_COMPARE} concepts side by side: evidence base, unit of analysis, limits and when not to use each.
      </p>

      <div style={{ marginBottom: 20 }}>
        <div className="field-label" style={{ marginBottom: 8 }}>Selected ({selected.length}/{MAX_COMPARE})</div>
        <div className="pill-row" style={{ marginBottom: 12 }}>
          {selectedArticles.length === 0 && <span className="muted" style={{ fontSize: 13 }}>Nothing selected yet.</span>}
          {selectedArticles.map(a => (
            <span key={a.id} className={`lrn-chip ${CATEGORY[a.category].tone}`}>
              {a.title}
              <button
                type="button"
                onClick={() => remove(a.id)}
                aria-label={`Remove ${a.title} from comparison`}
                style={{ border: 0, background: 'none', padding: 0, display: 'inline-flex', color: 'inherit', cursor: 'pointer' }}
              >
                <X size={13} aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>

        <div className="ref-search" style={{ maxWidth: 420 }}>
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            role="combobox"
            value={query}
            onChange={e => setQuery(e.target.value)}
            disabled={full}
            placeholder={full ? `Maximum of ${MAX_COMPARE} selected` : 'Add a concept to compare…'}
            aria-label="Add a concept to compare"
            aria-autocomplete="list"
            aria-controls={matches.length > 0 ? 'compare-matches' : undefined}
            aria-expanded={matches.length > 0}
            onKeyDown={e => { if (e.key === 'Enter' && matches[0]) { e.preventDefault(); add(matches[0].id); } }}
          />
          {matches.length > 0 && (
            <ul
              id="compare-matches"
              role="listbox"
              aria-label="Matching concepts"
              style={{
                listStyle: 'none', margin: '4px 0 0', padding: 4, position: 'absolute', zIndex: 5, left: 0, right: 0,
                background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)',
              }}
            >
              {matches.map(a => (
                <li key={a.id} role="option" aria-selected={false}>
                  <button
                    type="button"
                    onClick={() => add(a.id)}
                    style={{ width: '100%', textAlign: 'left', border: 0, background: 'none', padding: '7px 10px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', color: 'var(--text)', fontSize: 13, fontFamily: 'var(--font-sans)' }}
                  >
                    <span style={{ fontWeight: 600 }}>{a.title}</span>
                    <span style={{ color: 'var(--text-subtle)', marginLeft: 8, fontSize: 12 }}>{a.kind}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {selectedArticles.length >= 2 ? (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th scope="col" style={{ width: 130 }}>Aspect</th>
                {selectedArticles.map(a => (
                  <th key={a.id} scope="col" style={{ minWidth: 190 }}><Link to={`/encyclopedia/${a.id}`}>{a.title}</Link></th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARE_FIELDS.map(field => (
                <tr key={field.key}>
                  <th scope="row" style={{ fontSize: 12, color: 'var(--text-muted)', background: 'var(--bg-subtle)' }}>{field.label}</th>
                  {selectedArticles.map(a => (
                    <td key={a.id} style={{ lineHeight: 1.55 }}>{field.render(a)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="ref-empty">Add at least 2 concepts to see a side-by-side comparison</div>
      )}
    </div>
  );
}
