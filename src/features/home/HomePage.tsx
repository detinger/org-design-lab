import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, HardDrive, LayoutTemplate, Library, Network, Play } from 'lucide-react';
import { ALL_ARTICLES } from '@/data/encyclopedia/index';
import { ALL_PATHS, getLessonsForPath } from '@/data/learning/paths';
import { CASE_LIBRARY, caseStepIds } from '@/data/cases';
import { caseCompletion, pathCompletion, useProgress } from '@/lib/persistence/progress';

/** Section doors: one tone per section, used the same way across the app. */
const DOORS = [
  { to: '/learn', title: 'Learn', text: 'Four paths from classical theory to AI-era governance, with interactive figures.', icon: BookOpen, tone: 'tone-purple' },
  { to: '/cases', title: 'Cases', text: 'Six fictional IT organisations. Read the situation and make the calls.', icon: Network, tone: 'tone-orange' },
  { to: '/studio', title: 'Studio', text: 'Model an organisation, try a proposal, and compare the two.', icon: LayoutTemplate, tone: 'tone-primary' },
  { to: '/encyclopedia', title: 'Reference', text: `${ALL_ARTICLES.length} concepts with sources, limits and working examples.`, icon: Library, tone: 'tone-teal' },
];

/** Org-chart art for the hero: a small organisation whose middle branch is highlighted as a stream. */
function OrgArt() {
  return (
    <svg className="org-art" viewBox="0 0 220 170" width="220" height="170" aria-hidden="true">
      <circle className="oa-halo" cx="110" cy="85" r="82" />
      <path className="oa-line" d="M110 44v22M110 66H52v22M110 66v22M110 66h58v22M52 112v14M110 112v14M168 112v14" />
      <path className="oa-flow" d="M30 138h160" />
      <rect className="oa-node is-top" x="86" y="22" width="48" height="24" rx="8" />
      {[28, 86, 144].map((x, i) => <rect key={x} className={`oa-node${i === 1 ? ' is-stream' : ''}`} x={x} y="88" width="48" height="24" rx="8" />)}
      {[40, 98, 156].map(x => <circle key={x} className="oa-dot" cx={x + 12} cy="138" r="7" />)}
    </svg>
  );
}

export default function HomePage() {
  const lessons = useProgress(s => s.lessons);
  const caseSteps = useProgress(s => s.caseSteps);
  const lastVisited = useProgress(s => s.lastVisited);

  const firstPath = ALL_PATHS[0]!;
  const firstLessons = getLessonsForPath(firstPath.id);
  const nextLesson = firstLessons.find(l => !lessons[l.id]) ?? firstLessons[0];
  const started = Object.keys(lessons).length > 0 || Object.keys(caseSteps).length > 0;
  const hero = CASE_LIBRARY[0]!;

  return (
    <div className="page home">
      <section className="hero home-hero">
        <div className="home-hero-text">
          <p className="eyebrow">Org Design Lab</p>
          <h1>How IT organisations are designed — and why they get stuck</h1>
          <p className="lede">Learn the ideas from Taylor to Team Topologies, try them in small interactive models, and apply them in cases where you make the calls.</p>
          <div className="btn-row">
            {started && lastVisited ? (
              <Link className="btn primary cta" to={lastVisited.to}><span className="clip">Continue: {lastVisited.title}</span> <ArrowRight size={18} aria-hidden="true" /></Link>
            ) : nextLesson ? (
              <Link className="btn primary cta" to={`/learn/${firstPath.id}/${nextLesson.id}`}><Play size={18} aria-hidden="true" /> Start learning</Link>
            ) : null}
            <Link className="btn cta" to={`/cases/${hero.id}`}><Network size={18} aria-hidden="true" /> {hero.hook}</Link>
          </div>
        </div>
        <OrgArt />
      </section>

      <ul className="tiles four doors">
        {DOORS.map(d => (
          <li key={d.to}>
            <Link to={d.to} className={`tile door ${d.tone}`}>
              <span className="tile-icon"><d.icon size={24} aria-hidden="true" /></span>
              <span className="tile-title">{d.title}</span>
              <span className="tile-text">{d.text}</span>
              <span className="tile-meta">Open <ArrowRight size={13} aria-hidden="true" /></span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="section-title"><h2>Learning paths</h2><Link to="/learn">All paths <ArrowRight size={13} aria-hidden="true" /></Link></div>
      <ul className="home-paths">
        {ALL_PATHS.map((p, i) => {
          const done = pathCompletion(lessons, p.lessonIds);
          return (
            <li key={p.id}>
              <Link to={`/learn/${p.id}`} className="home-path tone-purple">
                <span className="home-path-num" aria-hidden="true">{i + 1}</span>
                <span className="home-path-body">
                  <strong>{p.title}</strong>
                  <span>{p.lessonIds.length} lessons · {p.lessonIds.filter(id => lessons[id]).length} done</span>
                  <span className="progress" role="progressbar" aria-valuenow={Math.round(done * 100)} aria-valuemin={0} aria-valuemax={100} aria-label={`${p.title} progress`}><span style={{ width: `${Math.round(done * 100)}%` }} /></span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="section-title"><h2>Cases — make the calls</h2><Link to="/cases">All {CASE_LIBRARY.length} <ArrowRight size={13} aria-hidden="true" /></Link></div>
      <ul className="tiles three">
        {CASE_LIBRARY.filter(c => c.level === 'core').slice(0, 3).map(c => {
          const done = caseCompletion(caseSteps, c.id, caseStepIds(c));
          return (
            <li key={c.id} style={{ display: 'flex' }}>
              <Link to={`/cases/${c.id}`} className="tile tone-orange" style={{ flex: 1, minHeight: 0 }}>
                <span className="tile-title" style={{ fontSize: 15 }}>{c.hook}</span>
                <span className="tile-text">{c.title} · {c.decisions.length} decisions</span>
                <span className="tile-meta">{done === 1 ? <><CheckCircle2 size={13} aria-hidden="true" /> Completed</> : done > 0 ? `${Math.round(done * 100)}% done` : <>Open <ArrowRight size={13} aria-hidden="true" /></>}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      <p className="home-note"><HardDrive size={15} aria-hidden="true" /> Your progress, designs and answers live in this browser only. Nothing is sent to a server.</p>
    </div>
  );
}
