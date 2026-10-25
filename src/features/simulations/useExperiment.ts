import { useCallback, useEffect, useRef, useState } from 'react';
import { runExperiment, type ExperimentReport } from '@/domain/simulation/experiment';
import type { SimulationConfig } from '@/domain/simulation/schema';
import type { WorkerMessage, WorkerRequest } from '@/domain/simulation/simulation.worker';

export type ExperimentStatus =
  | { state: 'idle' }
  | { state: 'running'; done: number; total: number }
  | { state: 'done'; report: ExperimentReport }
  | { state: 'cancelled' }
  | { state: 'error'; message: string };

/** Runs paired experiments off the main thread; cancelling terminates the worker. */
export function useExperiment() {
  const [status, setStatus] = useState<ExperimentStatus>({ state: 'idle' });
  const workerRef = useRef<Worker | null>(null);

  const stop = useCallback(() => {
    workerRef.current?.terminate();
    workerRef.current = null;
  }, []);

  useEffect(() => stop, [stop]);

  const run = useCallback((baseline: SimulationConfig, variant: SimulationConfig, seeds: number[]) => {
    stop();
    setStatus({ state: 'running', done: 0, total: seeds.length });

    if (typeof Worker === 'undefined') {
      try {
        setStatus({ state: 'done', report: runExperiment(baseline, variant, seeds) });
      } catch (e) {
        setStatus({ state: 'error', message: e instanceof Error ? e.message : String(e) });
      }
      return;
    }

    const worker = new Worker(new URL('../../domain/simulation/simulation.worker.ts', import.meta.url), { type: 'module' });
    workerRef.current = worker;
    worker.onmessage = (e: MessageEvent<WorkerMessage>) => {
      const msg = e.data;
      if (msg.type === 'progress') setStatus({ state: 'running', done: msg.done, total: msg.total });
      else {
        setStatus(msg.type === 'done' ? { state: 'done', report: msg.report } : { state: 'error', message: msg.message });
        stop();
      }
    };
    worker.onerror = e => { setStatus({ state: 'error', message: e.message }); stop(); };
    worker.postMessage({ baseline, variant, seeds } satisfies WorkerRequest);
  }, [stop]);

  const cancel = useCallback(() => {
    stop();
    setStatus({ state: 'cancelled' });
  }, [stop]);

  return { status, run, cancel };
}
