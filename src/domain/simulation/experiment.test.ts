import { describe, expect, it } from 'vitest';
import { ecommerceInitial, ecommerceTarget } from '@/data/cases/ecommerce-checkout';
import { bindingStage, diffConfigs, runExperiment, seedsFrom } from './experiment';
import {
  AI_DEFAULT, aiConfig, pipelineConfig, TOC_DEFAULT, VALUE_STREAM_DEFAULT, valueStreamConfig, valueStreamPath,
  type PipelineParams,
} from './scenarios';

const withStage = (p: PipelineParams, id: string, patch: Partial<PipelineParams['stages'][number]>): PipelineParams =>
  ({ ...p, stages: p.stages.map(s => (s.id === id ? { ...s, ...patch } : s)) });

const delta = (r: ReturnType<typeof runExperiment>, key: string) => r.summary.find(s => s.key === key)!.deltaMedian;

describe('A/B experiments', () => {
  const baseline = pipelineConfig('toc', TOC_DEFAULT, []);

  it('reproduces exactly with the same seeds (seed 12345, run twice)', () => {
    const variant = pipelineConfig('toc', withStage(TOC_DEFAULT, 'test', { capacity: 2 }), []);
    const a = runExperiment(baseline, variant, [12345]);
    const b = runExperiment(baseline, variant, [12345]);
    expect(a.runs).toEqual(b.runs);
    expect(a.summary).toEqual(b.summary);
  });

  it('names exactly the changed parameters', () => {
    const variant = pipelineConfig('toc', withStage(TOC_DEFAULT, 'dev', { capacity: 6 }), []);
    expect(diffConfigs(baseline, variant)).toEqual([{ path: 'stages[dev].capacity', baseline: 4, variant: 6 }]);
  });

  it('testing is the binding constraint in the baseline', () => {
    const r = runExperiment(baseline, baseline, [12345]);
    expect(bindingStage(r.runs.map(x => x.baseline))?.unitId).toBe('test');
  });

  it('adding capacity at a NON-bottleneck is not rewarded with throughput', () => {
    const variant = pipelineConfig('toc', withStage(TOC_DEFAULT, 'dev', { capacity: 8 }), []);
    const r = runExperiment(baseline, variant, seedsFrom(12345, 5));
    expect(Math.abs(delta(r, 'throughputPerDay'))).toBeLessThan(0.1);
  });

  it('adding capacity at the bottleneck raises throughput to the demand rate', () => {
    const variant = pipelineConfig('toc', withStage(TOC_DEFAULT, 'test', { capacity: 2 }), []);
    const r = runExperiment(baseline, variant, seedsFrom(12345, 5));
    expect(delta(r, 'throughputPerDay')).toBeGreaterThan(0.2);
    expect(r.summary.find(s => s.key === 'throughputPerDay')!.variantMedian).toBeCloseTo(3, 0);
  });
});

describe('AI bottleneck migration', () => {
  it('faster coding moves the constraint downstream instead of scaling throughput proportionally', () => {
    const base = aiConfig('ai', AI_DEFAULT);
    const fast = aiConfig('ai', { ...AI_DEFAULT, codingSpeedup: 0.5 });
    const r = runExperiment(base, fast, seedsFrom(12345, 3));
    expect(bindingStage(r.runs.map(x => x.baseline))?.unitId).toBe('dev');
    expect(bindingStage(r.runs.map(x => x.variant))?.unitId).not.toBe('dev');
    const tp = r.summary.find(s => s.key === 'throughputPerDay')!;
    // capacity of coding doubles, throughput rises far less than 2×
    expect(tp.variantMedian / tp.baselineMedian).toBeLessThan(1.4);
  });

  it('slower review of AI-generated code makes review the constraint', () => {
    const r = runExperiment(aiConfig('ai', AI_DEFAULT), aiConfig('ai', { ...AI_DEFAULT, codingSpeedup: 0.5, reviewTimeChange: 0.3 }), [12345]);
    expect(bindingStage([r.runs[0]!.variant])?.unitId).toBe('review');
  });
});

describe('value stream from the organization model', () => {
  it('keeps total work per change identical across designs', () => {
    const a = valueStreamPath(ecommerceInitial, 'vs-saved-address', VALUE_STREAM_DEFAULT);
    const b = valueStreamPath(ecommerceTarget, 'vs-saved-address', VALUE_STREAM_DEFAULT);
    expect(a.teams).toHaveLength(8);
    expect(b.teams).toHaveLength(2);
    expect(a.totalWorkHours).toBe(38);
    expect(b.totalWorkHours).toBe(38);
  });

  it('with no hand-off delay, fewer teams is not automatically faster', () => {
    const p = { ...VALUE_STREAM_DEFAULT, handoffDelayHours: 0 };
    const r = runExperiment(
      valueStreamConfig(ecommerceInitial, 'vs-saved-address', p),
      valueStreamConfig(ecommerceTarget, 'vs-saved-address', p),
      seedsFrom(12345, 3),
    );
    // No hidden framework bonus: without hand-off cost the redesign is not faster — here it is
    // slower, because Customer Account now queues larger work items.
    expect(delta(r, 'leadTimeMean')).toBeGreaterThan(0);
  });

  it('with hand-off delays, the redesign shortens lead time by roughly the removed waiting', () => {
    const r = runExperiment(
      valueStreamConfig(ecommerceInitial, 'vs-saved-address', VALUE_STREAM_DEFAULT),
      valueStreamConfig(ecommerceTarget, 'vs-saved-address', VALUE_STREAM_DEFAULT),
      seedsFrom(12345, 3),
    );
    expect(delta(r, 'leadTimeMean')).toBeLessThan(-40);
  });
});
