import { describe, expect, it } from 'vitest';
import { ecommerceInitial } from '@/data/cases/ecommerce-checkout';
import { graphMetrics } from './graph-metrics';

describe('graphMetrics — hand-counted on the initial e-commerce design', () => {
  const m = Object.fromEntries(graphMetrics(ecommerceInitial).map(x => [x.id, x]));

  it('counts teams and distinct coordination links', () => {
    // 4 interaction pairs (Web–API, API–DB, Ops–Web, Ops–API) + 7 blocking pairs
    // (Web–UX, Web–QA, API–QA, DB–QA, API–Security, QA–Release, Release–Ops) = 11
    expect(m['teams']!.value).toBe(8);
    expect(m['coordination-links']!.value).toBe(11);
    expect(m['density']!.value).toBeCloseTo(11 / 28);
  });

  it('measures concentration as max degree ÷ mean degree', () => {
    // Backend API has 5 links; mean = 22 / 8 = 2.75
    expect(m['degree-concentration']!.value).toBeCloseTo(5 / 2.75);
  });

  it('finds broker teams and the longest blocking chain', () => {
    // UX hangs only off Web Frontend, Security only off Backend API
    expect(m['brokers']!.entityIds).toEqual(['t-web', 't-api']);
    expect(m['components']!.value).toBe(1);
    // Web → QA → Release → Operations
    expect(m['blocking-chain']!.value).toBe(3);
  });

  it('labels every metric with its origin and derivation', () => {
    for (const x of Object.values(m)) {
      expect(x.origin).toBe('computed');
      expect(x.derivation).toBeTruthy();
    }
  });
});
