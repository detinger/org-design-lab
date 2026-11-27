import { WIDTH_MAX, WIDTH_MIN, WIDTH_STEP, layoutKey, type Dir, type GraphDef } from './layoutCore';

/**
 * Sizes and connections of the node–edge figures, for a direction and an available width.
 * Kept free of React so the build-time generator and the tests can enumerate every case.
 * Content (names, waits, captions) lives here too, so the diagram and its text equivalent cannot drift apart.
 */

// ─── How a change travels ─────────────────────────────────────────────────────

export type HandoffMode = 'component' | 'stream';

export interface HandoffStop {
  id: string;
  name: string;
  /** What this team does for the change. */
  does: string;
  /** Working days spent on the change itself. */
  workDays: number;
  /** Working days the change waits in this team's queue before work starts. */
  waitDays: number;
  kind: 'request' | 'component' | 'stream' | 'platform' | 'subsystem' | 'live';
}

/** A fictional saved-address change at the e-commerce case company; numbers are illustrative. */
export const HANDOFF: Record<HandoffMode, { stops: HandoffStop[]; links: { id: string; from: string; to: string; kind: 'handoff' | 'flow' | 'service' }[] }> = {
  component: {
    stops: [
      { id: 'req', name: 'Request', does: 'Product asks for a saved-address option', workDays: 0, waitDays: 0, kind: 'request' },
      { id: 'ux', name: 'UX Design', does: 'Designs the checkout step', workDays: 1, waitDays: 2, kind: 'component' },
      { id: 'web', name: 'Web Frontend', does: 'Builds the page', workDays: 1, waitDays: 1, kind: 'component' },
      { id: 'api', name: 'Backend API', does: 'Adds the endpoint', workDays: 1, waitDays: 2, kind: 'component' },
      { id: 'db', name: 'Database', does: 'Changes the schema', workDays: 0.5, waitDays: 2, kind: 'component' },
      { id: 'qa', name: 'QA', does: 'Tests the release candidate', workDays: 0.5, waitDays: 1, kind: 'component' },
      { id: 'rel', name: 'Release', does: 'Ships on the fortnightly train', workDays: 0, waitDays: 4, kind: 'component' },
      { id: 'live', name: 'Live', does: 'Customers can use it', workDays: 0, waitDays: 0, kind: 'live' },
    ],
    links: [
      { id: 'h1', from: 'req', to: 'ux', kind: 'handoff' },
      { id: 'h2', from: 'ux', to: 'web', kind: 'handoff' },
      { id: 'h3', from: 'web', to: 'api', kind: 'handoff' },
      { id: 'h4', from: 'api', to: 'db', kind: 'handoff' },
      { id: 'h5', from: 'db', to: 'qa', kind: 'handoff' },
      { id: 'h6', from: 'qa', to: 'rel', kind: 'handoff' },
      { id: 'h7', from: 'rel', to: 'live', kind: 'flow' },
    ],
  },
  stream: {
    stops: [
      { id: 'req', name: 'Request', does: 'Product asks for a saved-address option', workDays: 0, waitDays: 0, kind: 'request' },
      { id: 'plat', name: 'Delivery Platform', does: 'Self-service pipeline and automated release checks', workDays: 0, waitDays: 0, kind: 'platform' },
      { id: 'sec', name: 'Payment Security', does: 'Tokenisation offered as a service', workDays: 0, waitDays: 0, kind: 'subsystem' },
      { id: 'team', name: 'Checkout team', does: 'Designs, builds, tests and releases the change', workDays: 4, waitDays: 1, kind: 'stream' },
      { id: 'live', name: 'Live', does: 'Customers can use it', workDays: 0, waitDays: 0, kind: 'live' },
    ],
    links: [
      { id: 's1', from: 'req', to: 'team', kind: 'handoff' },
      { id: 's2', from: 'plat', to: 'team', kind: 'service' },
      { id: 's3', from: 'sec', to: 'team', kind: 'service' },
      { id: 's4', from: 'team', to: 'live', kind: 'flow' },
    ],
  },
};

export function handoffTotals(mode: HandoffMode) {
  const { stops, links } = HANDOFF[mode];
  const work = stops.reduce((s, x) => s + x.workDays, 0);
  const wait = stops.reduce((s, x) => s + x.waitDays, 0);
  return { handoffs: links.filter(l => l.kind === 'handoff').length, teams: stops.filter(s => s.kind !== 'request' && s.kind !== 'live').length, work, wait, lead: work + wait };
}

