import type {
  Diagnostic,
  OrganizationDocument,
  OrgTopologiesCode,
  OrgTopologiesSkillsLevel,
  OrgTopologiesWorkLevel,
  OrgUnit,
} from './schema';

export const ORG_TOPOLOGIES_SKILLS: Record<OrgTopologiesSkillsLevel, string> = {
  1: 'Functional',
  2: 'Multi-skill',
  3: 'End-to-end',
  4: 'Expanding',
};

export const ORG_TOPOLOGIES_WORK: Record<OrgTopologiesWorkLevel, string> = {
  1: 'Tasks',
  2: 'Capabilities',
  3: 'Partial solution',
  4: 'Whole solution',
};

const WORK_CODE: Record<OrgTopologiesWorkLevel, 'TASKS' | 'CAPS' | 'PART' | 'WHOLE'> = {
  1: 'TASKS',
  2: 'CAPS',
  3: 'PART',
  4: 'WHOLE',
};

export const ORG_TOPOLOGIES_CELLS: OrgTopologiesCode[] = ([1, 2, 3, 4] as const).flatMap(
  work => ([1, 2, 3, 4] as const).map(skills => `${WORK_CODE[work]}-${skills}` as OrgTopologiesCode),
);

export function orgTopologiesCode(
  unit: OrgUnit,
  state: 'current' | 'target' = 'current',
): OrgTopologiesCode | null {
  const mapping = unit.orgTopologies;
  if (!mapping) return null;
  const skills = state === 'target' ? mapping.targetSkillsMandate : mapping.skillsMandate;
  const work = state === 'target' ? mapping.targetWorkMandate : mapping.workMandate;
  if (!skills || !work) return null;
  return `${WORK_CODE[work]}-${skills}` as OrgTopologiesCode;
}

export interface OrgTopologiesAssessment {
  mapped: Array<{ unit: OrgUnit; code: OrgTopologiesCode; targetCode: OrgTopologiesCode | null }>;
  unmapped: OrgUnit[];
  cells: Record<OrgTopologiesCode, string[]>;
}

export function analyzeOrgTopologies(doc: OrganizationDocument): OrgTopologiesAssessment {
  const cells = ORG_TOPOLOGIES_CELLS.reduce<Record<OrgTopologiesCode, string[]>>(
    (result, code) => ({ ...result, [code]: [] }),
    {} as Record<OrgTopologiesCode, string[]>,
  );
  const eligible = doc.units.filter(unit => ['team', 'crew', 'department', 'platform-group'].includes(unit.kind));
  const mapped: OrgTopologiesAssessment['mapped'] = [];
  const unmapped: OrgUnit[] = [];
  for (const unit of eligible) {
    const code = orgTopologiesCode(unit);
    if (!code) {
      unmapped.push(unit);
      continue;
    }
    cells[code].push(unit.id);
    mapped.push({ unit, code, targetCode: orgTopologiesCode(unit, 'target') });
  }
  return { mapped, unmapped, cells };
}

export interface UnfixAssessment {
  bases: OrgUnit[];
  crews: OrgUnit[];
  forums: OrgUnit[];
  unassignedUnitIds: string[];
  invalidBaseUnitIds: string[];
  baseCycles: string[][];
  governanceCrewCounts: Record<string, number>;
}

export function analyzeUnfix(doc: OrganizationDocument): UnfixAssessment {
  const bases = doc.units.filter(unit => unit.kind === 'base');
  const crews = doc.units.filter(unit => unit.kind === 'crew');
  const forums = doc.units.filter(unit => unit.kind === 'forum');
  const baseIds = new Set(bases.map(base => base.id));
  const contained = [...crews, ...forums];
  const unassignedUnitIds = contained.filter(unit => !unit.unfix?.baseId).map(unit => unit.id);
  const invalidBaseUnitIds = contained
    .filter(unit => unit.unfix?.baseId && !baseIds.has(unit.unfix.baseId))
    .map(unit => unit.id);
  const governanceCrewCounts = Object.fromEntries(bases.map(base => [
    base.id,
    crews.filter(crew => crew.unfix?.baseId === base.id && crew.unfix.crewType === 'governance').length,
  ]));

  return {
    bases,
    crews,
    forums,
    unassignedUnitIds,
    invalidBaseUnitIds,
    baseCycles: detectContainmentCycles(doc),
    governanceCrewCounts,
  };
}

