/// <reference lib="webworker" />
import { runPair, summarize, type PairedRun } from './experiment';
import type { SimulationConfig } from './schema';

export interface WorkerRequest {
  baseline: SimulationConfig;
  variant: SimulationConfig;
  seeds: number[];
}

export type WorkerMessage =
  | { type: 'progress'; done: number; total: number }
  | { type: 'done'; report: ReturnType<typeof summarize> }
  | { type: 'error'; message: string };

self.onmessage = (e: MessageEvent<WorkerRequest>) => {
  const { baseline, variant, seeds } = e.data;
  try {
    const runs: PairedRun[] = [];
    for (const seed of seeds) {
      runs.push(runPair(baseline, variant, seed));
      self.postMessage({ type: 'progress', done: runs.length, total: seeds.length } satisfies WorkerMessage);
    }
    self.postMessage({ type: 'done', report: summarize(baseline, variant, runs) } satisfies WorkerMessage);
  } catch (err) {
    self.postMessage({ type: 'error', message: err instanceof Error ? err.message : String(err) } satisfies WorkerMessage);
  }
};
