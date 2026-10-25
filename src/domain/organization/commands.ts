import type { OrganizationDocument, OrgUnit, OrgRelation, Diagnostic, Product, ProductArea, ChangeExperiment, DesignIntent } from './schema';
import { detectReportingCycles, validateDocumentRefs } from './validation';
import { analyzeConway, interactionModeOf } from './topology';
import { generateId } from '@/lib/id';
import { frameworkDiagnostics } from './frameworks';

export type StudioCommand =
  | { type: 'unit.create'; unit: OrgUnit }
  | { type: 'unit.update'; id: string; patch: Partial<OrgUnit> }
  | { type: 'unit.remove'; id: string; policy: 'cascade' | 'detach' }
  | { type: 'relation.create'; relation: OrgRelation }
  | { type: 'relation.update'; id: string; patch: Partial<OrgRelation> }
  | { type: 'relation.remove'; id: string }
  | { type: 'unit.reparent'; id: string; parentId: string | null }
  | { type: 'product.create'; product: Product }
  | { type: 'product.update'; id: string; patch: Partial<Product> }
  | { type: 'product.remove'; id: string }
  | { type: 'productArea.create'; area: ProductArea }
  | { type: 'productArea.update'; id: string; patch: Partial<ProductArea> }
  | { type: 'productArea.remove'; id: string }
  | { type: 'designIntent.update'; patch: Partial<DesignIntent> }
  | { type: 'experiment.create'; experiment: ChangeExperiment }
  | { type: 'experiment.update'; id: string; patch: Partial<ChangeExperiment> }
  | { type: 'experiment.remove'; id: string }
  | { type: 'snapshot.create'; name: string }
  | { type: 'view.positions'; view: string; positions: Record<string, { x: number; y: number }> | null };

export interface CommandResult {
  next: OrganizationDocument;
  inverse?: StudioCommand;
  warnings: Diagnostic[];
}

function now(): string {
  return new Date().toISOString();
}

export function runDiagnostics(doc: OrganizationDocument): Diagnostic[] {
  const diags: Diagnostic[] = [];
  const refErrors = validateDocumentRefs(doc);
  for (const err of refErrors) {
    diags.push({ id: generateId(), level: 'error', entityIds: [], title: 'Broken reference', explanation: err });
  }
  const cycles = detectReportingCycles(doc);
  for (const cycle of cycles) {
    diags.push({
      id: generateId(), level: 'error', entityIds: cycle,
      title: 'Reporting cycle detected',
      explanation: `Units ${cycle.join(' → ')} form a cycle. Circular reporting lines prevent clear authority.`,
      recommendation: 'Break the cycle by removing or redirecting one of the reporting relations.',
    });
  }
  diags.push(...socioTechnicalDiagnostics(doc));
  diags.push(...frameworkDiagnostics(doc));
  return diags;
}

function socioTechnicalDiagnostics(doc: OrganizationDocument): Diagnostic[] {
  const diags: Diagnostic[] = [];
  const name = (id: string) => doc.units.find(u => u.id === id)?.name ?? id;
  const report = analyzeConway(doc);

  for (const id of report.unownedServiceIds) {
    diags.push({
      id: `unowned-${id}`, level: 'warning', entityIds: [id],
      title: `Unowned service: ${name(id)}`,
      explanation: 'No team owns this service. Changes and incidents have no clear home, which tends to create queues and diffuse accountability.',
      recommendation: 'Add an `owns` relation from the team that should be accountable for it.',
      conceptId: 'team-topologies',
    });
  }
  for (const id of report.sharedServiceIds) {
    diags.push({
      id: `shared-${id}`, level: 'info', entityIds: [id],
      title: `Shared ownership: ${name(id)}`,
      explanation: 'Several teams own this service. That can be deliberate, but it requires explicit coordination rules.',
      conceptId: 'conways-law',
    });
  }
  for (const d of report.unsupported) {
    const pair = `${d.fromTeamIds.map(name).join(', ')} → ${d.toTeamIds.map(name).join(', ')}`;
    diags.push({
      id: `conway-${d.relationId}`, level: 'warning',
      entityIds: [d.fromServiceId, d.toServiceId, ...d.fromTeamIds, ...d.toTeamIds],
      title: `Dependency without team interaction: ${name(d.fromServiceId)} → ${name(d.toServiceId)}`,
      explanation: `The services depend on each other, but their owning teams (${pair}) have no defined interaction. Coordination will happen ad hoc, if at all — a Conway mismatch.`,
      recommendation: 'Define an interaction (often X-as-a-Service with a clear contract), or move ownership so one team owns both sides.',
      conceptId: 'conways-law',
    });
  }
  for (const r of doc.relations) {
    if (interactionModeOf(r) === 'collaboration' && !r.activeUntil) {
      diags.push({
        id: `collab-${r.id}`, level: 'info', entityIds: [r.sourceId, r.targetId],
        title: `Open-ended collaboration: ${name(r.sourceId)} — ${name(r.targetId)}`,
        explanation: 'Team Topologies describes collaboration as high-bandwidth and usually time-bounded. A permanent collaboration may signal a boundary in the wrong place.',
        recommendation: 'Set an end date, or evolve it into X-as-a-Service once the interface is understood.',
        conceptId: 'team-topologies',
      });
    }
  }
  return diags;
}

