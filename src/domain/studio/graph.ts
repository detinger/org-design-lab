/**
 * Studio canvas model — a free node+edge graph (not a tree), so it can hold any organisation design:
 * functional hierarchies, matrices, flat networks, Team Topologies and unFIX. Each node is a primitive
 * dragged from the palette; each edge is a connector (a reporting line, a dependency, an interaction).
 *
 * The taxonomy below is the single source of truth: the palette, the node rendering and the inspector all
 * read from NODE_DEF / EDGE_DEF, so adding a primitive is one entry here.
 */

import {
  Building2, Boxes, Package, Users, User, UserCog, Factory, Workflow, Server, LifeBuoy, Puzzle,
  Anchor, Waypoints, Shield, Sparkles, MessageSquare, Compass, Grid3x3, FolderKanban,
  Rocket, Circle, Hexagon, GitBranch, type LucideIcon,
} from 'lucide-react';

// ── Node taxonomy ──────────────────────────────────────────────────────────

export type NodeFamily = 'generic' | 'topologies' | 'unfix' | 'patterns';

export type OrgNodeType =
  // generic units
  | 'enterprise' | 'division' | 'product' | 'function' | 'team' | 'role' | 'person'
  // Team Topologies
  | 'stream-aligned' | 'platform' | 'enabling' | 'complicated-subsystem'
  // unFIX
  | 'base' | 'turf' | 'value-stream-crew' | 'capability-crew' | 'platform-crew'
  | 'governance-crew' | 'facilitation-crew' | 'forum' | 'captain' | 'steward'
  // matrix / project / flat patterns
  | 'program' | 'project' | 'matrix-cell' | 'circle' | 'pod' | 'guild' | 'chapter';

/** How a node is drawn: its outline shape. Tone (colour) is separate. */
export type NodeShape = 'box' | 'round' | 'pill' | 'circle' | 'hex' | 'dashed' | 'folder' | 'frame';

export interface NodeDef {
  label: string;
  /** One line: what the primitive is for. Shown in the palette tooltip and the inspector. */
  hint: string;
  family: NodeFamily;
  icon: LucideIcon;
  shape: NodeShape;
  /** CSS custom-property names (without var()) for the line and soft-fill colours. */
  tone: { line: string; soft: string };
}

const tone = (line: string, soft: string) => ({ line: `var(${line})`, soft: `var(${soft})` });

