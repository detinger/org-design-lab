import { z } from 'zod';
import type { OrganizationDocument } from './schema';

const unitKinds = [
  'organization', 'business-unit', 'department', 'product-group',
  'team', 'crew', 'base', 'forum', 'person-role', 'ai-agent',
  'external-partner', 'platform-group', 'service',
] as const;

const relationKinds = [
  'reports-to', 'member-of', 'owns', 'depends-on', 'provides-service',
  'collaborates-with', 'facilitates', 'shares-information',
  'makes-decision-for', 'supports', 'uses-technology',
] as const;

const ttTypes = [
  'stream-aligned', 'enabling', 'complicated-subsystem', 'platform',
] as const;

const interactionModes = ['collaboration', 'x-as-a-service', 'facilitating'] as const;

const unfixCrewTypes = [
  'value-stream', 'platform', 'capability', 'facilitation',
  'experience', 'partnership', 'governance',
] as const;

const unfixBaseTypes = [
  'fully-integrated', 'strongly-aligned', 'loosely-aligned', 'fully-segregated',
] as const;

const unfixForumTypes = [
  'business-model', 'channel', 'customer-journey', 'functional', 'market',
  'organizational', 'product', 'regional', 'seasonal', 'technological',
] as const;

const mandateLevel = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]);

export const OrgUnitSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(unitKinds),
  name: z.string().min(1),
  description: z.string().optional(),
  parentId: z.string().nullable().optional(),
  headcount: z.number().int().positive().optional(),
  capacityFte: z.number().positive().optional(),
  purpose: z.string().optional(),
  mission: z.string().optional(),
  capabilities: z.array(z.string()).optional(),
  valueStreams: z.array(z.string()).optional(),
  status: z.enum(['current', 'proposed', 'retiring']).optional(),
  teamTopologies: z.object({
    type: z.enum(ttTypes),
    justification: z.string().optional(),
    loadEstimate: z.object({
      intrinsic: z.number().min(0).max(100),
      extraneous: z.number().min(0).max(100),
      germane: z.number().min(0).max(100),
      method: z.string().min(1),
    }).optional(),
  }).optional(),
  orgTopologies: z.object({
    skillsMandate: mandateLevel,
    workMandate: mandateLevel,
    rationale: z.string().min(1),
    evidence: z.array(z.string()),
    assessmentVersion: z.string().min(1),
    strategyFit: z.enum(['aligned', 'partial', 'misaligned', 'unknown']).optional(),
    targetSkillsMandate: mandateLevel.optional(),
    targetWorkMandate: mandateLevel.optional(),
    targetRationale: z.string().optional(),
  }).optional(),
  unfix: z.object({
    crewType: z.enum(unfixCrewTypes).optional(),
    baseId: z.string().optional(),
    baseType: z.enum(unfixBaseTypes).optional(),
    forumType: z.enum(unfixForumTypes).optional(),
    role: z.enum(['chief', 'captain', 'chair']).optional(),
    isCaptain: z.boolean().optional(),
  }).optional(),
  less: z.object({
    teamType: z.enum(['feature', 'component']),
    productId: z.string().min(1),
    requirementAreaId: z.string().optional(),
    rationale: z.string().optional(),
  }).optional(),
  tags: z.array(z.string()),
  metadata: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()])).optional(),
});

export const OrgRelationSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(relationKinds),
  sourceId: z.string().min(1),
  targetId: z.string().min(1),
  label: z.string().optional(),
  weight: z.number().optional(),
  direction: z.enum(['directed', 'undirected']),
  interactionMode: z.enum(interactionModes).optional(),
  activeFrom: z.string().optional(),
  activeUntil: z.string().optional(),
  context: z.string().optional(),
  evidence: z.string().optional(),
  assumptions: z.array(z.string()).optional(),
});

