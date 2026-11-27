import { describe, expect, it } from 'vitest';
import { computeFlow } from './BottleneckExplorer';

const caps = { analysis: 6, development: 5, testing: 3, release: 8 };

describe('bottleneck explorer flow model', () => {
  it('the slowest stage is the constraint and sets throughput', () => {
    const { throughput, bindingId, stages } = computeFlow(4, caps);
    expect(bindingId).toBe('testing');
    expect(throughput).toBe(3);
    expect(stages.find(s => s.id === 'testing')!.queueGrowth).toBe(1);
    expect(stages.filter(s => s.queueGrowth > 0).map(s => s.id)).toEqual(['testing']);
  });

  it('names the slowest stage even when an upstream stage queues first', () => {
    // Development (4) queues first, but Testing (3) is what limits throughput
    const { bindingId, throughput } = computeFlow(5, { analysis: 6, development: 4, testing: 3, release: 8 });
    expect(bindingId).toBe('testing');
    expect(throughput).toBe(3);
  });

  it('adding capacity at a non-constraint does not raise throughput', () => {
    expect(computeFlow(4, { ...caps, release: 12 }).throughput).toBe(3);
    expect(computeFlow(4, { ...caps, development: 10 }).throughput).toBe(3);
  });

  it('doubling a constrained development stage moves the constraint to testing', () => {
    const slowDev = { ...caps, development: 2 };
    expect(computeFlow(4, slowDev)).toMatchObject({ bindingId: 'development', throughput: 2 });
    expect(computeFlow(4, { ...slowDev, development: 4 })).toMatchObject({ bindingId: 'testing', throughput: 3 });
  });

  it('when every stage keeps up, demand is the limit', () => {
    const { bindingId, throughput } = computeFlow(2, caps);
    expect(bindingId).toBe('demand');
    expect(throughput).toBe(2);
  });
});
