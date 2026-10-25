import { describe, expect, it } from 'vitest';
import { applyCommand, runDiagnostics } from './commands';
import {
  analyzeLess,
  analyzeOrgTopologies,
  analyzeUnfix,
  compareFrameworkMappings,
  detectContainmentCycles,
  ORG_TOPOLOGIES_CELLS,
  orgTopologiesCode,
} from './frameworks';
import { parseOrganizationDocument, validateDocumentRefs } from './validation';
import { phase5Saas } from '@/data/cases/phase5-saas';
import { c14Reference, c17Starter } from '@/data/cases/phase5-challenges';
import { unit } from '@/data/cases/builders';

describe('Org Topologies', () => {
  it('generates all 16 current codes and never an invalid cell', () => {
    expect(ORG_TOPOLOGIES_CELLS).toHaveLength(16);
    expect(new Set(ORG_TOPOLOGIES_CELLS).size).toBe(16);
    expect(analyzeOrgTopologies(phase5Saas).mapped.map(item => item.code).sort()).toEqual([...ORG_TOPOLOGIES_CELLS].sort());
  });

  it('represents insufficient data as unmapped', () => {
    const blank = unit('blank', 'team', 'Unknown mandate');
    expect(orgTopologiesCode(blank)).toBeNull();
  });
});

describe('unFIX', () => {
  it('keeps Base containment acyclic and one Governance Crew per Base', () => {
    expect(detectContainmentCycles(phase5Saas)).toEqual([]);
    expect(Object.values(analyzeUnfix(phase5Saas).governanceCrewCounts)).toEqual([1, 1, 1]);
  });

  it('detects a containment cycle', () => {
    const doc = { ...c14Reference, units: c14Reference.units.map(item => item.id === 'c14-base' ? { ...item, unfix: { ...item.unfix, baseId: 'c14-value' } } : item) };
    expect(detectContainmentCycles(doc).length).toBeGreaterThan(0);
  });

  it('preserves Crew–Forum participation through JSON export/re-import', () => {
    const roundTrip = parseOrganizationDocument(JSON.parse(JSON.stringify(c14Reference)));
    expect(roundTrip.relations.some(relation => relation.kind === 'member-of' && relation.sourceId === 'c14-value' && relation.targetId === 'c14-forum')).toBe(true);
    expect(validateDocumentRefs(roundTrip)).toEqual([]);
  });
});

describe('LeSS', () => {
  it('flags unsupported component-team and missing product-level facts', () => {
    const report = analyzeLess(c17Starter);
    expect(report.productIssues.map(issue => issue.message)).toEqual(expect.arrayContaining([
      'No shared Product Backlog is recorded.',
      'No single Product Owner is recorded.',
      'A common product-level Sprint is not recorded.',
      'Component teams conflict with LeSS feature-team guidance.',
    ]));
    expect(runDiagnostics(c17Starter).some(diagnostic => diagnostic.title === 'LeSS consistency issue')).toBe(true);
  });
});

describe('one canonical document across framework lenses', () => {
  it('uses the same 46-unit model without identity corruption', () => {
    expect(phase5Saas.units).toHaveLength(46);
    const ids = new Set(phase5Saas.units.map(item => item.id));
    expect(ids.size).toBe(46);
    expect(compareFrameworkMappings(phase5Saas)).toHaveLength(16);
    expect(validateDocumentRefs(phase5Saas)).toEqual([]);
  });

  it('creates a mapped Crew without changing unrelated document fields', () => {
    const crew = unit('new-crew', 'crew', 'New Crew', {
      unfix: { crewType: 'value-stream', baseId: 'base-experience' },
      orgTopologies: { skillsMandate: 3, workMandate: 3, rationale: 'Cross-functional partial solution.', evidence: ['Pilot charter'], assessmentVersion: '2026-Q4' },
    });
    const next = applyCommand(phase5Saas, { type: 'unit.create', unit: crew }).next;
    expect(next.designIntent).toEqual(phase5Saas.designIntent);
    expect(next.products).toEqual(phase5Saas.products);
    expect(next.units.find(item => item.id === crew.id)).toEqual(crew);
  });

  it('creates a shared Product Backlog without rewriting units or relations', () => {
    const next = applyCommand(phase5Saas, { type: 'product.create', product: { id: 'second-product', name: 'Labs', backlogId: 'labs-backlog', commonSprint: true } }).next;
    expect(next.units).toEqual(phase5Saas.units);
    expect(next.relations).toEqual(phase5Saas.relations);
    expect(next.products).toHaveLength(phase5Saas.products.length + 1);
  });

  it('detaches Phase 5 references when a unit is removed', () => {
    const next = applyCommand(phase5Saas, { type: 'unit.remove', id: 'po-cloud', policy: 'detach' }).next;
    expect(next.products[0]!.productOwnerUnitId).toBeUndefined();
    expect(next.productAreas.every(area => area.areaProductOwnerUnitId === undefined)).toBe(true);
    expect(validateDocumentRefs(next)).toEqual([]);
  });
});
