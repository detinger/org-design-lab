import type { OrganizationDocument, OrgUnit } from '../schema';
import { analyzeConway, interactionModeOf, isService, isTeamLike, serviceOwners } from '../topology';

export type StudioView = 'org-chart' | 'team-topologies' | 'architecture';

export type ViewLayout = 'tree' | 'flow' | 'network';

export const STUDIO_VIEWS: Array<{ id: StudioView; label: string; layout: ViewLayout }> = [
  { id: 'org-chart', label: 'Org chart', layout: 'tree' },
  { id: 'team-topologies', label: 'Team Topologies', layout: 'network' },
  { id: 'architecture', label: 'Architecture', layout: 'flow' },
];

export interface GraphNode {
  id: string;
  label: string;
  kind: OrgUnit['kind'];
  /** Compound parent (architecture view: owning team) */
  parent?: string;
  ttType?: string;
  classes: string[];
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  kind: string;
  label: string;
  classes: string[];
}

export interface ViewGraph {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

function nodeFor(u: OrgUnit, extra: string[] = []): GraphNode {
  const classes = [...extra];
  if (u.status === 'proposed') classes.push('proposed');
  if (u.status === 'retiring') classes.push('retiring');
  return { id: u.id, label: u.name, kind: u.kind, ttType: u.teamTopologies?.type, classes };
}

/** Reporting structure only: a reporting line is not a dependency, so nothing else is drawn. */
function projectOrgChart(doc: OrganizationDocument): ViewGraph {
  const units = doc.units.filter(u => !isService(u));
  const ids = new Set(units.map(u => u.id));
  return {
    nodes: units.map(u => nodeFor(u)),
    edges: doc.relations
      .filter(r => r.kind === 'reports-to' && ids.has(r.sourceId) && ids.has(r.targetId))
      // drawn manager → report so the tree layout puts managers on top
      .map(r => ({ id: r.id, source: r.targetId, target: r.sourceId, kind: r.kind, label: '', classes: [] })),
  };
}

function projectTeamTopologies(doc: OrganizationDocument): ViewGraph {
  const teams = doc.units.filter(u => isTeamLike(u) && !isService(u));
  const ids = new Set(teams.map(u => u.id));
  const edges: GraphEdge[] = [];
  for (const r of doc.relations) {
    if (!ids.has(r.sourceId) || !ids.has(r.targetId)) continue;
    const mode = interactionModeOf(r);
    if (mode) {
      const until = r.activeUntil ? ` until ${r.activeUntil.slice(0, 7)}` : '';
      edges.push({
        id: r.id, source: r.sourceId, target: r.targetId, kind: mode,
        label: `${mode}${until}`,
        classes: mode === 'collaboration' && !r.activeUntil ? ['open-ended'] : [],
      });
    } else if (r.kind === 'depends-on') {
      edges.push({ id: r.id, source: r.sourceId, target: r.targetId, kind: 'blocking', label: r.label ? `waits: ${r.label}` : 'waits', classes: [] });
    }
  }
  return {
    nodes: teams.map(u => nodeFor(u, u.teamTopologies ? [] : ['untyped'])),
    edges,
  };
}

/** Services grouped inside their owning team, so team boundaries and dependencies can be read together. */
function projectArchitecture(doc: OrganizationDocument): ViewGraph {
  const owners = serviceOwners(doc);
  const report = analyzeConway(doc);
  const unsupported = new Set(report.unsupported.map(d => d.relationId));
  const crossTeam = new Set(report.crossTeamDependencies.map(d => d.relationId));
  const unitById = new Map(doc.units.map(u => [u.id, u]));

  const nodes: GraphNode[] = [];
  const containerIds = new Set<string>();
  for (const [sid, o] of owners) {
    const s = unitById.get(sid)!;
    if (o.length === 1) {
      containerIds.add(o[0]!);
      nodes.push({ ...nodeFor(s), parent: o[0] });
    } else {
      nodes.push(nodeFor(s, [o.length === 0 ? 'unowned' : 'shared']));
    }
  }
  for (const id of containerIds) {
    const team = unitById.get(id);
    if (team) nodes.push(nodeFor(team, ['container']));
  }

  const edges: GraphEdge[] = doc.relations
    .filter(r => r.kind === 'depends-on' && owners.has(r.sourceId) && owners.has(r.targetId))
    .map(r => ({
      id: r.id, source: r.sourceId, target: r.targetId, kind: 'depends-on',
      label: unsupported.has(r.id) ? 'no team interaction' : '',
      classes: unsupported.has(r.id) ? ['mismatch'] : crossTeam.has(r.id) ? ['cross-team'] : [],
    }));
  return { nodes, edges };
}

export function projectView(doc: OrganizationDocument, view: StudioView): ViewGraph {
  switch (view) {
    case 'org-chart': return projectOrgChart(doc);
    case 'team-topologies': return projectTeamTopologies(doc);
    case 'architecture': return projectArchitecture(doc);
  }
}
