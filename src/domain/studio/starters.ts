/**
 * Starter graphs — a worked example of each archetype, so a design opens with something to change
 * rather than a blank canvas. Each builder lays nodes out on a grid and wires the usual connectors.
 */

import { newId, type GraphDoc, type Lens, type OrgEdgeKind, type OrgGraph, type OrgNode, type OrgNodeType } from './graph';

export interface Starter {
  id: string;
  label: string;
  detail: string;
  /** The methodology lens a design opens with when started from this archetype. */
  lens: Lens;
  build: () => OrgGraph;
}

type Link = [from: string, to: string, kind: OrgEdgeKind];

interface SpecAt { key: string; type: OrgNodeType; label: string; x: number; y: number; w?: number; h?: number }
/** Like `assemble`, but with hand-placed absolute positions (and optional container sizes) for tuned layouts. */
function assembleAt(specs: SpecAt[], links: Link[]): OrgGraph {
  const ids = new Map<string, string>();
  const nodes: OrgNode[] = specs.map(s => {
    const id = newId('n');
    ids.set(s.key, id);
    return { id, type: s.type, label: s.label, x: s.x, y: s.y, ...(s.w ? { w: s.w } : {}), ...(s.h ? { h: s.h } : {}) };
  });
  const edges = links
    .filter(([f, t]) => ids.has(f) && ids.has(t))
    .map(([f, t, kind]) => ({ id: newId('e'), from: ids.get(f)!, to: ids.get(t)!, kind }));
  return { nodes, edges };
}

