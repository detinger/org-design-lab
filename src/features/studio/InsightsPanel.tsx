import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import type { Finding } from '@/domain/studio/insights';
import { ARTICLE_BY_ID } from '@/data/encyclopedia';

const LEVEL_LABEL: Record<Finding['level'], string> = { problem: 'Problem', warning: 'Look at this', note: 'Note' };

/** Findings for the current scenario. Choosing one highlights its units on the chart; it never blocks a design. */
export function InsightsPanel({ findings, active, onActivate }: { findings: Finding[]; active: string | null; onActivate: (f: Finding | null) => void }) {
  if (findings.length === 0) {
    return (
      <div className="st-panel-body">
        <p className="st-ok"><CheckCircle2 size={16} aria-hidden="true" /> No structural findings in this scenario.</p>
        <p className="st-hint">That does not make it a good design — only that none of the checks (accountability gaps and overlaps, chains of waits, queues, spans, layers, open-ended collaboration) fired.</p>
      </div>
    );
  }
  return (
    <div className="st-panel-body">
      <p className="st-hint">Findings describe likely consequences; they never block a design. Choose one to highlight it on the chart.</p>
      <ul className="st-findings">
        {findings.map(f => {
          const article = ARTICLE_BY_ID.get(f.conceptId);
          const on = active === f.id;
          return (
            <li key={f.id} className={`st-finding level-${f.level}${on ? ' is-on' : ''}`}>
              <button type="button" className="st-finding-btn" aria-pressed={on} onClick={() => onActivate(on ? null : f)}>
                <span className="st-finding-level">{LEVEL_LABEL[f.level]}</span>
                <strong>{f.title}</strong>
                <span>{f.detail}</span>
              </button>
              <p className="st-why"><b>Why it matters:</b> {f.why}{article && <> <Link to={`/encyclopedia/${article.id}`}>{article.title}</Link></>}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