export const NODE_DEF: Record<OrgNodeType, NodeDef> = {
  // generic
  enterprise: { label: 'Enterprise', hint: 'The whole organisation', family: 'generic', icon: Building2, shape: 'box', tone: tone('--primary-strong', '--primary-soft') },
  division: { label: 'Division', hint: 'A business unit or P&L', family: 'generic', icon: Boxes, shape: 'box', tone: tone('--primary', '--primary-soft') },
  product: { label: 'Product', hint: 'A product line with its own cross-functional team', family: 'generic', icon: Package, shape: 'box', tone: tone('--org-experience', '--org-experience-soft') },
  function: { label: 'Function', hint: 'A department or discipline (Eng, Sales…)', family: 'generic', icon: Factory, shape: 'box', tone: tone('--info', '--info-soft') },
  team: { label: 'Team', hint: 'A standing group that works together', family: 'generic', icon: Users, shape: 'round', tone: tone('--accent', '--accent-soft') },
  role: { label: 'Role', hint: 'A position someone holds', family: 'generic', icon: UserCog, shape: 'pill', tone: tone('--warning', '--warning-soft') },
  person: { label: 'Person', hint: 'A named individual', family: 'generic', icon: User, shape: 'circle', tone: tone('--success', '--success-soft') },
  // Team Topologies
  'stream-aligned': { label: 'Stream-aligned', hint: 'Owns a flow of value to users', family: 'topologies', icon: Workflow, shape: 'round', tone: tone('--org-stream-aligned', '--org-stream-aligned-soft') },
  platform: { label: 'Platform', hint: 'Offers self-service to other teams', family: 'topologies', icon: Server, shape: 'box', tone: tone('--org-platform', '--org-platform-soft') },
  enabling: { label: 'Enabling', hint: 'Helps other teams get better', family: 'topologies', icon: LifeBuoy, shape: 'dashed', tone: tone('--org-enabling', '--org-enabling-soft') },
  'complicated-subsystem': { label: 'Complicated subsystem', hint: 'Deep expertise in one hard part', family: 'topologies', icon: Puzzle, shape: 'hex', tone: tone('--org-complicated-subsystem', '--org-complicated-subsystem-soft') },
  // unFIX
  base: { label: 'Base', hint: 'unFIX: a home for several crews', family: 'unfix', icon: Anchor, shape: 'frame', tone: tone('--primary', '--primary-soft') },
  turf: { label: 'Turf', hint: 'unFIX: an area of the business', family: 'unfix', icon: Grid3x3, shape: 'folder', tone: tone('--info', '--info-soft') },
  'value-stream-crew': { label: 'Value Stream Crew', hint: 'unFIX: delivers value to customers', family: 'unfix', icon: Workflow, shape: 'round', tone: tone('--org-stream-aligned', '--org-stream-aligned-soft') },
  'capability-crew': { label: 'Capability Crew', hint: 'unFIX: a shared capability', family: 'unfix', icon: Waypoints, shape: 'round', tone: tone('--org-complicated-subsystem', '--org-complicated-subsystem-soft') },
  'platform-crew': { label: 'Platform Crew', hint: 'unFIX: internal platform & tools', family: 'unfix', icon: Server, shape: 'box', tone: tone('--org-platform', '--org-platform-soft') },
  'governance-crew': { label: 'Governance Crew', hint: 'unFIX: risk, compliance, standards', family: 'unfix', icon: Shield, shape: 'box', tone: tone('--org-governance', '--org-governance-soft') },
  'facilitation-crew': { label: 'Facilitation Crew', hint: 'unFIX: coaching & ways of working', family: 'unfix', icon: LifeBuoy, shape: 'dashed', tone: tone('--org-enabling', '--org-enabling-soft') },
  forum: { label: 'Forum', hint: 'unFIX: a recurring cross-crew meeting', family: 'unfix', icon: MessageSquare, shape: 'pill', tone: tone('--org-experience', '--org-experience-soft') },
  captain: { label: 'Captain', hint: 'unFIX: leads a crew', family: 'unfix', icon: Compass, shape: 'pill', tone: tone('--warning', '--warning-soft') },
  steward: { label: 'Steward', hint: 'unFIX: looks after a turf or base', family: 'unfix', icon: Shield, shape: 'pill', tone: tone('--org-partnership', '--org-partnership-soft') },
  // matrix / project / flat
  program: { label: 'Program', hint: 'A portfolio of related projects', family: 'patterns', icon: FolderKanban, shape: 'box', tone: tone('--org-proposed', '--org-proposed-soft') },
  project: { label: 'Project', hint: 'Temporary, delivers an outcome', family: 'patterns', icon: Rocket, shape: 'dashed', tone: tone('--accent', '--accent-soft') },
  'matrix-cell': { label: 'Matrix cell', hint: 'Sits under two lines (function × project)', family: 'patterns', icon: Grid3x3, shape: 'box', tone: tone('--org-experience', '--org-experience-soft') },
  circle: { label: 'Circle', hint: 'Flat/holacratic self-governing group', family: 'patterns', icon: Circle, shape: 'circle', tone: tone('--org-partnership', '--org-partnership-soft') },
  pod: { label: 'Pod', hint: 'A small cross-functional unit', family: 'patterns', icon: Hexagon, shape: 'hex', tone: tone('--org-stream-aligned', '--org-stream-aligned-soft') },
  guild: { label: 'Guild', hint: 'A voluntary community of interest', family: 'patterns', icon: Sparkles, shape: 'pill', tone: tone('--org-enabling', '--org-enabling-soft') },
  chapter: { label: 'Chapter', hint: 'A discipline across squads', family: 'patterns', icon: GitBranch, shape: 'pill', tone: tone('--info', '--info-soft') },
};