export const STARTERS: Starter[] = [
  {
    id: 'blank',
    label: 'Blank canvas',
    detail: 'Start from nothing and drag primitives in',
    lens: 'all',
    build: () => ({ nodes: [], edges: [] }),
  },
  {
    id: 'functional',
    label: 'Functional',
    detail: 'A classic hierarchy by discipline',
    lens: 'generic',
    build: () => assembleAt(
      [
        { key: 'ceo', type: 'role', label: 'CEO', x: 480, y: -128 },
        { key: 'eng', type: 'function', label: 'Engineering', x: 72, y: 144 },
        { key: 'prod', type: 'function', label: 'Product', x: 280, y: 144 },
        { key: 'sales', type: 'function', label: 'Sales', x: 480, y: 144 },
        { key: 'mkt', type: 'function', label: 'Marketing', x: 680, y: 144 },
        { key: 'ops', type: 'function', label: 'Operations', x: 880, y: 144 },
        { key: 'be', type: 'team', label: 'Backend', x: 72, y: 320 },
        { key: 'fe', type: 'team', label: 'Frontend', x: 288, y: 320 },
      ],
      [
        ['eng', 'ceo', 'reports-to'], ['prod', 'ceo', 'reports-to'], ['sales', 'ceo', 'reports-to'],
        ['mkt', 'ceo', 'reports-to'], ['ops', 'ceo', 'reports-to'],
        ['be', 'eng', 'reports-to'], ['fe', 'eng', 'reports-to'],
      ],
    ),
  },
  {
    id: 'matrix',
    label: 'Matrix',
    detail: 'Functions down, projects across — two reporting lines',
    lens: 'patterns',
    // Shared functions in the centre; each project is a container holding its matrix cells (Apollo above,
    // Borealis below). A cell reports to its function (solid) and belongs to its project (shown by containment
    // — the dotted project line is kept in the model but hides while the cell sits inside, reappearing if dragged out).
    build: () => assembleAt(
      [
        { key: 'des', type: 'function', label: 'Design', x: 16, y: 136 },
        { key: 'eng', type: 'function', label: 'Engineering', x: 248, y: 136 },
        { key: 'qa', type: 'function', label: 'QA', x: 480, y: 136 },
        { key: 'pa', type: 'project', label: 'Project Apollo', x: -152, y: -88, w: 844, h: 168 },
        { key: 'a2', type: 'matrix-cell', label: 'Apollo · Design', x: 16, y: -8 },
        { key: 'a1', type: 'matrix-cell', label: 'Apollo · Eng', x: 248, y: -8 },
        { key: 'a3', type: 'matrix-cell', label: 'Apollo · QA', x: 480, y: -8 },
        { key: 'pb', type: 'project', label: 'Project Borealis', x: -152, y: 256, w: 844, h: 168 },
        { key: 'b2', type: 'matrix-cell', label: 'Borealis · Design', x: 16, y: 320 },
        { key: 'b1', type: 'matrix-cell', label: 'Borealis · Eng', x: 248, y: 320 },
      ],
      [
        ['a1', 'eng', 'reports-to'], ['a2', 'des', 'reports-to'], ['a3', 'qa', 'reports-to'],
        ['b1', 'eng', 'reports-to'], ['b2', 'des', 'reports-to'],
        ['a1', 'pa', 'dotted-line'], ['a2', 'pa', 'dotted-line'], ['a3', 'pa', 'dotted-line'],
        ['b1', 'pb', 'dotted-line'], ['b2', 'pb', 'dotted-line'],
      ],
    ),
  },
  {
    id: 'topologies',
    label: 'Team Topologies',
    detail: 'Stream-aligned teams on a platform, with enabling help',
    lens: 'topologies',
    build: () => assembleAt(
      [
        { key: 's1', type: 'stream-aligned', label: 'Checkout', x: 0, y: 0 },
        { key: 's2', type: 'stream-aligned', label: 'Search', x: 320, y: 0 },
        { key: 's3', type: 'stream-aligned', label: 'Accounts', x: 640, y: 0 },
        { key: 'en', type: 'enabling', label: 'Testing guild', x: 168, y: -184 },
        { key: 'cs', type: 'complicated-subsystem', label: 'Pricing engine', x: 0, y: 184 },
        { key: 'pl', type: 'platform', label: 'Platform', x: 240, y: 184 },
      ],
      [
        ['s1', 'pl', 'service'], ['s2', 'pl', 'service'], ['s3', 'pl', 'service'],
        ['en', 's1', 'facilitating'], ['en', 's2', 'facilitating'],
        ['s1', 'cs', 'collaboration'],
      ],
    ),
  },
  {
    id: 'unfix',
    label: 'unFIX base',
    detail: 'A base of value-stream, capability and platform crews',
    lens: 'unfix',
    build: () => assembleAt(
      [
        { key: 'base', type: 'base', label: 'Product Base', x: 96, y: 8, w: 580, h: 312 },
        { key: 'vs1', type: 'value-stream-crew', label: 'Onboarding', x: 176, y: 200 },
        { key: 'vs2', type: 'value-stream-crew', label: 'Payments', x: 424, y: 200 },
        { key: 'cap', type: 'capability-crew', label: 'Data Science', x: 424, y: 88 },
        { key: 'plat', type: 'platform-crew', label: 'Platform', x: 296, y: 416 },
        { key: 'gov', type: 'governance-crew', label: 'Governance', x: 296, y: -120 },
        { key: 'cap1', type: 'captain', label: 'Captain', x: 176, y: 88 },
      ],
      [
        ['vs1', 'base', 'reports-to'], ['vs2', 'base', 'reports-to'], ['cap', 'base', 'reports-to'],
        ['vs1', 'plat', 'service'], ['vs2', 'plat', 'service'],
        ['cap1', 'vs1', 'reports-to'],
        ['gov', 'base', 'dotted-line'],
      ],
    ),
  },
  {
    id: 'flat',
    label: 'Flat / network',
    detail: 'Self-governing circles with chapters and a guild',
    lens: 'patterns',
    // Circles are round 240px; chapters, guilds and the forum are leaf pills, placed in clear rows below so
    // nothing overlaps the circles. Chapter is centred under Growth, the guild under Platform.
    build: () => assembleAt(
      [
        { key: 'c1', type: 'circle', label: 'Growth', x: 0, y: 0 },
        { key: 'c2', type: 'circle', label: 'Product', x: 320, y: 0 },
        { key: 'c3', type: 'circle', label: 'Platform', x: 632, y: 0 },
        { key: 'ch', type: 'chapter', label: 'Engineering chapter', x: 176, y: 320 },
        { key: 'gu', type: 'guild', label: 'Design guild', x: 664, y: 104 },
        { key: 'fo', type: 'forum', label: 'Strategy forum', x: 352, y: -160 },
      ],
      [
        ['c1', 'c2', 'collaboration'], ['c2', 'c3', 'collaboration'],
        ['ch', 'c1', 'collaboration'], ['ch', 'c2', 'collaboration'],
        ['gu', 'c3', 'collaboration'],
        ['c1', 'fo', 'collaboration'], ['c2', 'fo', 'collaboration'], ['c3', 'fo', 'collaboration'],
      ],
    ),
  },
];

