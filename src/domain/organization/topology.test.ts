import { describe, expect, it } from 'vitest';
import { ecommerceInitial, ecommerceTarget } from '@/data/cases/ecommerce-checkout';
import { applyCommand } from './commands';
import { assessCognitiveLoad, DEFAULT_LOAD_WEIGHTS } from './cognitive-load';
import { analyzeConway, analyzeValueStreams, serviceOwners } from './topology';
import { parseOrganizationDocument, validateDocumentRefs } from './validation';

const flow = (doc: typeof ecommerceInitial, id: string) =>
  analyzeValueStreams(doc).find(v => v.valueStreamId === id)!;

describe('e-commerce case documents', () => {
  it.each([ecommerceInitial, ecommerceTarget])('$id is schema-valid with resolvable references', doc => {
    expect(() => parseOrganizationDocument(doc)).not.toThrow();
    expect(validateDocumentRefs(doc)).toEqual([]);
  });

  it('exported JSON preserves relations, team types and service ownership', () => {
    const roundTripped = parseOrganizationDocument(JSON.parse(JSON.stringify(ecommerceTarget)));
    expect(roundTripped.relations).toEqual(ecommerceTarget.relations);
    expect(roundTripped.units.find(u => u.id === 't-paysec')?.teamTopologies?.type).toBe('complicated-subsystem');
    expect(serviceOwners(roundTripped)).toEqual(serviceOwners(ecommerceTarget));
  });
});

describe('analyzeConway', () => {
  it('finds the unsupported API → Security dependency in the initial design', () => {
    const report = analyzeConway(ecommerceInitial);
    expect(report.unownedServiceIds).toEqual([]);
    expect(report.crossTeamDependencies).toHaveLength(6);
    expect(report.unsupported.map(d => [d.fromServiceId, d.toServiceId])).toEqual([
      ['s-payment-adapter', 's-tokenization'],
    ]);
    expect(report.congruence).toBeCloseTo(5 / 6);
  });

  it('reports full congruence for the reference redesign', () => {
    const report = analyzeConway(ecommerceTarget);
    expect(report.crossTeamDependencies).toHaveLength(2);
    expect(report.congruence).toBe(1);
  });

  it('reacts to model edits: removing an owner makes a service unowned', () => {
    const owns = ecommerceInitial.relations.find(r => r.kind === 'owns' && r.targetId === 's-tokenization')!;
    const { next } = applyCommand(ecommerceInitial, { type: 'relation.remove', id: owns.id });
    expect(analyzeConway(next).unownedServiceIds).toEqual(['s-tokenization']);
  });
});

describe('analyzeValueStreams', () => {
  it('counts every team on the blocking delivery path', () => {
    const saved = flow(ecommerceInitial, 'vs-saved-address');
    expect(new Set(saved.teamIds)).toEqual(new Set(['t-web', 't-api', 't-db', 't-ux', 't-qa', 't-sec', 't-release', 't-ops']));
    expect(saved.handoffs).toBe(7);
  });

  it('does not count X-as-a-Service providers as hand-offs', () => {
    expect(flow(ecommerceTarget, 'vs-saved-address').handoffs).toBe(1);
    expect(flow(ecommerceTarget, 'vs-pay-by-card').handoffs).toBe(1);
  });
});

describe('assessCognitiveLoad', () => {
  it('is a transparent sum of weighted factors', () => {
    const api = assessCognitiveLoad(ecommerceInitial).find(t => t.teamId === 't-api')!;
    // 4 services, 4 domains, 2 blocking deps, 0 gated, 2 collaborations, 0 consumers
    expect(api.factors).toMatchObject({ ownedServices: 4, domains: 4, blockingDependencies: 2, collaborations: 2 });
    expect(api.score).toBe(4 * 1 + 4 * 2 + 2 * 1 + 2 * 1.5);
    expect(api.status).toBe('over');
  });

  it('flags results that depend on the chosen weights as borderline', () => {
    const weights = { ...DEFAULT_LOAD_WEIGHTS };
    const loads = assessCognitiveLoad(ecommerceInitial, weights, 17);
    expect(loads.find(t => t.teamId === 't-api')!.status).toBe('borderline');
  });

  it('never uses headcount', () => {
    const bigger = {
      ...ecommerceInitial,
      units: ecommerceInitial.units.map(u => (u.id === 't-api' ? { ...u, headcount: 400 } : u)),
    };
    const score = (d: typeof ecommerceInitial) => assessCognitiveLoad(d).find(t => t.teamId === 't-api')!.score;
    expect(score(bigger)).toBe(score(ecommerceInitial));
  });
});
