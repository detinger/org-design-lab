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
  }).optional(),
  unfix: z.object({
    crewType: z.enum(unfixCrewTypes).optional(),
    baseId: z.string().optional(),
    isCaptain: z.boolean().optional(),
  }).optional(),
  tags: z.array(z.string()),
  metadata: z.record(z.union([z.string(), z.number(), z.boolean(), z.null()])).optional(),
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
  units: z.array(OrgUnitSchema),
  relations: z.array(OrgRelationSchema),
  products: z.array(z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    vision: z.string().optional(),
    backlogId: z.string().optional(),
  })),
  productAreas: z.array(z.object({
    id: z.string().min(1),
    productId: z.string().min(1),
    name: z.string().min(1),
    description: z.string().optional(),
    productBacklogId: z.string().optional(),
  })),
  valueStreams: z.array(z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    stageIds: z.array(z.string()),
    serviceIds: z.array(z.string()).optional(),
  })),
  stageDefinitions: z.array(z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    owningUnitId: z.string().min(1),
    serviceTimeHours: z.number().positive().optional(),
  })),
  capabilities: z.array(z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    category: z.string().optional(),
  })),
  scenario: z.object({
    id: z.string().min(1),
    version: z.string().min(1),
    context: z.string().min(1),
  }).optional(),
  designIntent: z.object({
    strategicGoal: z.string().optional(),
    targetOutcomes: z.array(z.string()).optional(),
    constraints: z.array(z.string()).optional(),
  }),
  annotations: z.array(z.object({
    id: z.string().min(1),
    targetId: z.string().optional(),
    text: z.string().min(1),
    kind: z.enum(['note', 'assumption', 'risk']),
  })),
  viewStates: z.record(z.object({
    positions: z.record(z.object({ x: z.number(), y: z.number() })),
    zoom: z.number().optional(),
    pan: z.object({ x: z.number(), y: z.number() }).optional(),
  })),
  snapshots: z.array(z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    createdAt: z.string().datetime(),
  })),
}) satisfies z.ZodType<OrganizationDocument>;

/** Validate a document imported from JSON. Returns parsed+typed document or throws ZodError. */
export function parseOrganizationDocument(raw: unknown): OrganizationDocument {
  return OrganizationDocumentSchema.parse(raw);
}

/** Validate cross-references: all unit IDs referenced in relations must exist. */
export function validateDocumentRefs(doc: OrganizationDocument): string[] {
  const errors: string[] = [];
  const unitIds = new Set(doc.units.map(u => u.id));

  for (const rel of doc.relations) {
    if (!unitIds.has(rel.sourceId)) {
      errors.push(`Relation ${rel.id}: sourceId "${rel.sourceId}" not found`);
    }
    if (!unitIds.has(rel.targetId)) {
      errors.push(`Relation ${rel.id}: targetId "${rel.targetId}" not found`);
    }
  }

  for (const unit of doc.units) {
    if (unit.parentId && !unitIds.has(unit.parentId)) {
      errors.push(`Unit ${unit.id}: parentId "${unit.parentId}" not found`);
    }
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
