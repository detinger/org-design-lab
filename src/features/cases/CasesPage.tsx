import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { CASE_LIBRARY, caseStepIds } from '@/data/cases';
import type { CaseStudy } from '@/domain/cases/schema';
import { caseCompletion, useProgress } from '@/lib/persistence/progress';
import { CaseArt, CaseIcon, caseTone } from './tones';
import '@/styles/pages.css';

function CaseDoor({ c, n, completion }: { c: CaseStudy; n: number; completion: number }) {
  const pct = Math.round(completion * 100);
  return (
    <li>
      <Link to={`/cases/${c.id}`} className={`lrn-door ${caseTone(c.id)}`}>
        <span className="lrn-door-art"><CaseArt c={c} /></span>
        <span className="lrn-door-body">
          <span className="lrn-door-top">
            <span className="lrn-door-icon"><CaseIcon id={c.id} /></span>
            <span className="lrn-door-num" aria-hidden="true">{n}</span>
          </span>
          <span className="lrn-door-title cs-door-title">{c.hook}</span>
          <span className="lrn-door-text">{c.title} · {c.scale}</span>
          <span className="lrn-door-inside">
            <span>{c.decisions.length} decisions</span>
            <span>{c.structure.units.length} units</span>
            <span>debrief</span>
          </span>
          <span className="lrn-door-foot cs-door-foot">
            <span className="progress cs-progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${c.title} progress`}>
              <span style={{ width: `${pct}%` }} />
            </span>
            <span className="lrn-door-go">
              {completion === 1 ? <><CheckCircle2 size={14} aria-label="completed" /> Done</> : completion > 0 ? `${pct}%` : <ArrowRight size={16} aria-label="Open" />}
            </span>
          </span>
        </span>
      </Link>
    </li>
  );
}

export default function CasesPage() {
  const caseSteps = useProgress(s => s.caseSteps);
  const core = CASE_LIBRARY.filter(c => c.level === 'core');
  const advanced = CASE_LIBRARY.filter(c => c.level === 'advanced');
  const door = (c: CaseStudy) => <CaseDoor key={c.id} c={c} n={CASE_LIBRARY.indexOf(c) + 1} completion={caseCompletion(caseSteps, c.id, caseStepIds(c))} />;

  return (
    <div className="page lrn-page tone-orange">
      <header className="lrn-hero">
        <h1>Cases</h1>
        <p>Six fictional IT organisations. Read the situation, make the calls, and see the reasoning behind each option.</p>
      </header>
      <ul className="lrn-doors cs-doors">{core.map(door)}</ul>
      {advanced.length > 0 && (
        <>
          <div className="section-title"><h2>Advanced</h2></div>
          <p className="muted" style={{ marginTop: -6 }}>For after the core cases: comparing structural frameworks on one organisation.</p>
          <ul className="lrn-doors cs-doors">{advanced.map(door)}</ul>
        </>
      )}
    </div>
  );
}
