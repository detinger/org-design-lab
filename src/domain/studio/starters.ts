/**
 * Starter graphs — a worked example of each archetype, so a design opens with something to change
 * rather than a blank canvas. Each builder lays nodes out on a grid and wires the usual connectors.
 */

import { newId, NODE_H, NODE_W, type GraphDoc, type OrgEdgeKind, type OrgGraph, type OrgNode, type OrgNodeType } from './graph';

export interface Starter {
  id: string;
  label: string;
  detail: string;
  build: () => OrgGraph;
}

// Grid helpers: columns/rows in node-sized cells, so starters stay tidy and readable.
const GX = NODE_W + 56;
const GY = NODE_H + 72;
const at = (col: number, row: number) => ({ x: Math.round(col * GX), y: Math.round(row * GY) });

interface Spec { key: string; type: OrgNodeType; label: string; col: number; row: number }
type Link = [from: string, to: string, kind: OrgEdgeKind];

function assemble(specs: Spec[], links: Link[]): OrgGraph {
  const ids = new Map<string, string>();
  const nodes: OrgNode[] = specs.map(s => {
    const id = newId('n');
    ids.set(s.key, id);
    const p = at(s.col, s.row);
    return { id, type: s.type, label: s.label, x: p.x, y: p.y };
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
    build: () => ({ nodes: [], edges: [] }),
  },
  {
    id: 'functional',
    label: 'Functional',
    detail: 'A classic hierarchy by discipline',
    build: () => assemble(
      [
        { key: 'ceo', type: 'role', label: 'CEO', col: 2, row: 0 },
        { key: 'eng', type: 'function', label: 'Engineering', col: 0, row: 1 },
        { key: 'prod', type: 'function', label: 'Product', col: 1, row: 1 },
        { key: 'sales', type: 'function', label: 'Sales', col: 2, row: 1 },
        { key: 'mkt', type: 'function', label: 'Marketing', col: 3, row: 1 },
        { key: 'ops', type: 'function', label: 'Operations', col: 4, row: 1 },
        { key: 'be', type: 'team', label: 'Backend', col: 0, row: 2 },
        { key: 'fe', type: 'team', label: 'Frontend', col: 1, row: 2 },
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
    build: () => assemble(
      [
        { key: 'eng', type: 'function', label: 'Engineering', col: 1, row: 0 },
        { key: 'des', type: 'function', label: 'Design', col: 2, row: 0 },
        { key: 'qa', type: 'function', label: 'QA', col: 3, row: 0 },
        { key: 'pa', type: 'project', label: 'Project Apollo', col: 0, row: 1 },
        { key: 'pb', type: 'project', label: 'Project Borealis', col: 0, row: 2 },
        { key: 'a1', type: 'matrix-cell', label: 'Apollo · Eng', col: 1, row: 1 },
        { key: 'a2', type: 'matrix-cell', label: 'Apollo · Design', col: 2, row: 1 },
        { key: 'a3', type: 'matrix-cell', label: 'Apollo · QA', col: 3, row: 1 },
        { key: 'b1', type: 'matrix-cell', label: 'Borealis · Eng', col: 1, row: 2 },
        { key: 'b2', type: 'matrix-cell', label: 'Borealis · Design', col: 2, row: 2 },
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
    build: () => assemble(
      [
        { key: 's1', type: 'stream-aligned', label: 'Checkout', col: 0, row: 0 },
        { key: 's2', type: 'stream-aligned', label: 'Search', col: 1, row: 0 },
        { key: 's3', type: 'stream-aligned', label: 'Accounts', col: 2, row: 0 },
        { key: 'en', type: 'enabling', label: 'Testing guild', col: 3, row: 0 },
        { key: 'cs', type: 'complicated-subsystem', label: 'Pricing engine', col: 3, row: 1 },
        { key: 'pl', type: 'platform', label: 'Platform', col: 1, row: 2 },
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
    build: () => assemble(
      [
        { key: 'base', type: 'base', label: 'Product Base', col: 1, row: 0 },
        { key: 'vs1', type: 'value-stream-crew', label: 'Onboarding', col: 0, row: 1 },
        { key: 'vs2', type: 'value-stream-crew', label: 'Payments', col: 1, row: 1 },
        { key: 'cap', type: 'capability-crew', label: 'Data Science', col: 2, row: 1 },
        { key: 'plat', type: 'platform-crew', label: 'Platform', col: 1, row: 2 },
        { key: 'gov', type: 'governance-crew', label: 'Governance', col: 2, row: 2 },
        { key: 'cap1', type: 'captain', label: 'Captain', col: 0, row: 2 },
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
    build: () => assemble(
      [
        { key: 'c1', type: 'circle', label: 'Growth', col: 0, row: 0 },
        { key: 'c2', type: 'circle', label: 'Product', col: 1, row: 0 },
        { key: 'c3', type: 'circle', label: 'Platform', col: 2, row: 0 },
        { key: 'ch', type: 'chapter', label: 'Engineering chapter', col: 0, row: 1 },
        { key: 'gu', type: 'guild', label: 'Design guild', col: 2, row: 1 },
        { key: 'fo', type: 'forum', label: 'Strategy forum', col: 1, row: 2 },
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

export function newDoc(name: string, graph: OrgGraph, caseId?: string): GraphDoc {
  const now = new Date().toISOString();
  return { id: newId('design'), name, createdAt: now, updatedAt: now, caseId, graph };
}
