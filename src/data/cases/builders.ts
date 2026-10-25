import type { OrganizationDocument, OrgRelation, OrgUnit } from '@/domain/organization/schema';

/** Compact builders for hand-authored case documents. */

export const CASE_TIMESTAMP = '2026-10-24T00:00:00.000Z';

export function unit(id: string, kind: OrgUnit['kind'], name: string, extra: Partial<OrgUnit> = {}): OrgUnit {
  return { id, kind, name, tags: [], ...extra };
}

export function service(id: string, name: string, domain: string, description?: string): OrgUnit {
  return unit(id, 'service', name, { description, metadata: { domain } });
}

export function rel(
  kind: OrgRelation['kind'],
  sourceId: string,
  targetId: string,
  extra: Partial<OrgRelation> = {},
): OrgRelation {
  return {
    id: extra.id ?? `r-${kind}-${sourceId}-${targetId}`,
    kind,
    sourceId,
    targetId,
    direction: kind === 'collaborates-with' ? 'undirected' : 'directed',
    ...extra,
  };
}

/** reports-to relations derived from parentId, so the hierarchy has one source of truth in the case file. */
export function reportingLines(units: OrgUnit[]): OrgRelation[] {
  return units
    .filter(u => u.parentId && u.kind !== 'service')
    .map(u => rel('reports-to', u.id, u.parentId!));
}

export function caseDocument(
  base: Pick<OrganizationDocument, 'id' | 'name' | 'description' | 'units' | 'relations'> &
    Partial<OrganizationDocument>,
): OrganizationDocument {
  return {
    schemaVersion: 1,
    createdAt: CASE_TIMESTAMP,
    updatedAt: CASE_TIMESTAMP,
    products: [],
    productAreas: [],
    valueStreams: [],
    stageDefinitions: [],
    capabilities: [],
    designIntent: {},
    annotations: [],
    viewStates: {},
    snapshots: [],
    ...base,
  };
}
