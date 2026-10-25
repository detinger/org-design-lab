import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { TabList } from '@/components/ui/TabList';
import type { ConceptArticle, ConceptCategory, EvidenceClass } from '@/domain/encyclopedia/schema';
import { ALL_ARTICLES, TIMELINE_EVENTS } from '@/data/encyclopedia/index';
import ConceptGraph from './ConceptGraph';
import { FrameworkGuide, RecommendationPlanner } from './SelectionGuide';

// ─── Timeline ─────────────────────────────────────────────────────────────────

const CATEGORY_COLORS: Record<ConceptCategory, string> = {
  classic:       'var(--text-subtle)',
  human:         'var(--text-subtle)',
  systems:       'var(--primary)',
  strategy:      'var(--accent)',
  agile:         'var(--success, #2f855a)',
  'it-operations': 'var(--primary)',
  'org-design':  'var(--accent)',
  culture:       'var(--warning, #b7791f)',
  governance:    'var(--text-subtle)',
  measurement:   'var(--primary)',
  ai:            'var(--accent)',
};

const DECADE_LABELS = [...new Set(TIMELINE_EVENTS.map(e => e.decade))];

function TimelineTab() {
  const [selectedDecade, setSelectedDecade] = useState<string | null>(null);

  const events = selectedDecade
    ? TIMELINE_EVENTS.filter(e => e.decade === selectedDecade)
    : TIMELINE_EVENTS;

  return (
    <div>
      <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 20, maxWidth: '66ch' }}>
        {TIMELINE_EVENTS.length} key moments — from Taylor's scientific management (1911) to platform engineering (2020).
      </p>

      {/* Decade filters */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 24 }}>
        <button
          onClick={() => setSelectedDecade(null)}
          style={{ padding: '3px 10px', borderRadius: 99, fontSize: 12, fontWeight: 550, border: '1px solid', cursor: 'pointer', borderColor: !selectedDecade ? 'var(--primary)' : 'var(--border)', background: !selectedDecade ? 'var(--primary-soft)' : 'var(--bg-elevated)', color: !selectedDecade ? 'var(--primary-strong)' : 'var(--text-muted)' }}
        >
          All
        </button>
        {DECADE_LABELS.map(d => (
          <button
            key={d}
            onClick={() => setSelectedDecade(d === selectedDecade ? null : d)}
            style={{ padding: '3px 10px', borderRadius: 99, fontSize: 12, fontWeight: 550, border: '1px solid', cursor: 'pointer', borderColor: selectedDecade === d ? 'var(--primary)' : 'var(--border)', background: selectedDecade === d ? 'var(--primary-soft)' : 'var(--bg-elevated)', color: selectedDecade === d ? 'var(--primary-strong)' : 'var(--text-muted)' }}
          >
            {d}
          </button>
        ))}
      </div>

      {/* Timeline list */}
      <div style={{ position: 'relative', paddingLeft: 28 }}>
        {/* Vertical line */}
        <div style={{ position: 'absolute', left: 10, top: 0, bottom: 0, width: 2, background: 'var(--border)' }} aria-hidden="true" />

        {events.map(event => (
          <div key={event.id} style={{ position: 'relative', marginBottom: 20 }}>
            {/* Dot */}
            <div style={{
              position: 'absolute',
              left: -22,
              top: 4,
              width: 10,
              height: 10,
              borderRadius: '50%',
              background: event.significance === 'major' ? CATEGORY_COLORS[event.category] : 'var(--border-strong)',
              border: '2px solid var(--bg)',
              zIndex: 1,
            }} aria-hidden="true" />

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
              <span style={{ fontSize: 12, fontWeight: 650, color: 'var(--primary)', fontVariantNumeric: 'tabular-nums', minWidth: 36, flexShrink: 0, paddingTop: 1 }}>{event.year}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 650, color: 'var(--text)', marginBottom: 3 }}>
                  {event.conceptId
                    ? <Link to={`/encyclopedia/${event.conceptId}`} style={{ color: 'var(--text)', textDecoration: 'none' }}>{event.title}</Link>
                    : event.title
                  }
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.55 }}>{event.description}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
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