export const NODE_TYPES = Object.keys(NODE_DEF) as OrgNodeType[];

export const FAMILIES: { id: NodeFamily; label: string; blurb: string }[] = [
  { id: 'generic', label: 'Units', blurb: 'Universal boxes for functional and divisional charts' },
  { id: 'topologies', label: 'Team Topologies', blurb: 'Four team types that keep flow fast' },
  { id: 'unfix', label: 'unFIX', blurb: 'Bases, crews, turfs and roles' },
  { id: 'patterns', label: 'Matrix · Project · Flat', blurb: 'Programs, projects, circles and squads' },
];

export const NODE_TYPES_BY_FAMILY: Record<NodeFamily, OrgNodeType[]> = FAMILIES.reduce((acc, f) => {
  acc[f.id] = NODE_TYPES.filter(t => NODE_DEF[t].family === f.id);
  return acc;
}, {} as Record<NodeFamily, OrgNodeType[]>);

/**
 * The modeller's "lens": which methodology's primitives the palette shows. 'all' shows every family (for
 * hybrid or exploratory models); a single family narrows the palette to one framework's vocabulary so the
 * model (and the learning) stays coherent. The lens filters the palette only — any connector/primitive still
 * works if present. Defaults are set from the archetype a design starts from.
 */
export type Lens = NodeFamily | 'all';
export const LENS_OPTIONS: { id: Lens; label: string }[] = [
  { id: 'all', label: 'All primitives' },
  ...FAMILIES.map(f => ({ id: f.id, label: f.label })),
];