/** Detect cycles across structural containment and unFIX Base membership. */
export function detectContainmentCycles(doc: OrganizationDocument): string[][] {
  const next = new Map<string, string[]>();
  for (const unit of doc.units) {
    const targets = [unit.parentId, unit.unfix?.baseId].filter((id): id is string => Boolean(id));
    next.set(unit.id, [...new Set(targets)]);
  }
  const complete = new Set<string>();
  const active = new Set<string>();
  const path: string[] = [];
  const cycles: string[][] = [];
  const seen = new Set<string>();

  function visit(id: string): void {
    if (active.has(id)) {
      const start = path.indexOf(id);
      const cycle = [...path.slice(start), id];
      const key = [...new Set(cycle)].sort().join('|');
      if (!seen.has(key)) {
        cycles.push(cycle);
        seen.add(key);
      }
      return;
    }
    if (complete.has(id)) return;
    active.add(id);
    path.push(id);
    for (const target of next.get(id) ?? []) visit(target);
    path.pop();
    active.delete(id);
    complete.add(id);
  }

  for (const unit of doc.units) visit(unit.id);
  return cycles;
}

export interface LessAssessment {
  mappedTeamIds: string[];
  unmappedTeamIds: string[];
  productIssues: Array<{ productId: string; message: string; entityIds: string[] }>;
  areaIssues: Array<{ areaId: string; message: string; entityIds: string[] }>;
}

export function analyzeLess(doc: OrganizationDocument): LessAssessment {
  const teams = doc.units.filter(unit => unit.kind === 'team' || unit.kind === 'crew');
  const mappedTeamIds = teams.filter(team => team.less).map(team => team.id);
  const unmappedTeamIds = teams.filter(team => !team.less).map(team => team.id);
  const productIssues: LessAssessment['productIssues'] = [];
  const areaIssues: LessAssessment['areaIssues'] = [];

  for (const product of doc.products) {
    const productTeams = teams.filter(team => team.less?.productId === product.id);
    if (productTeams.length === 0) continue;
    if (!product.backlogId) {
      productIssues.push({ productId: product.id, message: 'No shared Product Backlog is recorded.', entityIds: productTeams.map(team => team.id) });
    }
    if (!product.productOwnerUnitId) {
      productIssues.push({ productId: product.id, message: 'No single Product Owner is recorded.', entityIds: productTeams.map(team => team.id) });
    }
    if (product.commonSprint !== true) {
      productIssues.push({ productId: product.id, message: 'A common product-level Sprint is not recorded.', entityIds: productTeams.map(team => team.id) });
    }
    const componentTeams = productTeams.filter(team => team.less?.teamType === 'component');
    if (componentTeams.length > 0) {
      productIssues.push({
        productId: product.id,
        message: 'Component teams conflict with LeSS feature-team guidance.',
        entityIds: componentTeams.map(team => team.id),
      });
    }
    if (productTeams.length > 8 && !doc.productAreas.some(area => area.productId === product.id)) {
      productIssues.push({
        productId: product.id,
        message: 'More than eight teams are mapped without LeSS Huge Requirement Areas.',
        entityIds: productTeams.map(team => team.id),
      });
    }
  }

  for (const area of doc.productAreas) {
    const teams = doc.units.filter(unit => unit.less?.requirementAreaId === area.id);
    if (teams.length > 0 && !area.areaProductOwnerUnitId) {
      areaIssues.push({ areaId: area.id, message: 'No Area Product Owner is recorded.', entityIds: teams.map(team => team.id) });
    }
    if (teams.length > 0 && !area.areaBacklogId && !area.productBacklogId) {
      areaIssues.push({ areaId: area.id, message: 'No Area Backlog view is recorded.', entityIds: teams.map(team => team.id) });
    }
    if (teams.some(team => team.less?.productId !== area.productId)) {
      areaIssues.push({ areaId: area.id, message: 'A team maps the Requirement Area to a different product.', entityIds: teams.map(team => team.id) });
    }
    if (teams.length > 0 && (teams.length < 4 || teams.length > 8)) {
      areaIssues.push({ areaId: area.id, message: `Requirement Area has ${teams.length} teams; LeSS guidance is typically 4–8.`, entityIds: teams.map(team => team.id) });
    }
  }

  return { mappedTeamIds, unmappedTeamIds, productIssues, areaIssues };
}

export interface FrameworkComparisonRow {
  unitId: string;
  unitName: string;
  teamTopologies: string | null;
  orgTopologies: OrgTopologiesCode | null;
  unfix: string | null;
  less: string | null;
}

export function compareFrameworkMappings(doc: OrganizationDocument): FrameworkComparisonRow[] {
  const areas = new Map(doc.productAreas.map(area => [area.id, area.name]));
  const products = new Map(doc.products.map(product => [product.id, product.name]));
  return doc.units
    .filter(unit => unit.kind === 'team' || unit.kind === 'crew')
    .map(unit => ({
      unitId: unit.id,
      unitName: unit.name,
      teamTopologies: unit.teamTopologies?.type ?? null,
      orgTopologies: orgTopologiesCode(unit),
      unfix: unit.unfix?.crewType ?? null,
      less: unit.less
        ? `${unit.less.teamType} · ${areas.get(unit.less.requirementAreaId ?? '') ?? products.get(unit.less.productId) ?? unit.less.productId}`
        : null,
    }));
}

