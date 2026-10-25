import { describe, expect, it } from 'vitest';
import type { OrganizationDocument, OrgRelation, OrgUnit } from './schema';
import { graphMetrics } from './graph-metrics';
import { projectView } from './projections/views';
import { validateDocumentRefs } from './validation';

function largeDocument(size = 500): OrganizationDocument {
  const units: OrgUnit[] = Array.from({ length: size }, (_, index) => ({
    id: `team-${index}`,
    kind: 'team',
    name: `Team ${index}`,
    parentId: index === 0 ? undefined : `team-${Math.floor((index - 1) / 5)}`,
    teamTopologies: { type: index % 10 === 0 ? 'platform' : 'stream-aligned' },
    tags: [],
  }));
  const relations: OrgRelation[] = Array.from({ length: size - 1 }, (_, index) => ({
    id: `relation-${index}`,
    kind: 'depends-on',
    sourceId: `team-${index + 1}`,
    targetId: `team-${index}`,
    direction: 'directed',
  }));
  return {
    schemaVersion: 1, id: 'large-graph', name: '500-team graph',
    createdAt: '2026-10-25T00:00:00.000Z', updatedAt: '2026-10-25T00:00:00.000Z',
    units, relations, products: [], productAreas: [], valueStreams: [], stageDefinitions: [],
    capabilities: [], designIntent: {}, annotations: [], viewStates: {}, snapshots: [],
  };
}

describe('large graph handling', () => {
  it('validates, projects, and analyzes a 500-node graph without truncation', () => {
    const doc = largeDocument();
    expect(validateDocumentRefs(doc)).toEqual([]);
    const graph = projectView(doc, 'team-topologies');
    expect(graph.nodes).toHaveLength(500);
    expect(graph.edges).toHaveLength(499);
    const metrics = new Map(graphMetrics(doc).map(metric => [metric.id, metric.value]));
    expect(metrics.get('teams')).toBe(500);
    expect(metrics.get('coordination-links')).toBe(499);
  });
});