/** Longer guidance per primitive for the description card: what it is, when to reach for it, what it links to. */
export interface NodeGuide { about: string; use: string; connects: string }
export const NODE_GUIDE: Record<OrgNodeType, NodeGuide> = {
  enterprise: { about: 'The whole organisation — the single box at the very top of the chart.', use: 'Use as the one root of a functional or divisional structure.', connects: 'Divisions, functions or a top leadership role report up into it.' },
  division: { about: 'A semi-autonomous business unit with its own results, usually split by product, market or region.', use: 'Use when the org is carved into self-contained units that each own a P&L.', connects: 'Reports to the enterprise; contains its own functions, teams and roles.' },
  product: { about: 'A product line or product unit — a self-contained group organised around one product, owning its outcome end-to-end.', use: 'Use for product-based (product-led) organisations where each product has its own cross-functional team and P&L.', connects: 'Reports to the enterprise or a division; contains its own teams and roles; often consumes a shared platform.' },
  function: { about: 'A department grouped by discipline — Engineering, Sales, Finance, HR.', use: 'The backbone of a functional org: group people by the skill they share.', connects: 'Reports to a division or the enterprise; contains teams and roles. In a matrix it also holds a dotted line to projects.' },
  team: { about: 'A standing group that works together on an ongoing remit.', use: 'Use for any durable working group that is not a formal department.', connects: 'Reports to a function or division; holds roles and people; depends on other teams.' },
  role: { about: 'A position a person holds — CTO, Product Manager, Tech Lead.', use: 'Use to show an individual seat, its reporting line and what it owns.', connects: 'Reports to a role or team above it; can own accountabilities.' },
  person: { about: 'A named individual filling a role.', use: 'Use when you need to show who, not just what.', connects: 'Sits inside a role or team.' },
  'stream-aligned': { about: 'A team aligned to one flow of value, owning it end-to-end for its users.', use: 'Your default team type — most teams should be stream-aligned.', connects: 'Consumes platforms as a service, collaborates briefly with complicated-subsystem teams, and is helped by enabling teams.' },
  platform: { about: 'Provides internal self-service tools and services that lower other teams’ cognitive load.', use: 'Use when several stream teams need the same underlying capability.', connects: 'Stream-aligned teams consume it X-as-a-Service. It can group the teams that sit on it.' },
  enabling: { about: 'Helps other teams pick up a skill or practice, then steps away.', use: 'Use for a time-boxed coaching mission, not permanent support.', connects: 'Facilitates stream-aligned (and other) teams.' },
  'complicated-subsystem': { about: 'Owns a part that needs deep specialist expertise — ML, codecs, a pricing engine.', use: 'Use sparingly, only where the specialism truly warrants a dedicated team.', connects: 'Collaborates with, or provides a service to, stream-aligned teams.' },
  base: { about: 'An unFIX container that groups several crews serving a shared value area.', use: 'Use to organise crews; resize it so the crews sit inside it.', connects: 'Contains crews; a steward looks after it; a governance crew oversees it.' },
  turf: { about: 'The broadest unFIX grouping — an area of the business that holds several bases.', use: 'Use for the largest organising boundary; resize it around its bases.', connects: 'Contains bases; a steward looks after it.' },
  'value-stream-crew': { about: 'An unFIX crew that delivers value directly to customers — the equivalent of a stream-aligned team.', use: 'Use for the crews that own customer outcomes.', connects: 'Consumes platform crews as a service; sits inside a base.' },
  'capability-crew': { about: 'An unFIX crew offering a specialised shared capability — data, security, design.', use: 'Use for expertise that many crews draw on.', connects: 'Collaborates with value-stream crews; sits inside a base.' },
  'platform-crew': { about: 'Builds and runs the internal platform the other crews rely on.', use: 'Use when crews share tooling or infrastructure.', connects: 'Value-stream crews consume it as a service.' },
  'governance-crew': { about: 'Owns risk, compliance and standards across the base — oversight, not delivery.', use: 'Use to show governance that must not own the work it checks.', connects: 'Holds a dotted oversight line to crews and the base.' },
  'facilitation-crew': { about: 'Coaches crews on their ways of working — the unFIX enabling team.', use: 'Use for continuous-improvement and coaching across crews.', connects: 'Facilitates other crews.' },
  forum: { about: 'A recurring cross-crew meeting where people coordinate — a space, not a team.', use: 'Use to show standing coordination that spans crews.', connects: 'Crews collaborate through it.' },
  captain: { about: 'Leads a crew as a servant-leader, not a boss.', use: 'Use to mark who leads a crew.', connects: 'Leads a single crew.' },
  steward: { about: 'Looks after a base or turf — its health, direction and boundaries.', use: 'Use for base or turf stewardship.', connects: 'Oversees a base or a turf.' },
  program: { about: 'A coordinated portfolio of related projects pointed at one larger goal.', use: 'Use above projects in a matrix or delivery organisation.', connects: 'Projects report (often on a dotted line) into it.' },
  project: { about: 'A temporary effort that delivers a defined outcome and then disbands.', use: 'Use for time-boxed delivery; staff it from the functions in a matrix.', connects: 'People or matrix-cells hold a dotted line to it while their function keeps the solid line.' },
  'matrix-cell': { about: 'A seat that answers to two lines at once — its function and its project.', use: 'Use at each intersection of a matrix organisation.', connects: 'Solid reporting line to its function, dotted line to its project or program.' },
  circle: { about: 'A self-governing group with distributed authority — holacracy or a flat network.', use: 'Use for flat orgs; a circle can hold roles and nest sub-circles. Resize it to contain them.', connects: 'Collaborates with peer circles; contains roles and sub-circles.' },
  pod: { about: 'A small cross-functional unit that owns a slice of work.', use: 'Use for lightweight, squad-style delivery.', connects: 'Collaborates with peer pods; uses platforms.' },
  guild: { about: 'A voluntary community of interest that deliberately cuts across teams.', use: 'Use for a cross-cutting interest group that overlaps many teams.', connects: 'Collaborates with — and overlaps — the teams whose members join it.' },
  chapter: { about: 'A discipline grouping across squads — a home for a craft and its standards.', use: 'Use to keep craft standards consistent across squads.', connects: 'Spans multiple squads or pods.' },
};

// ── Edge taxonomy ──────────────────────────────────────────────────────────

