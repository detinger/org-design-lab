import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Boxes, Network, Users, Workflow, type LucideIcon } from 'lucide-react';
import { Callout } from '@/components/ui/Callout';
import { VISUALIZATION_BY_ID } from '@/data/visualizations';
import { getArticle } from '@/data/encyclopedia/index';
import { FigureCard } from '@/ui/figure/FigureCard';
import { FIGURE_IDS } from './ids';
import '@/styles/learn-pages.css';

/** One tone per kind of figure: culture purple, structure blue, flow brown, team topologies teal. */
const LOOK: Record<string, { tone: string; icon: LucideIcon; kind: string }> = {
  'schein-iceberg': { tone: 'tone-purple', icon: Users, kind: 'Culture' },
  'cvf-quadrant': { tone: 'tone-purple', icon: Users, kind: 'Culture' },
  'westrum-comparison': { tone: 'tone-purple', icon: Users, kind: 'Culture' },
  'span-of-control': { tone: 'tone-blue', icon: Network, kind: 'Structure' },
  'org-structure-gallery': { tone: 'tone-blue', icon: Network, kind: 'Structure' },
  'bottleneck-explorer': { tone: 'tone-brown', icon: Workflow, kind: 'Flow' },
  'handoff-path': { tone: 'tone-brown', icon: Workflow, kind: 'Flow' },
  'tt-interactions': { tone: 'tone-teal', icon: Boxes, kind: 'Team Topologies' },
};

export default function VizPage() {
  const { vizId } = useParams<{ vizId: string }>();
  const spec = vizId ? VISUALIZATION_BY_ID.get(vizId) : undefined;

  if (!spec || spec.kind !== 'figure' || !(FIGURE_IDS as readonly string[]).includes(spec.id)) {
    return (
      <div className="page lrn-page figure-page">
        <Link to="/encyclopedia" className="lrn-back"><ArrowLeft size={14} aria-hidden="true" /> Reference</Link>
        <Callout variant="warning" title="Visualization not found">
          No interactive visualization with id <code>{vizId}</code>.
        </Callout>
      </div>
    );
  }

  const article = getArticle(spec.provenance.sourceConceptIds[0] ?? '');
  const look = LOOK[spec.id] ?? { tone: 'tone-primary', icon: Network, kind: 'Figure' };
  const Icon = look.icon;

  return (
    <div className={`page lrn-page figure-page ${look.tone}`}>
      <header className={`lrn-head ${look.tone}`}>
        {article
          ? <Link to={`/encyclopedia/${article.id}`} className="lrn-back"><ArrowLeft size={14} aria-hidden="true" /> {article.title}</Link>
          : <Link to="/encyclopedia" className="lrn-back"><ArrowLeft size={14} aria-hidden="true" /> Reference</Link>}
        <div className="lrn-head-main">
          <span className="lrn-head-icon" aria-hidden="true"><Icon size={28} /></span>
          <div className="lrn-head-text">
            <p className="lrn-eyebrow">Interactive figure · {look.kind}</p>
            <h1>{spec.title}</h1>
            <p>{spec.caption}</p>
          </div>
        </div>
      </header>
      <FigureCard id={spec.id} headingAs="none" />
    </div>
  );
}
