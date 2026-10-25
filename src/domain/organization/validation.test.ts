import { describe, it, expect } from 'vitest';
import { parseOrganizationDocument, validateDocumentRefs, detectReportingCycles } from './validation';
import type { OrganizationDocument } from './schema';

const BASE_DOC: OrganizationDocument = {
  schemaVersion: 1,
  id: 'test-org',
  name: 'Test Organization',
  createdAt: '2026-10-24T00:00:00.000Z',
  updatedAt: '2026-10-24T00:00:00.000Z',
  units: [],
  relations: [],
  products: [],
  productAreas: [],
  valueStreams: [],
  stageDefinitions: [],
  capabilities: [],
  designIntent: {},
  annotations: [],
  viewStates: {},
  snapshots: [],
};

describe('parseOrganizationDocument', () => {
  it('accepts a valid minimal document', () => {
    const result = parseOrganizationDocument(BASE_DOC);
    expect(result.schemaVersion).toBe(1);
    expect(result.id).toBe('test-org');
  });

  it('rejects a document with wrong schemaVersion', () => {
    expect(() => parseOrganizationDocument({ ...BASE_DOC, schemaVersion: 2 })).toThrow();
  });

  it('migrates Phase 5 legacy aliases without mutating the input', () => {
    const raw = {
      ...BASE_DOC,
      units: [{ id: 'captain', kind: 'person-role', name: 'Captain', tags: [], unfix: { isCaptain: true } }],
      productAreas: [{ id: 'area', productId: 'product', name: 'Area', productBacklogId: 'area-view' }],
      products: [{ id: 'product', name: 'Product' }],
    };
    const parsed = parseOrganizationDocument(raw);
    expect(parsed.units[0]!.unfix?.role).toBe('captain');
    expect(parsed.productAreas[0]!.areaBacklogId).toBe('area-view');
    expect(raw.units[0]!.unfix).toEqual({ isCaptain: true });
  });

  it('rejects a document missing required fields', () => {
    const withoutName = Object.fromEntries(Object.entries(BASE_DOC).filter(([key]) => key !== 'name'));
    expect(() => parseOrganizationDocument(withoutName)).toThrow();
  });

  it('rejects invalid unit kind', () => {
    const doc = {
      ...BASE_DOC,
      units: [{ id: 'u1', kind: 'invalid-kind', name: 'Test', tags: [] }],
    };
    expect(() => parseOrganizationDocument(doc)).toThrow();
  });

  it('rejects negative headcount', () => {
    const doc = {
      ...BASE_DOC,
      units: [{ id: 'u1', kind: 'team', name: 'Test', headcount: -1, tags: [] }],
    };
    expect(() => parseOrganizationDocument(doc)).toThrow();
  });

  it('accepts a unit with all valid optional fields', () => {
    const doc = {
      ...BASE_DOC,
      units: [{
        id: 'u1', kind: 'team', name: 'Checkout', tags: ['ecommerce'],
        teamTopologies: { type: 'stream-aligned', justification: 'Owns checkout value stream' },
        orgTopologies: { skillsMandate: 3, workMandate: 4, rationale: 'Full ownership', evidence: [], assessmentVersion: '2026-10' },
        status: 'current',
      }],
    };
    const result = parseOrganizationDocument(doc);
    expect(result.units[0]?.teamTopologies?.type).toBe('stream-aligned');
  });

  it('rejects Org Topologies mandate level 5', () => {
    const doc = {
      ...BASE_DOC,
      units: [{
        id: 'u1', kind: 'team', name: 'Test', tags: [],
        orgTopologies: { skillsMandate: 5, workMandate: 1, rationale: 'x', evidence: [], assessmentVersion: '2026' },
      }],
    };
    expect(() => parseOrganizationDocument(doc)).toThrow();
  });
});

