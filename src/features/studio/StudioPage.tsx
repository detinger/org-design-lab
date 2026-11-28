import React, { useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, FolderOpen, Plus, Trash2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Callout } from '@/components/ui/Callout';
import { Dialog } from '@/components/ui/Dialog';
import { CASE_BY_ID } from '@/data/cases';
import { NODE_DEF, type GraphDoc } from '@/domain/studio/graph';
import { caseSeedGraph, newDoc, STARTER_BY_ID, STARTERS } from '@/domain/studio/starters';
import { useGraphStudio } from './graphStore';
import { CanvasEditor } from './canvas/CanvasEditor';
import { exportJson, exportPdf, exportSvg, graphToSvg } from './canvas/exports';
import '@/styles/pages.css';
import './studio.css';

/** Creates (or reopens) a design seeded for a case, and returns its id. */
function openCaseDesign(caseId: string): string | null {
  const c = CASE_BY_ID.get(caseId);
  if (!c) return null;
  const { docs, put } = useGraphStudio.getState();
  const existing = Object.values(docs).find(d => d.caseId === caseId);
  if (existing) return existing.id;
  const doc = newDoc(c.title, caseSeedGraph(caseId), { caseId, lens: 'generic' });
  put(doc);
  return doc.id;
}

/** A lenient check that imported JSON is one of our graph designs. */
function isGraphDoc(x: unknown): x is GraphDoc {
  const d = x as GraphDoc;
  return !!d && typeof d.id === 'string' && typeof d.name === 'string' && !!d.graph
    && Array.isArray(d.graph.nodes) && Array.isArray(d.graph.edges)
    && d.graph.nodes.every(n => n && typeof n.id === 'string' && (n.type in NODE_DEF));
}

function StudioHome() {
  const navigate = useNavigate();
  const docs = useGraphStudio(s => s.docs);
  const put = useGraphStudio(s => s.put);
  const remove = useGraphStudio(s => s.remove);
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmAll, setConfirmAll] = useState(false);
  const list = Object.values(docs).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const doClearAll = () => {
    list.forEach(d => remove(d.id));
    setConfirmAll(false);
  };

  const start = (starterId: string) => {
    const s = STARTER_BY_ID.get(starterId)!;
    const doc = newDoc(starterId === 'blank' ? 'Untitled design' : `${s.label} design`, s.build(), { lens: s.lens });
    put(doc);
    navigate(`/studio/${doc.id}`);
  };

  const importFile = async (file: File) => {
    try {
      const data: unknown = JSON.parse(await file.text());
      if (!isGraphDoc(data)) { setError('That file is not a Studio design.'); return; }
      const now = new Date().toISOString();
      const doc: GraphDoc = { ...data, id: `${data.id}-import-${Date.now().toString(36)}`, updatedAt: now };
      put(doc);
      navigate(`/studio/${doc.id}`);
    } catch {
      setError('The file could not be read as JSON.');
    }
  };

  return (
    <div className="page lrn-page tone-primary st-home">
      <section className="hero st-hero">
        <div>
          <h1>Studio</h1>
          <p className="lede">
            A free canvas for org design. Drag in the building blocks — functional units, Team Topologies,
            unFIX crews, matrix cells, circles and squads — and connect them with reporting lines,
            dependencies and interactions.
          </p>
          <div className="btn-row">
            <button type="button" className="btn primary cta" onClick={() => start('blank')}><Plus size={18} aria-hidden="true" /> New design</button>
            <button type="button" className="btn cta" onClick={() => fileRef.current?.click()}><Upload size={18} aria-hidden="true" /> Import JSON</button>
          </div>
        </div>
      </section>
      <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={e => { const f = e.target.files?.[0]; if (f) void importFile(f); e.target.value = ''; }} />
      {error && <div style={{ marginBottom: 16 }}><Callout variant="warning" title="Import failed">{error}</Callout></div>}

      {list.length > 0 && (
        <>
          <div className="section-title st-designs-head">
            <h2>Your designs</h2>
            <Button size="sm" variant="ghost" onClick={() => setConfirmAll(true)} title="Delete every saved design"><Trash2 size={14} aria-hidden="true" /> Clear all</Button>
          </div>
          <ul className="st-designs">
            {list.map(d => (
              <li key={d.id} className="st-design-item tone-primary">
                <Link to={`/studio/${d.id}`} className="st-design">
                  <span className="st-design-title">
                    <h3>{d.name}</h3>
                    <p>{d.graph.nodes.length} nodes · {d.graph.edges.length} links · updated {new Date(d.updatedAt).toLocaleDateString()}</p>
                  </span>
                  {d.graph.nodes.length > 0
                    ? <span className="st-design-preview" aria-hidden="true" dangerouslySetInnerHTML={{ __html: graphToSvg(d) }} />
                    : <span className="st-design-preview is-empty" aria-hidden="true">Empty design</span>}
                </Link>
                <div className="st-design-foot">
                  <div className="st-design-tools" role="group" aria-label={`Actions for ${d.name}`}>
                    <button type="button" className="st-design-tool" title="Download as SVG" onClick={() => exportSvg(d)}>SVG</button>
                    <button type="button" className="st-design-tool" title="Download as PDF" onClick={() => { exportPdf(d).catch(() => {}); }}>PDF</button>
                    <button type="button" className="st-design-tool" title="Download as JSON" onClick={() => exportJson(d)}>JSON</button>
                    <button type="button" className="st-design-tool is-del" aria-label={`Delete ${d.name}`} title="Delete design" onClick={() => remove(d.id)}>
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </div>
                  <Link to={`/studio/${d.id}`} className="go"><FolderOpen size={13} aria-hidden="true" /> Open</Link>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="section-title"><h2>Start from an archetype</h2></div>
      <p className="muted" style={{ marginTop: -6 }}>Each opens a worked example you can change — or start from a blank canvas.</p>
      <ul className="tiles three doors st-start">
        {STARTERS.map(s => (
          <li key={s.id}>
            <button type="button" className="tile door tone-primary" onClick={() => start(s.id)}>
              <span className="tile-title">{s.label}</span>
              <span className="tile-text">{s.detail}</span>
              <span className="tile-meta">Start <ArrowRight size={13} aria-hidden="true" /></span>
            </button>
          </li>
        ))}
      </ul>

      <Dialog
        open={confirmAll}
        title={`Delete all ${list.length} designs?`}
        onClose={() => setConfirmAll(false)}
        footer={<><Button variant="ghost" onClick={() => setConfirmAll(false)}>Cancel</Button><Button variant="danger" onClick={doClearAll}>Delete all</Button></>}
      >
        <p style={{ margin: 0, fontSize: 14, color: 'var(--text-muted)' }}>
          This removes every design from this browser and cannot be undone. Download the JSON first if you want to keep a copy.
        </p>
      </Dialog>
    </div>
  );
}

export default function StudioPage() {
  const { docId } = useParams<{ docId?: string }>();
  const [params] = useSearchParams();
  const doc = useGraphStudio(s => (docId ? s.docs[docId] : undefined));
  const navigate = useNavigate();

  // /studio?case=<id> opens (or creates) the design seeded for that case.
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
  return <CanvasEditor key={doc.id} doc={doc} />;
}