function CompareTab({ initialIds }: { initialIds: string[] }) {
  const [selected, setSelected] = useState<string[]>(
    () => initialIds.filter(id => ALL_ARTICLES.some(a => a.id === id)).slice(0, 4)
  );

  function toggle(id: string) {
    setSelected(prev =>
      prev.includes(id)
        ? prev.filter(x => x !== id)
        : prev.length < 4 ? [...prev, id] : prev
    );
  }

  const selectedArticles = selected.map(id => ALL_ARTICLES.find(a => a.id === id)).filter((a): a is ConceptArticle => a !== undefined);

  return (
    <div>
      <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 16, maxWidth: '66ch' }}>
        Select 2–4 concepts to compare side-by-side. Use this to understand the differences in evidence base,
        scope, and trade-offs between frameworks.
      </p>

      {/* Selector */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
          Select concepts ({selected.length}/4)
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {ALL_ARTICLES.map(a => {
            const isSelected = selected.includes(a.id);
            const disabled = !isSelected && selected.length >= 4;
            return (
              <button
                key={a.id}
                onClick={() => !disabled && toggle(a.id)}
                style={{
                  padding: '3px 10px',
                  borderRadius: 99,
                  fontSize: 12,
                  fontWeight: 550,
                  border: '1px solid',
                  cursor: disabled ? 'not-allowed' : 'pointer',
                  borderColor: isSelected ? 'var(--primary)' : 'var(--border)',
                  background: isSelected ? 'var(--primary-soft)' : 'var(--bg-elevated)',
                  color: disabled ? 'var(--text-subtle)' : isSelected ? 'var(--primary-strong)' : 'var(--text-muted)',
                  opacity: disabled ? 0.5 : 1,
                }}
              >
                {a.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Comparison table */}
      {selectedArticles.length >= 2 ? (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: 'var(--bg-subtle)' }}>
                <th style={{ width: 110, padding: '8px 12px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
                  Aspect
                </th>
                {selectedArticles.map(a => (
                  <th key={a.id} style={{ padding: '8px 12px', textAlign: 'left', fontSize: 13, fontWeight: 650, color: 'var(--text)', border: '1px solid var(--border)', minWidth: 180 }}>
                    <Link to={`/encyclopedia/${a.id}`} style={{ color: 'var(--primary)', textDecoration: 'none' }}>{a.title}</Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARE_FIELDS.map(field => (
                <tr key={field.key}>
                  <th scope="row" style={{ padding: '8px 12px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', background: 'var(--bg-subtle)', border: '1px solid var(--border)', verticalAlign: 'top' }}>
                    {field.label}
                  </th>
                  {selectedArticles.map(a => (
                    <td key={a.id} style={{ padding: '8px 12px', color: 'var(--text-muted)', border: '1px solid var(--border)', verticalAlign: 'top', lineHeight: 1.55 }}>
                      {field.render(a)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ padding: '32px 0', textAlign: 'center', color: 'var(--text-subtle)', fontSize: 14, border: '1px dashed var(--border)', borderRadius: 'var(--radius)' }}>
          Select at least 2 concepts above to see a side-by-side comparison
        </div>
      )}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const TABS = [
  { id: 'timeline', label: 'Historical Timeline' },
  { id: 'graph', label: 'Concept Graph' },
  { id: 'compare',  label: 'Compare Frameworks' },
  { id: 'guide', label: 'Selection Guide' },
  { id: 'planner', label: 'Change Planner' },
];

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab') ?? 'timeline';
  const activeTab = TABS.some(tab => tab.id === requestedTab) ? requestedTab : 'timeline';
  const initialIds = (searchParams.get('ids') ?? '').split(',').filter(Boolean);
  const setActiveTab = (tab: string) => setSearchParams({ tab }, { replace: true });

  return (
    <div>
      <h1 style={{ marginBottom: 8 }}>Explore</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 20, maxWidth: '66ch' }}>
        Trace intellectual lineage, explore every concept relationship, compare assumptions and limits, or build a transparent change hypothesis.
      </p>

      <TabList tabs={TABS} activeTab={activeTab} onTabChange={setActiveTab} aria-label="Explore sections" />

      <div style={{ marginTop: 24 }}>
        {activeTab === 'timeline' && <TimelineTab />}
        {activeTab === 'graph' && <ConceptGraph />}
        {activeTab === 'compare'  && <CompareTab initialIds={initialIds} />}
        {activeTab === 'guide' && <FrameworkGuide />}
        {activeTab === 'planner' && <RecommendationPlanner />}
      </div>
    </div>
  );
}
