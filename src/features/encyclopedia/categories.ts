import {
  BarChart3, Bot, Gauge, HeartHandshake, Landmark, Network, Repeat, Scale, Server, Target, Users, Workflow,
} from 'lucide-react';
import type { ConceptCategory, ConceptKind, EvidenceClass } from '@/domain/encyclopedia/schema';

/** Concept categories: label, tone (playful-layer class) and icon — the one place the Reference look is decided. */
export const CATEGORY: Record<ConceptCategory, { label: string; tone: string; icon: typeof Network }> = {
  classic: { label: 'Classical', tone: 'tone-brown', icon: Landmark },
  human: { label: 'Human relations', tone: 'tone-orange', icon: Users },
  systems: { label: 'Systems', tone: 'tone-teal', icon: Workflow },
  strategy: { label: 'Strategy', tone: 'tone-purple', icon: Target },
  agile: { label: 'Agile & Lean', tone: 'tone-green', icon: Repeat },
  'it-operations': { label: 'IT operations', tone: 'tone-blue', icon: Server },
  'org-design': { label: 'Org design', tone: 'tone-primary', icon: Network },
  culture: { label: 'Culture', tone: 'tone-orange', icon: HeartHandshake },
  governance: { label: 'Governance', tone: 'tone-brown', icon: Scale },
  measurement: { label: 'Measurement', tone: 'tone-teal', icon: Gauge },
  ai: { label: 'AI era', tone: 'tone-purple', icon: Bot },
};

export const CATEGORY_ORDER = Object.keys(CATEGORY) as ConceptCategory[];

export const KIND_LABEL: Record<ConceptKind, string> = {
  framework: 'Framework', principle: 'Principle', model: 'Model', theory: 'Theory',
  metric: 'Metric', method: 'Method', person: 'Person', pattern: 'Pattern',
};

export const EVIDENCE: Record<EvidenceClass, { label: string; badge: 'success' | 'info' | 'accent' | 'primary' | 'default' }> = {
  research: { label: 'Research-backed', badge: 'success' },
  theory: { label: 'Theoretical', badge: 'info' },
  practitioner: { label: 'Practitioner', badge: 'accent' },
  'official-framework': { label: 'Official framework', badge: 'primary' },
  illustrative: { label: 'Illustrative', badge: 'default' },
};

/** Used for a chart-like icon where a category has none. */
export const FallbackIcon = BarChart3;
