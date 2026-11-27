import { descendantIds, newId, type Accountability, type Dependency, type Scenario, type Unit, type UnitKind } from './model';

/**
 * Pure edits on a scenario. Every function returns a new scenario (or the same one when the edit is refused),
 * so the store can keep undo history by reference.
 */

export function addUnit(s: Scenario, parentId: string, kind: UnitKind, name?: string): { scenario: Scenario; id: string } {
  const id = newId(kind);
  const unit: Unit = { id, kind, parentId, name: name ?? (kind === 'group' ? 'New group' : kind === 'team' ? 'New team' : 'New role'), headcount: kind === 'role' ? 1 : kind === 'team' ? 5 : 0 };
  return { scenario: { ...s, units: [...s.units, unit] }, id };
}

export function updateUnit(s: Scenario, id: string, patch: Partial<Omit<Unit, 'id' | 'parentId'>>): Scenario {
  return { ...s, units: s.units.map(u => (u.id === id ? { ...u, ...patch } : u)) };
}

/** Why a unit cannot move under `parentId`, or null when it can. */
export function moveRefusal(s: Scenario, id: string, parentId: string): string | null {
  const unit = s.units.find(u => u.id === id);
  const parent = s.units.find(u => u.id === parentId);
  if (!unit || !parent) return 'Unknown unit.';
  if (unit.parentId === null) return 'The top of the organisation cannot report to anyone.';
  if (id === parentId) return 'A unit cannot report to itself.';
  if (descendantIds(s, id).has(parentId)) return `${parent.name} reports (indirectly) to ${unit.name}; that would make a loop.`;
  if (unit.parentId === parentId) return 'Already reports there.';
  return null;
}

export function moveUnit(s: Scenario, id: string, parentId: string): Scenario {
  if (moveRefusal(s, id, parentId)) return s;
  return { ...s, units: s.units.map(u => (u.id === id ? { ...u, parentId } : u)) };
}

/** Removes a unit; its children move up to its parent; its dependencies and ownerships go with it. */
export function removeUnit(s: Scenario, id: string): Scenario {
  const unit = s.units.find(u => u.id === id);
  if (!unit || unit.parentId === null) return s;
  return {
    ...s,
    units: s.units.filter(u => u.id !== id).map(u => (u.parentId === id ? { ...u, parentId: unit.parentId } : u)),
    dependencies: s.dependencies.filter(d => d.from !== id && d.to !== id),
    accountabilities: s.accountabilities.map(a => ({ ...a, ownerIds: a.ownerIds.filter(o => o !== id) })),
  };
}

export function addDependency(s: Scenario, from: string, to: string, kind: Dependency['kind'] = 'waits-for'): { scenario: Scenario; id: string | null } {
  if (from === to) return { scenario: s, id: null };
  if (s.dependencies.some(d => d.from === from && d.to === to)) return { scenario: s, id: null };
  const id = newId('dep');
  return { scenario: { ...s, dependencies: [...s.dependencies, { id, from, to, kind }] }, id };
}

export function updateDependency(s: Scenario, id: string, patch: Partial<Omit<Dependency, 'id' | 'from' | 'to'>>): Scenario {
  return { ...s, dependencies: s.dependencies.map(d => (d.id === id ? { ...d, ...patch } : d)) };
}

export function removeDependency(s: Scenario, id: string): Scenario {
  return { ...s, dependencies: s.dependencies.filter(d => d.id !== id) };
}

export function addAccountability(s: Scenario, name: string): Scenario {
  const a: Accountability = { id: newId('acc'), name: name.trim() || 'New accountability', ownerIds: [] };
  return { ...s, accountabilities: [...s.accountabilities, a] };
}

export function renameAccountability(s: Scenario, id: string, name: string): Scenario {
  return { ...s, accountabilities: s.accountabilities.map(a => (a.id === id ? { ...a, name } : a)) };
}

export function toggleOwner(s: Scenario, accountabilityId: string, unitId: string): Scenario {
  return {
    ...s,
    accountabilities: s.accountabilities.map(a => a.id !== accountabilityId ? a : {
      ...a,
      ownerIds: a.ownerIds.includes(unitId) ? a.ownerIds.filter(o => o !== unitId) : [...a.ownerIds, unitId],
    }),
  };
}

export function removeAccountability(s: Scenario, id: string): Scenario {
  return { ...s, accountabilities: s.accountabilities.filter(a => a.id !== id) };
}