export const OrganizationDocumentSchema = z.object({
  schemaVersion: z.literal(1),
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  units: z.array(OrgUnitSchema).max(5000),
  relations: z.array(OrgRelationSchema).max(20000),
  products: z.array(z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    vision: z.string().optional(),
    backlogId: z.string().optional(),
    productOwnerUnitId: z.string().optional(),
    commonSprint: z.boolean().optional(),
  })).max(5000),
  productAreas: z.array(z.object({
    id: z.string().min(1),
    productId: z.string().min(1),
    name: z.string().min(1),
    description: z.string().optional(),
    areaBacklogId: z.string().optional(),
    areaProductOwnerUnitId: z.string().optional(),
    productBacklogId: z.string().optional(),
  })).max(5000),
  valueStreams: z.array(z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    stageIds: z.array(z.string()),
    serviceIds: z.array(z.string()).optional(),
  })).max(5000),
  stageDefinitions: z.array(z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    owningUnitId: z.string().min(1),
    serviceTimeHours: z.number().positive().optional(),
  })).max(5000),
  capabilities: z.array(z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    category: z.string().optional(),
  })).max(5000),
  scenario: z.object({
    id: z.string().min(1),
    version: z.string().min(1),
    context: z.string().min(1),
  }).optional(),
  designIntent: z.object({
    strategicGoal: z.string().optional(),
    targetOutcomes: z.array(z.string()).optional(),
    constraints: z.array(z.string()).optional(),
    orgTopologies: z.object({
      madeStage: z.enum(['map', 'assess', 'design', 'elevate']),
      experiments: z.array(z.object({
        id: z.string().min(1),
        title: z.string().min(1),
        hypothesis: z.string().min(1),
        unitIds: z.array(z.string().min(1)),
        measure: z.string().min(1),
        safeToTry: z.string().min(1),
        status: z.enum(['proposed', 'running', 'complete']),
      })),
    }).optional(),
  }),
  annotations: z.array(z.object({
    id: z.string().min(1),
    targetId: z.string().optional(),
    text: z.string().min(1),
    kind: z.enum(['note', 'assumption', 'risk']),
  })),
  viewStates: z.record(z.string(), z.object({
    positions: z.record(z.string(), z.object({ x: z.number(), y: z.number() })),
    zoom: z.number().optional(),
    pan: z.object({ x: z.number(), y: z.number() }).optional(),
  })),
  snapshots: z.array(z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    createdAt: z.string().datetime(),
  })),
}) satisfies z.ZodType<OrganizationDocument>;

/**
 * Additive schema-v1 migration for Phase 5 field names. It preserves unknown-free,
 * previously valid documents while translating the two legacy aliases we emitted.
 */
export function migrateOrganizationDocument(raw: unknown): unknown {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return raw;
  const source = raw as Record<string, unknown>;
  const rawUnits = Array.isArray(source['units']) ? source['units'] : [];
  const units = rawUnits.map(item => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return item;
    const unit = item as Record<string, unknown>;
    const legacy = unit['unfix'];
    if (!legacy || typeof legacy !== 'object' || Array.isArray(legacy)) return item;
    const unfix = legacy as Record<string, unknown>;
    return unfix['isCaptain'] === true && !unfix['role']
      ? { ...unit, unfix: { ...unfix, role: 'captain' } }
      : item;
  });
  const rawAreas = Array.isArray(source['productAreas']) ? source['productAreas'] : [];
  const productAreas = rawAreas.map(item => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return item;
    const area = item as Record<string, unknown>;
    return area['productBacklogId'] && !area['areaBacklogId']
      ? { ...area, areaBacklogId: area['productBacklogId'] }
      : item;
  });
  return { ...source, units, productAreas };
}

/** Validate a document imported from JSON. Returns parsed+typed document or throws ZodError. */
export function parseOrganizationDocument(raw: unknown): OrganizationDocument {
  return OrganizationDocumentSchema.parse(migrateOrganizationDocument(raw));
}

