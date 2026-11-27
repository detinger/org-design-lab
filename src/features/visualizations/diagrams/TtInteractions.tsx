import React from 'react';
import { GraphView, useGraphLayout } from '@/ui/figure/graph/GraphView';
import { TT, TT_GRAPH, type TtTeam } from '@/ui/figure/graph/graphDefs';
import { useWalkthrough, useWidth, WalkControls } from '@/ui/figure/walkthrough';
import { Swatch } from '@/ui/figure/FigureCard';

const TYPE_CLASS: Record<TtTeam['type'], string> = { stream: 'dgm-t-stream', platform: 'dgm-t-platform', enabling: 'dgm-t-enabling', subsystem: 'dgm-t-subsystem' };
/** Step at which a team or interaction appears (1-based). */
const stepOf = (id: string) => TT.steps.findIndex(s => s.teams.includes(id) || s.links.includes(id)) + 1;

/** The four Team Topologies team types and three interaction modes, built up one idea at a time. */
export function TtInteractions() {
  const [box, width] = useWidth<HTMLDivElement>();
  const layout = useGraphLayout(TT_GRAPH, width);
  const walk = useWalkthrough(TT.steps.length, { interval: 2200, intro: 1400 });
  const team = (id: string) => TT.teams.find(t => t.id === id)!;

  return (
    <div ref={walk.hostRef}>
      <div ref={box} className="dgm-scroll">
        {layout && (
          <GraphView
            layout={layout}
            label={`Team Topologies interactions: ${TT.links.map(l => `${team(l.from).name} to ${team(l.to).name}, ${l.label}`).join('; ')}.`}
            nodeClass={id => `${TYPE_CLASS[team(id).type]}${walk.has(stepOf(id)) ? '' : ' is-off'}${walk.walking && stepOf(id) === walk.shown ? ' is-new' : ''}`}
            edgeClass={id => `tt-${TT.links.find(l => l.id === id)!.mode}${walk.has(stepOf(id)) ? '' : ' is-off'}`}
            renderNode={id => (
              <span className="dgm-node-text">
                <strong>{team(id).name}</strong>
                <span>{team(id).purpose}</span>
              </span>
            )}
          />
        )}
      </div>
      <ul className="dgm-legend" aria-label="Legend">
        <li><Swatch className="dgm-t-stream" /> Stream-aligned</li>
        <li><Swatch className="dgm-t-platform" /> Platform</li>
        <li><Swatch className="dgm-t-enabling" /> Enabling</li>
        <li><Swatch className="dgm-t-subsystem" /> Complicated subsystem</li>
        <li><svg width="26" height="8" aria-hidden="true"><line x1="0" y1="4" x2="26" y2="4" stroke="var(--org-platform)" strokeWidth="2.5" /></svg>X-as-a-Service</li>
        <li><svg width="26" height="8" aria-hidden="true"><line x1="0" y1="4" x2="26" y2="4" stroke="var(--org-enabling)" strokeWidth="2.5" strokeDasharray="2 6" strokeLinecap="round" /></svg>Facilitating</li>
        <li><svg width="26" height="8" aria-hidden="true"><line x1="0" y1="4" x2="26" y2="4" stroke="var(--org-complicated-subsystem)" strokeWidth="2.5" strokeDasharray="10 6" /></svg>Collaboration</li>
      </ul>
      <WalkControls
        walk={walk}
        captions={TT.steps.map(s => s.caption)}
        summary="Four team types reduce the load on the teams that own customer flow; the interaction mode says how two teams work together — and it is expected to change over time."
      />
    </div>
  );
}

export default TtInteractions;
