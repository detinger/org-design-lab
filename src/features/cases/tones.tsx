import React from 'react';
import { Bot, GraduationCap, Layers, Network, Rocket, Shapes, ShoppingCart } from 'lucide-react';
import type { CaseStudy } from '@/domain/cases/schema';

/** One tone and one icon per case, used on the case list, the case page and the Studio home. */
export const CASE_TONE: Record<string, string> = {
  'ecommerce-platform': 'tone-orange',
  'campus-it': 'tone-blue',
  'platform-team-overload': 'tone-teal',
  'saas-startup-scaling': 'tone-purple',
  'ai-augmented-division': 'tone-brown',
  'nimbus-frameworks': 'tone-green',
};

export const CASE_ICON: Record<string, typeof Network> = {
  'ecommerce-platform': ShoppingCart,
  'campus-it': GraduationCap,
  'platform-team-overload': Layers,
  'saas-startup-scaling': Rocket,
  'ai-augmented-division': Bot,
  'nimbus-frameworks': Shapes,
};

export const caseTone = (id: string) => CASE_TONE[id] ?? 'tone-orange';
export const caseIcon = (id: string) => CASE_ICON[id] ?? Network;

/**
 * A small picture of the case's current organisation: up to six units as cards, with the waits between them
 * drawn as dashed lines in the case tone. Drawn from the case data, so every case looks like itself.
 */
export function CaseArt({ c }: { c: CaseStudy }) {
  const units = c.structure.units.filter(u => u.kind !== 'service').slice(0, 6);
  const cols = 3, w = 58, h = 22, gx = 16, gy = 22, x0 = 14, y0 = 12;
  const pos = new Map(units.map((u, i) => [u.name, { x: x0 + (i % cols) * (w + gx), y: y0 + Math.floor(i / cols) * (h + gy) }]));
  const waits = units.flatMap(u => (u.waitsFor ?? []).filter(t => pos.has(t)).map(t => ({ from: pos.get(u.name)!, to: pos.get(t)! })));
  return (
    <svg className="cs-art" viewBox="0 0 240 92" aria-hidden="true">
      {waits.map((e, i) => (
        <line key={i} className="cs-art-wait" x1={e.from.x + w / 2} y1={e.from.y + h / 2} x2={e.to.x + w / 2} y2={e.to.y + h / 2} />
      ))}
      {units.map(u => {
        const p = pos.get(u.name)!;
        const waited = units.some(x => x.waitsFor?.includes(u.name));
        return <rect key={u.name} className={`cs-art-unit${waited ? ' is-queue' : ''}${u.kind === 'person' || u.kind === 'ai' ? ' is-role' : ''}`} x={p.x} y={p.y} width={w} height={h} rx={u.kind === 'person' || u.kind === 'ai' ? 11 : 6} />;
      })}
    </svg>
  );
}

export function CaseIcon({ id, size = 22 }: { id: string; size?: number }) {
  const Icon = caseIcon(id);
  return <Icon size={size} aria-hidden="true" />;
}
