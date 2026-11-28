import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Bot, ChevronLeft, ChevronRight, Gauge, HeartHandshake, Landmark,
  Network, Repeat, Scale, Server, Sparkles, Target, Users, Workflow,
} from 'lucide-react';
import type { ConceptCategory, TimelineEvent } from '@/domain/encyclopedia/schema';
import { CATEGORY } from './categories';
import { TIMELINE_EVENTS } from '@/data/encyclopedia/index';

// ─── Timeline ─────────────────────────────────────────────────────────────────

const DECADE_LABELS = [...new Set(TIMELINE_EVENTS.map(e => e.decade))];

/** A small, playful icon per category — mirrors the Reference look. */
const TIMELINE_ICON: Record<ConceptCategory, typeof Network> = {
  classic: Landmark,
  human: Users,
  systems: Workflow,
  strategy: Target,
  agile: Repeat,
  'it-operations': Server,
  'org-design': Network,
  culture: HeartHandshake,
  governance: Scale,
  measurement: Gauge,
  ai: Bot,
};

function TimelineNode({ event, index }: { event: TimelineEvent; index: number }) {
  const tone = CATEGORY[event.category].tone;
  const Icon = TIMELINE_ICON[event.category];
  const above = index % 2 === 0;
  const major = event.significance === 'major';
  const label = CATEGORY[event.category].label;

  const card = (
    <div className="ref-tl-card">
      <span className="ref-tl-cat">
        <Icon size={13} aria-hidden="true" /> {label}
      </span>
      <strong className="ref-tl-title">{event.title}</strong>
      <span className="ref-tl-desc">{event.description}</span>
      {event.conceptId && <span className="ref-tl-go">Read concept <ArrowRight size={12} aria-hidden="true" /></span>}
    </div>
  );

  const nodeInner = (
    <>
      <span className="ref-tl-dot" aria-hidden="true"><Icon size={14} /></span>
      <span className="ref-tl-year">{event.year}</span>
      {card}
    </>
  );

  const aria = `${event.year}: ${event.title}. ${label}${major ? ', major milestone' : ''}.`;

  return (
    <li
      className={`ref-tl-node ${tone}${above ? ' is-above' : ' is-below'}${major ? ' is-major' : ''}`}
      style={{ ['--i' as string]: index }}
    >
      {event.conceptId ? (
        <Link to={`/encyclopedia/${event.conceptId}`} className="ref-tl-link" aria-label={aria}>
          {nodeInner}
        </Link>
      ) : (
        <div className="ref-tl-link" tabIndex={0} role="group" aria-label={aria}>
          {nodeInner}
        </div>
      )}
    </li>
  );
}

export function TimelineTab() {
  const [selectedDecade, setSelectedDecade] = useState<string | null>(null);
  const events = useMemo(
    () => (selectedDecade ? TIMELINE_EVENTS.filter(e => e.decade === selectedDecade) : TIMELINE_EVENTS),
    [selectedDecade],
  );

  const scrollRef = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const updateArrows = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setAtStart(el.scrollLeft <= 1);
    setAtEnd(el.scrollLeft >= max - 1);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    updateArrows();
    el.addEventListener('scroll', updateArrows, { passive: true });
    window.addEventListener('resize', updateArrows);
    return () => {
      el.removeEventListener('scroll', updateArrows);
      window.removeEventListener('resize', updateArrows);
    };
    // Re-measure whenever the visible set of events changes (decade filter).
  }, [updateArrows, events]);

  const scrollByViewport = useCallback((dir: 1 | -1) => {
    const el = scrollRef.current;
    if (!el) return;
    const amount = Math.max(el.clientWidth * 0.85, 260);
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * amount, behavior: reduce ? 'auto' : 'smooth' });
  }, []);

  return (
    <div className="ref-tl">
      <p className="muted">
        <Sparkles size={15} aria-hidden="true" style={{ verticalAlign: '-2px', marginRight: 4 }} />
        {TIMELINE_EVENTS.length} key moments — from Taylor's scientific management (1911) to platform engineering (2020). Scroll sideways to travel through time.
      </p>
      <div className="ref-chips" role="group" aria-label="Filter by decade">
        <button type="button" className="lrn-chip tone-teal" aria-pressed={!selectedDecade} onClick={() => setSelectedDecade(null)}>All</button>
        {DECADE_LABELS.map(d => (
          <button key={d} type="button" className="lrn-chip tone-teal" aria-pressed={selectedDecade === d} onClick={() => setSelectedDecade(d === selectedDecade ? null : d)}>{d}</button>
        ))}
      </div>

      <div className="ref-tl-viewport">
        <button
          type="button"
          className="ref-tl-arrow is-left"
          aria-label="Scroll timeline left"
          onClick={() => scrollByViewport(-1)}
          disabled={atStart}
        >
          <ChevronLeft size={20} aria-hidden="true" />
        </button>
        <div className="ref-tl-scroll" role="region" aria-label="Historical timeline" tabIndex={0} ref={scrollRef}>
          <div className="ref-tl-track">
            <ol className="ref-tl-rail">
              {events.map((event, i) => (
                <TimelineNode key={event.id} event={event} index={i} />
              ))}
            </ol>
          </div>
        </div>
        <button
          type="button"
          className="ref-tl-arrow is-right"
          aria-label="Scroll timeline right"
          onClick={() => scrollByViewport(1)}
          disabled={atEnd}
        >
          <ChevronRight size={20} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