export function frameworkDiagnostics(doc: OrganizationDocument): Diagnostic[] {
  const diagnostics: Diagnostic[] = [];
  const ot = analyzeOrgTopologies(doc);
  if (ot.unmapped.length > 0) {
    diagnostics.push({
      id: 'ot-unmapped',
      level: 'info',
      entityIds: ot.unmapped.map(unit => unit.id),
      title: `${ot.unmapped.length} unit${ot.unmapped.length === 1 ? '' : 's'} not mapped in Org Topologies`,
      explanation: 'Unmapped is an explicit, valid state. Map the unit only when its skills and work mandates are supported by evidence.',
      conceptId: 'org-topologies',
    });
  }
  for (const item of ot.mapped.filter(item => item.unit.orgTopologies?.evidence.length === 0)) {
    diagnostics.push({
      id: `ot-evidence-${item.unit.id}`,
      level: 'warning',
      entityIds: [item.unit.id],
      title: `Org Topologies mapping lacks evidence: ${item.unit.name}`,
      explanation: `${item.code} has a rationale but no evidence statement.`,
      recommendation: 'Record an observed work or skills boundary that supports the placement.',
      conceptId: 'org-topologies',
    });
  }
  for (const item of ot.mapped.filter(item => {
    const mapping = item.unit.orgTopologies!;
    return Boolean(mapping.targetSkillsMandate) !== Boolean(mapping.targetWorkMandate);
  })) diagnostics.push({
    id: `ot-target-incomplete-${item.unit.id}`, level: 'warning', entityIds: [item.unit.id],
    title: `Incomplete target mapping: ${item.unit.name}`,
    explanation: 'A target cell needs both a target skills mandate and target work mandate.', conceptId: 'org-topologies',
  });

  const unfix = analyzeUnfix(doc);
  for (const id of unfix.unassignedUnitIds) {
    diagnostics.push({ id: `unfix-unassigned-${id}`, level: 'warning', entityIds: [id], title: 'unFIX unit has no Base', explanation: 'Crews and Forums live within a Base; this unit has no Base assignment.', conceptId: 'unfix' });
  }
  for (const [baseId, count] of Object.entries(unfix.governanceCrewCounts)) {
    if (count !== 1) diagnostics.push({
      id: `unfix-governance-${baseId}`, level: 'warning', entityIds: [baseId],
      title: 'Base should have exactly one Governance Crew',
      explanation: `This Base currently has ${count}.`,
      recommendation: 'Assign exactly one Crew in the Base the Governance Crew type.',
      conceptId: 'unfix',
    });
  }
  for (const forum of unfix.forums.filter(item => !doc.relations.some(relation => relation.kind === 'member-of' && relation.targetId === item.id))) diagnostics.push({
    id: `unfix-forum-empty-${forum.id}`, level: 'warning', entityIds: [forum.id], title: 'Forum has no explicit participants',
    explanation: 'A Forum is a discussion and decision space for people who mainly work in Crews; add member-of relations to show who participates.', conceptId: 'unfix',
  });
  const governanceIds = new Set(unfix.crews.filter(crew => crew.unfix?.crewType === 'governance').map(crew => crew.id));
  for (const chief of doc.units.filter(unit => unit.unfix?.role === 'chief')) {
    const linked = doc.relations.some(relation => relation.kind === 'member-of' && relation.sourceId === chief.id && governanceIds.has(relation.targetId));
    if (!linked) diagnostics.push({ id: `unfix-chief-${chief.id}`, level: 'warning', entityIds: [chief.id], title: 'Chief is not linked to a Governance Crew', explanation: 'The Chief is the Base line manager and belongs to its Governance Crew.', conceptId: 'unfix' });
  }
  for (const cycle of unfix.baseCycles) diagnostics.push({
    id: `containment-cycle-${cycle.join('-')}`, level: 'error', entityIds: cycle,
    title: 'Containment cycle detected', explanation: `Containment cannot loop: ${cycle.join(' → ')}.`, conceptId: 'unfix',
  });

  const less = analyzeLess(doc);
  for (const issue of [...less.productIssues, ...less.areaIssues]) diagnostics.push({
    id: `less-${'productId' in issue ? issue.productId : issue.areaId}-${issue.message}`,
    level: 'warning', entityIds: issue.entityIds, title: 'LeSS consistency issue', explanation: issue.message,
    conceptId: 'less',
  });
  return diagnostics;
}