export type OrgEdgeKind = 'reports-to' | 'dotted-line' | 'collaboration' | 'service' | 'facilitating' | 'flow';

export interface EdgeDef {
  label: string;
  hint: string;
  /** Line colour (a CSS custom property via var()). */
  colour: string;
  /** SVG dash pattern, or '' for a solid line. */
  dash: string;
  arrow: boolean;
}

export const EDGE_DEF: Record<OrgEdgeKind, EdgeDef> = {
  'reports-to': { label: 'Reports to', hint: 'A solid reporting line', colour: 'var(--border-strong)', dash: '', arrow: true },
  'dotted-line': { label: 'Dotted line', hint: 'A secondary / matrix reporting line', colour: 'var(--info)', dash: '2 5', arrow: true },
  collaboration: { label: 'Collaboration', hint: 'Two units work closely for a while', colour: 'var(--org-enabling)', dash: '2 5', arrow: false },
  service: { label: 'X-as-a-Service', hint: 'One consumes what the other provides', colour: 'var(--success)', dash: '', arrow: true },
  facilitating: { label: 'Facilitating', hint: 'One helps the other improve', colour: 'var(--org-complicated-subsystem)', dash: '7 5', arrow: true },
  flow: { label: 'Value flow', hint: 'Work or value moves along it', colour: 'var(--primary)', dash: '', arrow: true },
};

export const EDGE_KINDS = Object.keys(EDGE_DEF) as OrgEdgeKind[];

// ── The graph & document ───────────────────────────────────────────────────

export interface OrgNode {
  id: string;
  type: OrgNodeType;
  label: string;
  x: number;
  y: number;
  /** Size — only container types use it; leaves are fixed at NODE_W × NODE_H. */
  w?: number;
  h?: number;
  /** A short free-text note shown in the inspector. */
  note?: string;
  /** People in this unit (optional; totals are not computed on a free graph). */
  headcount?: number;
}

/**
 * Container primitives are drawn as large, resizable backdrops that other nodes sit on top of (and are carried
 * along when the container moves) — the way Bases hold crews, Divisions hold teams, Platforms sit under streams,
 * swimlanes hold matrix cells, and Circles nest sub-circles. Everything else is a fixed-size leaf.
 */
export const CONTAINER_TYPES = new Set<OrgNodeType>([
  'enterprise', 'division', 'product', 'base', 'turf', 'platform', 'program', 'project', 'circle',
]);
export const isContainer = (t: OrgNodeType): boolean => CONTAINER_TYPES.has(t);

export const CONTAINER_W = 340;
export const CONTAINER_H = 200;
export const CONTAINER_MIN_W = 160;
export const CONTAINER_MIN_H = 110;
export const NODE_MIN_W = 120;
export const NODE_MIN_H = 54;
/** A circle defaults to a square so it draws round (not a wide ellipse); big enough to nest a primitive inside. */
export const CIRCLE_SIZE = 240;

/** The drawn size of a node: its stored size, or the default for its kind. Every node can be resized. */
export function nodeSize(n: OrgNode): { w: number; h: number } {
  if (n.type === 'circle') return { w: n.w ?? CIRCLE_SIZE, h: n.h ?? CIRCLE_SIZE };
  if (isContainer(n.type)) return { w: n.w ?? CONTAINER_W, h: n.h ?? CONTAINER_H };
  return { w: n.w ?? NODE_W, h: n.h ?? NODE_H };
}

/** The smallest a node of this type may be resized to. */
export function nodeMinSize(type: OrgNodeType): { w: number; h: number } {
  return isContainer(type) ? { w: CONTAINER_MIN_W, h: CONTAINER_MIN_H } : { w: NODE_MIN_W, h: NODE_MIN_H };
}

/** Whether a leaf node's centre falls within a container's rectangle. */
export function centreInside(leaf: OrgNode, cx: number, cy: number, cw: number, ch: number): boolean {
  const px = leaf.x + NODE_W / 2, py = leaf.y + NODE_H / 2;
  return px >= cx && px <= cx + cw && py >= cy && py <= cy + ch;
}

