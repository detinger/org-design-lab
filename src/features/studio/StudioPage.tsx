import React, { useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, Building2, FilePlus, FolderOpen, Plus, Rocket, Upload } from 'lucide-react';
import { Callout } from '@/components/ui/Callout';
import { CASE_BY_ID, CASE_LIBRARY } from '@/data/cases';
import type { StudioDoc } from '@/domain/studio/model';
import { newDoc, scenarioFromCase, TEMPLATES } from '@/domain/studio/templates';
import { metrics } from '@/domain/studio/insights';
import { useStudio } from './store';
import { StudioEditor } from './StudioEditor';
import { CaseIcon, caseTone } from '@/features/cases/tones';
import '@/styles/pages.css';
import './studio.css';
import '@/ui/figure/figure.css';

/** Creates (or reopens) the design for a case and returns its id. */
export function openCaseDesign(caseId: string): string | null {
  const c = CASE_BY_ID.get(caseId);
  if (!c) return null;
  const { docs, put } = useStudio.getState();
  const existing = Object.values(docs).find(d => d.caseId === caseId);
  if (existing) return existing.id;
  const doc = newDoc(c.title, scenarioFromCase(c), caseId);
  put(doc);
  return doc.id;
}

function isDoc(x: unknown): x is StudioDoc {
  const d = x as StudioDoc;
  return !!d && typeof d.id === 'string' && typeof d.name === 'string' && Array.isArray(d.scenarios) && d.scenarios.length > 0
    && d.scenarios.every(s => Array.isArray(s.units) && Array.isArray(s.dependencies) && Array.isArray(s.accountabilities) && s.units.filter(u => u.parentId === null).length === 1);
}