export const STARTER_BY_ID = new Map(STARTERS.map(s => [s.id, s]));

/**
 * Hand-authored seed graphs for specific cases, so opening a case in Studio starts from its own organisation
 * rather than the generic functional starter. Keyed by case id.
 */
const CASE_SEED_GRAPHS: Record<string, OrgGraph> = {
  'campus-it': {
    nodes: [
      { id: 'n-9dff76d52m', type: 'role', label: 'CEO', x: 720, y: -232 },
      { id: 'n-f2c368322n', type: 'function', label: 'Engineering', x: -72, y: 152 },
      { id: 'n-b00ea6b12o', type: 'function', label: 'Product', x: 288, y: 152 },
      { id: 'n-aa8486052p', type: 'function', label: 'Sales', x: 648, y: 152 },
      { id: 'n-333427bf2q', type: 'function', label: 'Marketing', x: 1008, y: 152 },
      { id: 'n-3c4ac6ef2r', type: 'function', label: 'Operations', x: 1368, y: 152 },
      { id: 'n-1e0d8bb52s', type: 'team', label: 'Backend', x: -136, y: 472 },
      { id: 'n-8f57da272t', type: 'team', label: 'Frontend', x: 128, y: 472 },
    ],
    edges: [
      { id: 'e-625627992u', from: 'n-f2c368322n', to: 'n-9dff76d52m', kind: 'reports-to' },
      { id: 'e-dbfef89e2v', from: 'n-b00ea6b12o', to: 'n-9dff76d52m', kind: 'reports-to' },
      { id: 'e-f3ad442e2w', from: 'n-aa8486052p', to: 'n-9dff76d52m', kind: 'reports-to' },
      { id: 'e-2a9ea4cb2x', from: 'n-333427bf2q', to: 'n-9dff76d52m', kind: 'reports-to' },
      { id: 'e-43c9705f2y', from: 'n-3c4ac6ef2r', to: 'n-9dff76d52m', kind: 'reports-to' },
      { id: 'e-142f19572z', from: 'n-1e0d8bb52s', to: 'n-f2c368322n', kind: 'reports-to' },
      { id: 'e-f59640a130', from: 'n-8f57da272t', to: 'n-f2c368322n', kind: 'reports-to' },
    ],
  },
};

/** The starting graph for a case: its own seed if one exists, otherwise the generic functional starter. */
export function caseSeedGraph(caseId: string): OrgGraph {
  const seed = CASE_SEED_GRAPHS[caseId];
  return seed ? structuredClone(seed) : STARTER_BY_ID.get('functional')!.build();
}

export function newDoc(name: string, graph: OrgGraph, opts: { caseId?: string; lens?: Lens } = {}): GraphDoc {
  const now = new Date().toISOString();
  return { id: newId('design'), name, createdAt: now, updatedAt: now, caseId: opts.caseId, lens: opts.lens ?? 'all', graph };
}