export function resizeNode(g: OrgGraph, id: string, w: number, h: number, x?: number, y?: number): void {
  const n = g.nodes.find(u => u.id === id);
  if (!n) return;
  n.w = Math.round(w); n.h = Math.round(h);
  if (x !== undefined) n.x = Math.round(x);
  if (y !== undefined) n.y = Math.round(y);
}

export interface OrgEdge {
  id: string;
  from: string;
  to: string;
  kind: OrgEdgeKind;
  label?: string;
  /** Manual arc shape: a control-point offset from the midpoint of the two node centres. Drag to stretch. */
  bend?: { x: number; y: number };
}

export interface OrgGraph {
  nodes: OrgNode[];
  edges: OrgEdge[];
}

export interface GraphDoc {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  caseId?: string;
  /** Which methodology's primitives the palette shows for this design. Defaults to 'all'. */
  lens?: Lens;
  graph: OrgGraph;
}

export const NODE_W = 184;
export const NODE_H = 72;
export const LABEL_MAX = 80;

let counter = 0;
/** Short unique id; a readable prefix keeps exported JSON legible. */
export function newId(prefix: string): string {
  counter = (counter + 1) % 1e6;
  const rand = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${rand}${counter.toString(36)}`;
}

export const emptyGraph = (): OrgGraph => ({ nodes: [], edges: [] });

// Node-type groupings used by the connection rules.
const PLATFORMS = new Set<OrgNodeType>(['platform', 'platform-crew']);
const ENABLERS = new Set<OrgNodeType>(['enabling', 'facilitation-crew', 'guild', 'chapter']);
const COORDINATION = new Set<OrgNodeType>(['forum']);
const FLAT_UNITS = new Set<OrgNodeType>(['circle', 'pod']);
const SUBSYSTEMS = new Set<OrgNodeType>(['complicated-subsystem', 'capability-crew']);
const PROJECTISH = new Set<OrgNodeType>(['project', 'program']);
const OVERSIGHT = new Set<OrgNodeType>(['governance-crew']);
const FLOWERS = new Set<OrgNodeType>(['stream-aligned', 'value-stream-crew']);

/** A rule's verdict: the connector to use and a short reason, shown in the inspector. */
export interface KindChoice { kind: OrgEdgeKind; reason: string }

/**
 * Pick the most sensible connector between two nodes, from the design model each type belongs to.
 * The rules are ordered by strength — the first that matches wins. This is only a default: the inspector
 * lets you override it per connection. Keep `suggestKind` and `autoKind` in step.
 */
export function suggestKind(from: OrgNodeType, to: OrgNodeType): KindChoice {
  // A platform exists to be consumed self-service by others.
  if (PLATFORMS.has(to)) return { kind: 'service', reason: `A ${NODE_DEF[to].label.toLowerCase()} is used as a service.` };
  // Enabling / facilitation teams (and communities of practice) help others get better.
  if (ENABLERS.has(from)) return { kind: 'facilitating', reason: `${NODE_DEF[from].label} helps the other team improve.` };
  // Governance / oversight bodies watch over, rather than own, what they connect to.
  if (OVERSIGHT.has(from)) return { kind: 'dotted-line', reason: 'Oversight — a secondary line, not ownership.' };
  // A forum is a cross-team meeting: membership is a collaboration.
  if (COORDINATION.has(from) || COORDINATION.has(to)) return { kind: 'collaboration', reason: 'A forum is a shared, collaborative space.' };
  // Integrating with a complicated subsystem (or a specialist capability) is a close collaboration.
  if ((SUBSYSTEMS.has(from) && FLOWERS.has(to)) || (SUBSYSTEMS.has(to) && FLOWERS.has(from))) return { kind: 'collaboration', reason: 'Integrating a specialist subsystem means collaborating.' };
  // Flat/network units (circles, pods) relate as peers, not up a hierarchy.
  if (FLAT_UNITS.has(from) && FLAT_UNITS.has(to)) return { kind: 'collaboration', reason: 'Peer units in a flat network collaborate.' };
  // A project or program is a second (matrix) reporting line over whoever staffs it.
  if (PROJECTISH.has(to) && !PROJECTISH.has(from)) return { kind: 'dotted-line', reason: 'A matrix line into a project or program.' };
  // Otherwise it is an ordinary reporting line up the hierarchy.
  return { kind: 'reports-to', reason: 'A standard reporting line.' };
}

/** The connector to reach for by default between two node types. */
export function autoKind(from: OrgNodeType, to: OrgNodeType): OrgEdgeKind {
  return suggestKind(from, to).kind;
}

// ── Pure operations on a graph (mutate a draft; the store clones first) ──────

export function addNode(g: OrgGraph, type: OrgNodeType, id: string, at: { x: number; y: number }, label = ''): OrgNode {
  const node: OrgNode = { id, type, label: label || '', x: Math.round(at.x), y: Math.round(at.y) };
  g.nodes.push(node);
  return node;
}

export function moveNode(g: OrgGraph, id: string, x: number, y: number): void {
  const n = g.nodes.find(u => u.id === id);
  if (n) { n.x = Math.round(x); n.y = Math.round(y); }
}

/** Adds a connector, unless the same one already exists or it would join a node to itself. Returns the edge or null. */
export function connect(g: OrgGraph, from: string, to: string, kind: OrgEdgeKind, id: string): OrgEdge | null {
  if (from === to) return null;
  if (g.edges.some(e => e.from === from && e.to === to && e.kind === kind)) return null;
  const edge: OrgEdge = { id, from, to, kind };
  g.edges.push(edge);
  return edge;
}

export function removeNodes(g: OrgGraph, nodeIds: string[], edgeIds: string[] = []): void {
  const drop = new Set(nodeIds);
  g.nodes = g.nodes.filter(n => !drop.has(n.id));
  const dropE = new Set(edgeIds);
  g.edges = g.edges.filter(e => !dropE.has(e.id) && !drop.has(e.from) && !drop.has(e.to));
}

export function updateNode(g: OrgGraph, id: string, patch: Partial<OrgNode>): void {
  const n = g.nodes.find(u => u.id === id);
  if (n) Object.assign(n, patch);
}

export function updateEdge(g: OrgGraph, id: string, patch: Partial<OrgEdge>): void {
  const e = g.edges.find(x => x.id === id);
  if (e) Object.assign(e, patch);
}

/** Stretch an edge: store the control-point offset (from the node-centre midpoint). */
export function bendEdge(g: OrgGraph, id: string, offset: { x: number; y: number }): void {
  const e = g.edges.find(x => x.id === id);
  if (e) e.bend = { x: Math.round(offset.x), y: Math.round(offset.y) };
}

/** Reset an edge back to its automatic shape. */
export function straightenEdge(g: OrgGraph, id: string): void {
  const e = g.edges.find(x => x.id === id);
  if (e) delete e.bend;
}

/** Whether `child`'s centre sits within `container` (a container node). Works for leaves and nested containers. */
function nodeInsideContainer(child: OrgNode, container: OrgNode): boolean {
  if (!isContainer(container.type)) return false;
  const cs = nodeSize(container), ns = nodeSize(child);
  const cx = child.x + ns.w / 2, cy = child.y + ns.h / 2;
  return cx >= container.x && cx <= container.x + cs.w && cy >= container.y && cy <= container.y + cs.h;
}

/**
 * An edge is "redundant with containment" when one of its endpoints is a container and the other sits inside it
 * (a primitive in a container, or a container nested in another). Such edges are hidden — the nesting already
 * shows the relationship — and reappear if the inner node is dragged back out.
 */
export function edgeRestatesContainment(g: OrgGraph, e: OrgEdge): boolean {
  const a = g.nodes.find(n => n.id === e.from), b = g.nodes.find(n => n.id === e.to);
  if (!a || !b) return false;
  return nodeInsideContainer(a, b) || nodeInsideContainer(b, a);
}
