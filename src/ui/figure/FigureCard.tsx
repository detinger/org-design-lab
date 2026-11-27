import React, { lazy, Suspense, type ReactNode } from 'react';
import { VISUALIZATION_BY_ID } from '@/data/visualizations';
import './figure.css';

/** The figure views (interactives and diagrams) load on demand, so a card costs nothing until it is shown. */
const FigureView = lazy(() => import('@/features/visualizations/FigureView'));

/**
 * One of the app's figures (ids in src/data/visualizations.ts), with its title, caption and a text equivalent.
 * `eyebrow` adds a small label above the title (lessons use "Try it"); `caption` overrides the registry caption;
 * `stage` replaces the view, for example the same figure with props.
 */
export function FigureCard({ id, caption, eyebrow, stage, headingAs = 'strong' }: {
  id: string;
  caption?: string;
  eyebrow?: string;
  stage?: ReactNode;
  /** Stand-alone pages render the title as their h1 elsewhere; inside content the title is a strong. */
  headingAs?: 'strong' | 'none';
}) {
  const spec = VISUALIZATION_BY_ID.get(id);
  if (!spec) return <p role="alert">Figure “{id}” not found.</p>;
  return (
    <figure className={`figure-card${eyebrow ? ' is-try' : ''}`} data-figure={id}>
      {headingAs !== 'none' || eyebrow || caption ? (
        <figcaption className="dgm-heading">
          {eyebrow && <span className="dgm-eyebrow">{eyebrow}</span>}
          {headingAs !== 'none' && <strong>{spec.title}</strong>}
          <span>{caption ?? spec.caption}</span>
        </figcaption>
      ) : null}
      <div className="dgm-stage">
        <Suspense fallback={<div className="dgm-loading" style={{ minHeight: 220 }} aria-hidden="true" />}>
          {stage ?? <FigureView id={id} />}
        </Suspense>
      </div>
      {spec.asText.length > 0 && (
        <details className="dgm-as-text">
          <summary>As text</summary>
          <ul>{spec.asText.map(line => <li key={line}>{line}</li>)}</ul>
        </details>
      )}
    </figure>
  );
}

export default FigureCard;

/** Small helper for figure legends. */
export function Swatch({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return <span className={`dgm-sw ${className ?? ''}`} style={style} aria-hidden="true" />;
}