export function applyCommand(doc: OrganizationDocument, cmd: StudioCommand): CommandResult {
  let next = { ...doc, updatedAt: now() };

  switch (cmd.type) {
    case 'unit.create': {
      next = { ...next, units: [...next.units, cmd.unit] };
      if (cmd.unit.parentId) {
        const reportsTo: OrgRelation = {
          id: generateId(), kind: 'reports-to',
          sourceId: cmd.unit.id, targetId: cmd.unit.parentId,
          direction: 'directed',
        };
        next = { ...next, relations: [...next.relations, reportsTo] };
      }
      break;
    }
    case 'unit.update': {
      const before = next.units.find(u => u.id === cmd.id);
      next = {
        ...next,
        units: next.units.map(u => u.id === cmd.id ? { ...u, ...cmd.patch } : u),
      };
      const parentChanged = before && 'parentId' in cmd.patch && (cmd.patch.parentId ?? null) !== (before.parentId ?? null);
      if (parentChanged) {
        // Keep the reports-to relation in sync with the structural parent
        next = { ...next, relations: next.relations.filter(r => !(r.kind === 'reports-to' && r.sourceId === cmd.id)) };
        if (cmd.patch.parentId) {
          next = {
            ...next,
            relations: [...next.relations, {
              id: generateId(), kind: 'reports-to', sourceId: cmd.id, targetId: cmd.patch.parentId, direction: 'directed',
            }],
          };
        }
      }
      break;
    }
    case 'unit.remove': {
      if (cmd.policy === 'cascade') {
        const toRemove = collectSubtree(next, cmd.id);
        next = {
          ...next,
          units: next.units.filter(u => !toRemove.has(u.id)),
          relations: next.relations.filter(
            r => !toRemove.has(r.sourceId) && !toRemove.has(r.targetId)
          ),
        };
        next = removeUnitReferences(next, toRemove);
      } else {
        next = {
          ...next,
          units: next.units
            .filter(u => u.id !== cmd.id)
            .map(u => ({
              ...u,
              parentId: u.parentId === cmd.id ? null : u.parentId,
              unfix: u.unfix?.baseId === cmd.id ? { ...u.unfix, baseId: undefined } : u.unfix,
            })),
          relations: next.relations
            .filter(r => r.sourceId !== cmd.id && r.targetId !== cmd.id)
            .map(r => r),
        };
        next = removeUnitReferences(next, new Set([cmd.id]));
      }
      break;
    }
    case 'relation.create': {
      next = { ...next, relations: [...next.relations, cmd.relation] };
      break;
    }
    case 'relation.update': {
      next = {
        ...next,
        relations: next.relations.map(r => r.id === cmd.id ? { ...r, ...cmd.patch } : r),
      };
      break;
    }
    case 'relation.remove': {
      next = { ...next, relations: next.relations.filter(r => r.id !== cmd.id) };
      break;
    }
    case 'unit.reparent': {
      next = {
        ...next,
        units: next.units.map(u => u.id === cmd.id ? { ...u, parentId: cmd.parentId } : u),
        relations: next.relations.filter(
          r => !(r.kind === 'reports-to' && r.sourceId === cmd.id)
        ),
      };
      if (cmd.parentId) {
        const reportsTo: OrgRelation = {
          id: generateId(), kind: 'reports-to',
          sourceId: cmd.id, targetId: cmd.parentId,
          direction: 'directed',
        };
        next = { ...next, relations: [...next.relations, reportsTo] };
      }
      break;
    }
    case 'product.create':
      next = { ...next, products: [...next.products, cmd.product] };
      break;
    case 'product.update':
      next = { ...next, products: next.products.map(product => product.id === cmd.id ? { ...product, ...cmd.patch } : product) };
      break;
    case 'product.remove':
      next = {
        ...next,
        products: next.products.filter(product => product.id !== cmd.id),
        productAreas: next.productAreas.filter(area => area.productId !== cmd.id),
        units: next.units.map(unit => unit.less?.productId === cmd.id ? { ...unit, less: undefined } : unit),
      };
      break;
    case 'productArea.create':
      next = { ...next, productAreas: [...next.productAreas, cmd.area] };
      break;
    case 'productArea.update':
      next = { ...next, productAreas: next.productAreas.map(area => area.id === cmd.id ? { ...area, ...cmd.patch } : area) };
      break;
    case 'productArea.remove':
      next = {
        ...next,
        productAreas: next.productAreas.filter(area => area.id !== cmd.id),
        units: next.units.map(unit => unit.less?.requirementAreaId === cmd.id
          ? { ...unit, less: { ...unit.less, requirementAreaId: undefined } }
          : unit),
      };
      break;
    case 'designIntent.update':
      next = { ...next, designIntent: { ...next.designIntent, ...cmd.patch } };
      break;
    case 'experiment.create': {
      const current = next.designIntent.orgTopologies;
      next = {
        ...next,
        designIntent: {
          ...next.designIntent,
          orgTopologies: { madeStage: current?.madeStage ?? 'design', experiments: [...(current?.experiments ?? []), cmd.experiment] },
        },
      };
      break;
    }
    case 'experiment.update': {
      const current = next.designIntent.orgTopologies;
      if (!current) break;
      next = {
        ...next,
        designIntent: { ...next.designIntent, orgTopologies: { ...current, experiments: current.experiments.map(experiment => experiment.id === cmd.id ? { ...experiment, ...cmd.patch } : experiment) } },
      };
      break;
    }
    case 'experiment.remove': {
      const current = next.designIntent.orgTopologies;
      if (!current) break;
      next = {
        ...next,
        designIntent: { ...next.designIntent, orgTopologies: { ...current, experiments: current.experiments.filter(experiment => experiment.id !== cmd.id) } },
      };
      break;
    }
    case 'view.positions': {
      const viewStates = { ...next.viewStates };
      if (cmd.positions === null) delete viewStates[cmd.view];
      else viewStates[cmd.view] = { ...viewStates[cmd.view], positions: { ...viewStates[cmd.view]?.positions, ...cmd.positions } };
      next = { ...next, viewStates };
      break;
    }
    case 'snapshot.create': {
      const meta = { id: generateId(), name: cmd.name, createdAt: now() };
      next = { ...next, snapshots: [...next.snapshots, meta] };
      break;
    }
  }

  return { next, warnings: runDiagnostics(next) };
}

function collectSubtree(doc: OrganizationDocument, rootId: string): Set<string> {
  const result = new Set<string>([rootId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const unit of doc.units) {
      if (unit.parentId && result.has(unit.parentId) && !result.has(unit.id)) {
        result.add(unit.id);
        changed = true;
      }
    }
  }
  return result;
}

function removeUnitReferences(doc: OrganizationDocument, removed: Set<string>): OrganizationDocument {
  const ot = doc.designIntent.orgTopologies;
  return {
    ...doc,
    products: doc.products.map(product => removed.has(product.productOwnerUnitId ?? '')
      ? { ...product, productOwnerUnitId: undefined }
      : product),
    productAreas: doc.productAreas.map(area => removed.has(area.areaProductOwnerUnitId ?? '')
      ? { ...area, areaProductOwnerUnitId: undefined }
      : area),
    designIntent: ot ? {
      ...doc.designIntent,
      orgTopologies: {
        ...ot,
        experiments: ot.experiments.map(experiment => ({ ...experiment, unitIds: experiment.unitIds.filter(id => !removed.has(id)) })),
      },
    } : doc.designIntent,
  };
}