function handoffGraph(mode: HandoffMode, dir: Dir, width: number): GraphDef {
  const wide = dir === 'RIGHT';
  const { stops, links } = HANDOFF[mode];
  const w = wide ? (mode === 'component' ? 128 : 168) : Math.min(280, width - 24);
  const h = wide ? 92 : 62;
  return {
    spacing: { layer: wide ? 30 : 22, node: 18 },
    nodes: stops.map(s => ({ id: s.id, w: s.kind === 'request' || s.kind === 'live' ? Math.min(w, wide ? 104 : w) : w, h: s.kind === 'request' || s.kind === 'live' ? (wide ? 64 : 46) : h })),
    edges: links.map(l => ({ id: l.id, from: l.from, to: l.to, label: l.kind === 'service' && (wide || width >= 420) ? 'as a service' : undefined })),
  };
}

export const HANDOFF_GRAPH: Record<HandoffMode, (dir: Dir, width: number) => GraphDef> = {
  component: (d, w) => handoffGraph('component', d, w),
  stream: (d, w) => handoffGraph('stream', d, w),
};

// ─── Team Topologies: four team types, three interaction modes ───────────────

export interface TtTeam { id: string; name: string; type: 'stream' | 'platform' | 'enabling' | 'subsystem'; purpose: string }
export interface TtLink { id: string; from: string; to: string; mode: 'x-as-a-service' | 'facilitating' | 'collaboration'; label: string }

export const TT: { teams: TtTeam[]; links: TtLink[]; steps: { teams: string[]; links: string[]; caption: string }[] } = {
  teams: [
    { id: 'plat', name: 'Platform', type: 'platform', purpose: 'Internal services other teams use without asking' },
    { id: 'enab', name: 'Enabling', type: 'enabling', purpose: 'Coaches a team in a new skill, then moves on' },
    { id: 'sub', name: 'Complicated subsystem', type: 'subsystem', purpose: 'Deep specialist part, e.g. pricing models' },
    { id: 'sa1', name: 'Checkout (stream-aligned)', type: 'stream', purpose: 'Owns a customer journey end to end' },
    { id: 'sa2', name: 'Account (stream-aligned)', type: 'stream', purpose: 'Owns another journey end to end' },
  ],
  links: [
    { id: 'x1', from: 'plat', to: 'sa1', mode: 'x-as-a-service', label: 'X-as-a-Service' },
    { id: 'x2', from: 'plat', to: 'sa2', mode: 'x-as-a-service', label: 'X-as-a-Service' },
    { id: 'f1', from: 'enab', to: 'sa1', mode: 'facilitating', label: 'Facilitating' },
    { id: 'c1', from: 'sub', to: 'sa2', mode: 'collaboration', label: 'Collaboration (time-boxed)' },
  ],
  steps: [
    { teams: ['sa1', 'sa2'], links: [], caption: 'Start with the stream-aligned teams: each owns a flow of change for a customer journey, end to end.' },
    { teams: ['plat'], links: ['x1', 'x2'], caption: 'A platform team removes work from them by offering services they consume without asking — X-as-a-Service.' },
    { teams: ['enab'], links: ['f1'], caption: 'An enabling team helps one team build a capability for a few weeks (facilitating), then moves on.' },
    { teams: ['sub'], links: ['c1'], caption: 'A complicated-subsystem team keeps a specialist part. While an interface is new, it collaborates closely — for a set period.' },
  ],
};

function ttGraph(dir: Dir, width: number): GraphDef {
  const wide = dir === 'RIGHT';
  const w = wide ? 196 : Math.min(300, width - 24);
  return {
    spacing: { layer: wide ? 92 : 46, node: 20 },
    nodes: TT.teams.map(t => ({ id: t.id, w, h: wide ? 78 : 64 })),
    edges: TT.links.map(l => ({ id: l.id, from: l.from, to: l.to, label: wide || width >= 380 ? l.label : undefined })),
  };
}

// ─── Registry ─────────────────────────────────────────────────────────────────

export const BUILDERS: Record<string, (dir: Dir, width: number) => GraphDef> = {
  'handoff-component': HANDOFF_GRAPH.component,
  'handoff-stream': HANDOFF_GRAPH.stream,
  'tt-interactions': ttGraph,
};

export const TT_GRAPH = ttGraph;

/** Every distinct graph the app can ask for: each builder, both directions, every snapped width. */
export function allVariants(): { key: string; name: string; dir: Dir; def: GraphDef }[] {
  const seen = new Map<string, { key: string; name: string; dir: Dir; def: GraphDef }>();
  for (const [name, build] of Object.entries(BUILDERS)) {
    for (const dir of ['RIGHT', 'DOWN'] as const) {
      for (let w = WIDTH_MIN; w <= WIDTH_MAX; w += WIDTH_STEP) {
        const def = build(dir, w), key = layoutKey(def, dir);
        if (!seen.has(key)) seen.set(key, { key, name, dir, def });
      }
    }
  }
  return [...seen.values()];
}
