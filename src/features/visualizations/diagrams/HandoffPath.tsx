import React, { useState } from 'react';
import { GraphView, useGraphLayout } from '@/ui/figure/graph/GraphView';
import { HANDOFF, HANDOFF_GRAPH, handoffTotals, type HandoffMode, type HandoffStop } from '@/ui/figure/graph/graphDefs';
import { useWalkthrough, useWidth, WalkControls } from '@/ui/figure/walkthrough';
import { fmt } from '@/ui/figure/charts';

const KIND_CLASS: Record<HandoffStop['kind'], string> = {
  request: 'dgm-t-system', live: 'dgm-t-system', component: 'dgm-t-component',
  stream: 'dgm-t-stream', platform: 'dgm-t-platform', subsystem: 'dgm-t-subsystem',
};

const MODE_LABEL: Record<HandoffMode, string> = { component: 'Component teams', stream: 'Stream-aligned team' };

/** The stops revealed at each walkthrough step (step 0 = the request). Service providers appear with the team that uses them. */
const PATH: Record<HandoffMode, string[][]> = {
  component: [['req'], ['ux'], ['web'], ['api'], ['db'], ['qa'], ['rel'], ['live']],
  stream: [['req'], ['team', 'plat', 'sec'], ['live']],
};

function captions(mode: HandoffMode): string[] {
  const { stops } = HANDOFF[mode];
  const t = handoffTotals(mode);
  return PATH[mode].slice(1).map(ids => {
    const s = stops.find(x => x.id === ids[0])!;
    if (s.kind === 'live') return `Live after ${fmt(t.lead)} working days — ${fmt(t.wait)} of them spent waiting.`;
    const services = ids.slice(1).map(id => stops.find(x => x.id === id)!.name);
    return `${s.name}: ${s.does.toLowerCase()}${s.waitDays > 0 ? ` after waiting ${fmt(s.waitDays)} day${s.waitDays === 1 ? '' : 's'}` : ''}${services.length ? `, using ${services.join(' and ')} without a hand-off` : ''}.`;
  });
}

/**
 * How one checkout change travels through the organisation: component teams (every layer is a queue)
 * versus a stream-aligned team that consumes platform and specialist services.
 */
export function HandoffPath() {
  const [mode, setMode] = useState<HandoffMode>('component');
  const [box, width] = useWidth<HTMLDivElement>();
  const layout = useGraphLayout(HANDOFF_GRAPH[mode], width);
  const { stops, links } = HANDOFF[mode];
  const walk = useWalkthrough(PATH[mode].length - 1, { interval: 1500, intro: 650 });
  const totals = handoffTotals(mode);
  const pathIndex = (id: string) => PATH[mode].findIndex(ids => ids.includes(id));
  const reached = (id: string) => pathIndex(id) === 0 || walk.has(pathIndex(id));
  const stop = (id: string) => stops.find(s => s.id === id)!;

  return (
    <div ref={walk.hostRef}>
      <div className="dgm-view-bar">
        <div className="dgm-view-toggle" role="group" aria-label="Organisation">
          {(['component', 'stream'] as const).map(m => (
            <button key={m} type="button" aria-pressed={mode === m} onClick={() => { setMode(m); walk.reset(); }}>{MODE_LABEL[m]}</button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }} aria-live="polite">
          <span className="dgm-stat"><b>{totals.handoffs}</b> hand-off{totals.handoffs === 1 ? '' : 's'}</span>
          <span className="dgm-stat"><b>{fmt(totals.work)}</b> days of work</span>
          <span className="dgm-stat"><b>{fmt(totals.wait)}</b> days waiting</span>
        </div>
      </div>
      <div ref={box} className="dgm-scroll">
        {layout && (
          <GraphView
            layout={layout}
            label={`${MODE_LABEL[mode]}: ${stops.map(s => s.name).join(' then ')}.`}
            nodeClass={id => `${KIND_CLASS[stop(id).kind]}${reached(id) ? '' : ' is-off'}${walk.walking && pathIndex(id) === walk.shown && walk.shown > 0 ? ' is-new' : ''}`}
            edgeClass={id => {
              const l = links.find(x => x.id === id)!;
              const kind = l.kind === 'handoff' && mode === 'component' ? 'is-problem' : l.kind === 'service' ? 'is-fix' : '';
              return `${kind}${reached(l.to) && reached(l.from) ? '' : ' is-off'}`;
            }}
            renderNode={id => {
              const s = stop(id);
              return (
                <span className="dgm-node-text">
                  <strong>{s.name}</strong>
                  {s.kind !== 'request' && s.kind !== 'live' && (
                    <span>{s.waitDays > 0 ? `waits ${fmt(s.waitDays)} d · ` : ''}{s.workDays > 0 ? `works ${fmt(s.workDays)} d` : 'self-service'}</span>
                  )}
                </span>
              );
            }}
          />
        )}
      </div>
      <WalkControls
        walk={walk}
        captions={captions(mode)}
        summary={mode === 'component'
          ? `${totals.teams} teams touch one change. About ${fmt(totals.work)} days of work take ${fmt(totals.lead)} days, because each hand-off is a queue.`
          : `One team does the work and consumes the platform and the specialist as services: ${fmt(totals.lead)} days, with the same specialist expertise kept.`}
      />
    </div>
  );
}

export default HandoffPath;