describe('validateDocumentRefs', () => {
  it('returns no errors for a valid document', () => {
    const doc: OrganizationDocument = {
      ...BASE_DOC,
      units: [
        { id: 'u1', kind: 'department', name: 'Engineering', tags: [] },
        { id: 'u2', kind: 'team', name: 'Checkout', parentId: 'u1', tags: [] },
      ],
      relations: [{ id: 'r1', kind: 'reports-to', sourceId: 'u2', targetId: 'u1', direction: 'directed' }],
    };
    expect(validateDocumentRefs(doc)).toHaveLength(0);
  });

  it('detects a relation pointing to a nonexistent unit', () => {
    const doc: OrganizationDocument = {
      ...BASE_DOC,
      units: [{ id: 'u1', kind: 'team', name: 'Test', tags: [] }],
      relations: [{ id: 'r1', kind: 'depends-on', sourceId: 'u1', targetId: 'ghost-id', direction: 'directed' }],
    };
    const errors = validateDocumentRefs(doc);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0]).toContain('ghost-id');
  });

  it('detects a parentId pointing to a nonexistent unit', () => {
    const doc: OrganizationDocument = {
      ...BASE_DOC,
      units: [{ id: 'u1', kind: 'team', name: 'Test', parentId: 'missing-parent', tags: [] }],
    };
    expect(validateDocumentRefs(doc)).toHaveLength(1);
  });

  it('rejects duplicate ids, self-relations, and parent cycles in imported graphs', () => {
    const doc: OrganizationDocument = {
      ...BASE_DOC,
      units: [
        { id: 'a', kind: 'team', name: 'A', parentId: 'b', tags: [] },
        { id: 'b', kind: 'team', name: 'B', parentId: 'a', tags: [] },
        { id: 'duplicate', kind: 'team', name: 'Duplicate', tags: [] },
        { id: 'duplicate', kind: 'team', name: 'Duplicate again', tags: [] },
      ],
      relations: [{ id: 'self', kind: 'depends-on', sourceId: 'a', targetId: 'a', direction: 'directed' }],
    };
    const errors = validateDocumentRefs(doc);
    expect(errors).toContain('Unit: duplicate id "duplicate"');
    expect(errors).toContain('Relation self: sourceId and targetId must differ');
    expect(errors.some(error => error.startsWith('Parent cycle:'))).toBe(true);
  });

  it('checks value-stream and stage ownership references', () => {
    const doc: OrganizationDocument = {
      ...BASE_DOC,
      units: [{ id: 'team', kind: 'team', name: 'Team', tags: [] }],
      stageDefinitions: [{ id: 'stage', name: 'Stage', owningUnitId: 'missing' }],
      valueStreams: [{ id: 'stream', name: 'Stream', stageIds: ['unknown'], serviceIds: ['team'] }],
    };
    expect(validateDocumentRefs(doc)).toEqual(expect.arrayContaining([
      'Stage stage: owningUnitId "missing" not found',
      'Value stream stream: stageId "unknown" not found',
      'Value stream stream: serviceId "team" is not a Service',
    ]));
  });
});

describe('detectReportingCycles', () => {
  it('returns no cycles for a valid tree', () => {
    const doc: OrganizationDocument = {
      ...BASE_DOC,
      units: [
        { id: 'a', kind: 'department', name: 'Dept', tags: [] },
        { id: 'b', kind: 'team', name: 'Team', tags: [] },
      ],
      relations: [{ id: 'r1', kind: 'reports-to', sourceId: 'b', targetId: 'a', direction: 'directed' }],
    };
    expect(detectReportingCycles(doc)).toHaveLength(0);
  });

  it('detects a two-node cycle', () => {
    const doc: OrganizationDocument = {
      ...BASE_DOC,
      units: [
        { id: 'a', kind: 'team', name: 'A', tags: [] },
        { id: 'b', kind: 'team', name: 'B', tags: [] },
      ],
      relations: [
        { id: 'r1', kind: 'reports-to', sourceId: 'a', targetId: 'b', direction: 'directed' },
        { id: 'r2', kind: 'reports-to', sourceId: 'b', targetId: 'a', direction: 'directed' },
      ],
    };
    const cycles = detectReportingCycles(doc);
    expect(cycles.length).toBeGreaterThan(0);
  });
});