function StudioHome() {
  const navigate = useNavigate();
  const docs = useStudio(s => s.docs);
  const put = useStudio(s => s.put);
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const list = Object.values(docs).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const fromTemplate = (id: string) => {
    const t = TEMPLATES.find(x => x.id === id)!;
    const doc = newDoc(t.id === 'blank' ? 'Untitled design' : t.name, t.build());
    put(doc);
    navigate(`/studio/${doc.id}`);
  };

  const importFile = async (file: File) => {
    try {
      const data: unknown = JSON.parse(await file.text());
      if (!isDoc(data)) { setError('That file is not a Studio design.'); return; }
      const now = new Date().toISOString();
      const doc = { ...data, id: `${data.id}-import-${Date.now().toString(36)}`, updatedAt: now };
      put(doc);
      navigate(`/studio/${doc.id}`);
    } catch {
      setError('The file could not be read as JSON.');
    }
  };

  const templateIcon = { 'functional-it': Building2, startup: Rocket, blank: FilePlus } as Record<string, typeof FilePlus>;

  return (
    <div className="page lrn-page tone-primary st-home">
      <section className="hero st-hero">
        <div>
          <p className="eyebrow">Design · compare · plan the change</p>
          <h1>Studio</h1>
          <p className="lede">
            Model an organisation as it is today, copy it into a proposal, change it, and compare: structure,
            accountabilities and who waits for whom — with a change plan you can take to a discussion.
          </p>
          <div className="btn-row">
            <button type="button" className="btn primary cta" onClick={() => fromTemplate('functional-it')}><Plus size={18} aria-hidden="true" /> New design from a template</button>
            <button type="button" className="btn cta" onClick={() => fileRef.current?.click()}><Upload size={18} aria-hidden="true" /> Import JSON</button>
          </div>
        </div>
        <StudioArt />
      </section>
      <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={e => { const f = e.target.files?.[0]; if (f) void importFile(f); e.target.value = ''; }} />
      {error && <div style={{ marginBottom: 16 }}><Callout variant="warning" title="Import failed">{error}</Callout></div>}

      {list.length > 0 && (
        <>
          <div className="section-title"><h2>Your designs</h2></div>
          <ul className="st-designs">
            {list.map(d => {
              const m = metrics(d.scenarios[0]!);
              const tone = d.caseId ? caseTone(d.caseId) : 'tone-primary';
              return (
                <li key={d.id}>
                  <Link to={`/studio/${d.id}`} className={`st-design ${tone}`}>
                    <span className="st-design-head">
                      <span className="st-design-avatar" aria-hidden="true">{d.caseId ? <CaseIcon id={d.caseId} size={20} /> : d.name.slice(0, 1).toUpperCase()}</span>
                      <span className="st-design-title">
                        <h3>{d.name}</h3>
                        <p>{d.scenarios.length} scenarios · updated {new Date(d.updatedAt).toLocaleDateString()}</p>
                      </span>
                    </span>
                    <span className="st-design-stats">
                      <span><b>{m.headcount}</b>people</span>
                      <span><b>{m.teams}</b>teams</span>
                      <span><b>{m.waits}</b>waits</span>
                    </span>
                    <span className="st-design-foot"><span>{m.accountabilityGaps ? `${m.accountabilityGaps} accountability gap${m.accountabilityGaps === 1 ? '' : 's'}` : 'No accountability gaps'}</span><span className="go"><FolderOpen size={13} aria-hidden="true" /> Open</span></span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <div className="section-title"><h2>Start a new design</h2></div>
      <ul className="tiles three doors st-start">
        {TEMPLATES.map(t => {
          const Icon = templateIcon[t.id] ?? FilePlus;
          return (
            <li key={t.id}>
              <button type="button" className="tile door tone-primary" onClick={() => fromTemplate(t.id)}>
                <span className="tile-icon"><Icon size={22} aria-hidden="true" /></span>
                <span className="tile-title">{t.name}</span>
                <span className="tile-text">{t.description}</span>
                <span className="tile-meta">Start <ArrowRight size={13} aria-hidden="true" /></span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="section-title"><h2>Start from a case</h2></div>
      <p className="muted" style={{ marginTop: -6 }}>The case's current organisation becomes “today”; you redesign it as a proposal.</p>
      <ul className="tiles three doors st-start">
        {CASE_LIBRARY.map(c => (
          <li key={c.id}>
            <button type="button" className={`tile door ${caseTone(c.id)}`} onClick={() => { const id = openCaseDesign(c.id); if (id) navigate(`/studio/${id}`); }}>
              <span className="tile-icon"><CaseIcon id={c.id} /></span>
              <span className="tile-title">{c.title}</span>
              <span className="tile-text">{c.hook}</span>
              <span className="tile-meta">Open in Studio <ArrowRight size={13} aria-hidden="true" /></span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Two versions of the same small organisation, today and proposed, with the change between them. */
function StudioArt() {
  return (
    <svg className="st-hero-art" viewBox="0 0 230 160" width="230" height="160" aria-hidden="true">
      <circle className="sa-halo" cx="115" cy="80" r="78" />
      <text x="28" y="22">today</text>
      <text x="150" y="22">proposed</text>
      <path className="sa-line" d="M50 40v18M50 58H26v18M50 58h24v18M174 40v18M174 58h-24v18M174 58h24v18" />
      <rect className="sa-a" x="34" y="30" width="32" height="16" rx="5" />
      <rect className="sa-a" x="12" y="76" width="28" height="16" rx="5" />
      <rect className="sa-a" x="60" y="76" width="28" height="16" rx="5" />
      <rect className="sa-b" x="158" y="30" width="32" height="16" rx="5" />
      <rect className="sa-b" x="136" y="76" width="28" height="16" rx="5" />
      <rect className="sa-b" x="184" y="76" width="28" height="16" rx="5" />
      <path className="sa-arrow" d="M92 120 C 112 136, 124 136, 144 120" />
      <path className="sa-line" d="M138 116l6 4-7 3" />
    </svg>
  );
}

export default function StudioPage() {
  const { docId } = useParams<{ docId?: string }>();
  const [params] = useSearchParams();
  const doc = useStudio(s => (docId ? s.docs[docId] : undefined));
  const navigate = useNavigate();

  // /studio?case=<id> opens (or creates) the design for that case.
  const caseParam = params.get('case');
  React.useEffect(() => {
    if (!docId && caseParam) {
      const id = openCaseDesign(caseParam);
      if (id) navigate(`/studio/${id}`, { replace: true });
    }
  }, [docId, caseParam, navigate]);

  if (!docId) return <StudioHome />;
  if (!doc) {
    return (
      <div className="page st-home">
        <Callout variant="warning" title="Design not found">This design is not in this browser. <Link to="/studio">Back to Studio</Link></Callout>
      </div>
    );
  }
  return <StudioEditor key={doc.id} doc={doc} />;
}