/** Validate cross-references: all unit IDs referenced in relations must exist. */
export function validateDocumentRefs(doc: OrganizationDocument): string[] {
  const errors: string[] = [];
  const unitIds = new Set(doc.units.map(u => u.id));
  const unitsById = new Map(doc.units.map(unit => [unit.id, unit]));
  const productIds = new Set(doc.products.map(product => product.id));
  const areaIds = new Set(doc.productAreas.map(area => area.id));
  const areasById = new Map(doc.productAreas.map(area => [area.id, area]));
  const stageIds = new Set(doc.stageDefinitions.map(stage => stage.id));

  const duplicateErrors = (label: string, items: Array<{ id: string }>) => {
    const seen = new Set<string>();
    for (const item of items) {
      if (seen.has(item.id)) errors.push(`${label}: duplicate id "${item.id}"`);
      seen.add(item.id);
    }
  };
  duplicateErrors('Unit', doc.units);
  duplicateErrors('Relation', doc.relations);
  duplicateErrors('Product', doc.products);
  duplicateErrors('Product area', doc.productAreas);
  duplicateErrors('Value stream', doc.valueStreams);
  duplicateErrors('Stage definition', doc.stageDefinitions);
  duplicateErrors('Capability', doc.capabilities);
  duplicateErrors('Annotation', doc.annotations);
  duplicateErrors('Snapshot', doc.snapshots);
  duplicateErrors('Experiment', doc.designIntent.orgTopologies?.experiments ?? []);

  for (const rel of doc.relations) {
    if (rel.sourceId === rel.targetId) {
      errors.push(`Relation ${rel.id}: sourceId and targetId must differ`);
    }
    if (!unitIds.has(rel.sourceId)) {
      errors.push(`Relation ${rel.id}: sourceId "${rel.sourceId}" not found`);
    }
    if (!unitIds.has(rel.targetId)) {
      errors.push(`Relation ${rel.id}: targetId "${rel.targetId}" not found`);
    }
  }

  for (const unit of doc.units) {
    if (unit.parentId === unit.id) {
      errors.push(`Unit ${unit.id}: cannot be its own parent`);
    }
    if (unit.parentId && !unitIds.has(unit.parentId)) {
      errors.push(`Unit ${unit.id}: parentId "${unit.parentId}" not found`);
    }
    if (unit.unfix?.baseId && !unitIds.has(unit.unfix.baseId)) {
      errors.push(`Unit ${unit.id}: unFIX baseId "${unit.unfix.baseId}" not found`);
    } else if (unit.unfix?.baseId && unitsById.get(unit.unfix.baseId)?.kind !== 'base') {
      errors.push(`Unit ${unit.id}: unFIX baseId "${unit.unfix.baseId}" does not reference a Base`);
    }
    if (unit.less && !productIds.has(unit.less.productId)) {
      errors.push(`Unit ${unit.id}: LeSS productId "${unit.less.productId}" not found`);
    }
    if (unit.less?.requirementAreaId && !areaIds.has(unit.less.requirementAreaId)) {
      errors.push(`Unit ${unit.id}: LeSS requirementAreaId "${unit.less.requirementAreaId}" not found`);
    } else if (unit.less?.requirementAreaId && areasById.get(unit.less.requirementAreaId)?.productId !== unit.less.productId) {
      errors.push(`Unit ${unit.id}: LeSS Requirement Area belongs to a different product`);
    }
  }

  for (const product of doc.products) {
    if (product.productOwnerUnitId && !unitIds.has(product.productOwnerUnitId)) {
      errors.push(`Product ${product.id}: productOwnerUnitId "${product.productOwnerUnitId}" not found`);
    }
  }

  for (const area of doc.productAreas) {
    if (!productIds.has(area.productId)) {
      errors.push(`Product area ${area.id}: productId "${area.productId}" not found`);
    }
    if (area.areaProductOwnerUnitId && !unitIds.has(area.areaProductOwnerUnitId)) {
      errors.push(`Product area ${area.id}: areaProductOwnerUnitId "${area.areaProductOwnerUnitId}" not found`);
    }
  }

  for (const stage of doc.stageDefinitions) {
    if (!unitIds.has(stage.owningUnitId)) {
      errors.push(`Stage ${stage.id}: owningUnitId "${stage.owningUnitId}" not found`);
    }
  }

  for (const stream of doc.valueStreams) {
    for (const stageId of stream.stageIds) {
      if (!stageIds.has(stageId)) errors.push(`Value stream ${stream.id}: stageId "${stageId}" not found`);
    }
    for (const serviceId of stream.serviceIds ?? []) {
      const service = unitsById.get(serviceId);
      if (!service) errors.push(`Value stream ${stream.id}: serviceId "${serviceId}" not found`);
      else if (service.kind !== 'service') errors.push(`Value stream ${stream.id}: serviceId "${serviceId}" is not a Service`);
    }
  }

  for (const experiment of doc.designIntent.orgTopologies?.experiments ?? []) {
    for (const unitId of experiment.unitIds) {
      if (!unitIds.has(unitId)) errors.push(`Experiment ${experiment.id}: unitId "${unitId}" not found`);
    }
  }

  for (const cycle of detectReportingCycles(doc)) {
    errors.push(`Reporting cycle: ${cycle.join(' -> ')}`);
  }

  const checkedParents = new Set<string>();
  for (const unit of doc.units) {
    if (checkedParents.has(unit.id)) continue;
    const path: string[] = [];
    const inPath = new Set<string>();
    let current: string | undefined = unit.id;
    while (current) {
      if (inPath.has(current)) {
        const start = path.indexOf(current);
        errors.push(`Parent cycle: ${[...path.slice(start), current].join(' -> ')}`);
        break;
      }
      if (checkedParents.has(current)) break;
      inPath.add(current);
      path.push(current);
      current = unitsById.get(current)?.parentId ?? undefined;
    }
    for (const id of path) checkedParents.add(id);
  }

  return errors;
}

/** Detect reporting cycles using DFS. Returns arrays of cycle node IDs. */
export function detectReportingCycles(doc: OrganizationDocument): string[][] {
  const reportsToMap = new Map<string, string[]>();
  for (const rel of doc.relations) {
    if (rel.kind === 'reports-to') {
      const targets = reportsToMap.get(rel.sourceId) ?? [];
      targets.push(rel.targetId);
      reportsToMap.set(rel.sourceId, targets);
    }
  }

  const visited = new Set<string>();
  const cycles: string[][] = [];

  function dfs(nodeId: string, path: string[]): void {
    const cycleStart = path.indexOf(nodeId);
    if (cycleStart !== -1) {
      cycles.push(path.slice(cycleStart));
      return;
    }
    if (visited.has(nodeId)) return;
    visited.add(nodeId);
    for (const target of reportsToMap.get(nodeId) ?? []) {
      dfs(target, [...path, nodeId]);
    }
  }

  for (const unit of doc.units) {
    dfs(unit.id, []);
  }

  return cycles;
}
