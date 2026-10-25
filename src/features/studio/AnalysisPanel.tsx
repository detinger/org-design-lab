import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Callout } from '@/components/ui/Callout';
import type { OrganizationDocument } from '@/domain/organization/schema';
import { analyzeConway, analyzeValueStreams } from '@/domain/organization/topology';
import { graphMetrics } from '@/domain/organization/graph-metrics';
import {
  assessCognitiveLoad, DEFAULT_LOAD_THRESHOLD, DEFAULT_LOAD_WEIGHTS, LOAD_FACTORS,
  type LoadWeights,
} from '@/domain/organization/cognitive-load';
import styles from './Studio.module.css';

interface Props {
  doc: OrganizationDocument;
  onSelect: (id: string) => void;
}

export function AnalysisPanel({ doc, onSelect }: Props) {
  const [weights, setWeights] = useState<LoadWeights>(DEFAULT_LOAD_WEIGHTS);
  const [threshold, setThreshold] = useState(DEFAULT_LOAD_THRESHOLD);
  const [showAssumptions, setShowAssumptions] = useState(false);

  const conway = useMemo(() => analyzeConway(doc), [doc]);
  const streams = useMemo(() => analyzeValueStreams(doc), [doc]);
  const loads = useMemo(() => assessCognitiveLoad(doc, weights, threshold), [doc, weights, threshold]);
  const metrics = useMemo(() => graphMetrics(doc), [doc]);
  const name = (id: string) => doc.units.find(u => u.id === id)?.name ?? id;

  const UnitLink = ({ id }: { id: string }) => (
    <button type="button" className={styles.linkButton} onClick={() => onSelect(id)}>{name(id)}</button>
  );

  return (
    <div className={styles.analysis}>
      {/* ── Conway alignment ─────────────────────────────── */}
      <section>
        <h3 className={styles.panelHeading}>Team ↔ architecture alignment</h3>
        {conway.serviceCount === 0 ? (
          <p className={styles.muted}>
            No services modelled yet. Add units of kind <em>Service</em>, connect them with <code>depends-on</code>, and
            give each an owning team with <code>owns</code>.
          </p>
        ) : (
          <>
            <div className={styles.metricRow}>
              <span className={styles.metricValue}>
                {conway.congruence === null ? '—' : `${Math.round(conway.congruence * 100)}%`}
              </span>
              <span className={styles.muted}>
                of {conway.crossTeamDependencies.length} cross-team service dependencies are backed by a team interaction
                (socio-technical congruence).
              </span>
            </div>
            {conway.unsupported.length > 0 && (
              <ul className={styles.issueList}>
                {conway.unsupported.map(d => (
                  <li key={d.relationId}>
                    <button type="button" className={styles.linkButton} onClick={() => onSelect(d.relationId)}>
                      {name(d.fromServiceId)} → {name(d.toServiceId)}
                    </button>
                    <span className={styles.muted}> — {d.fromTeamIds.map(name).join(', ')} and {d.toTeamIds.map(name).join(', ')} have no interaction</span>
                  </li>
                ))}
              </ul>
            )}
            {conway.unownedServiceIds.length > 0 && (
              <p className={styles.small}>
                <Badge variant="error">Unowned</Badge>{' '}
                {conway.unownedServiceIds.map((id, i) => <React.Fragment key={id}>{i > 0 && ', '}<UnitLink id={id} /></React.Fragment>)}
              </p>
            )}
            {conway.sharedServiceIds.length > 0 && (
              <p className={styles.small}>
                <Badge variant="warning">Shared</Badge>{' '}
                {conway.sharedServiceIds.map((id, i) => <React.Fragment key={id}>{i > 0 && ', '}<UnitLink id={id} /></React.Fragment>)}
              </p>
            )}
            <p className={styles.small}>
              Read with <Link to="/encyclopedia/conways-law">Conway's law</Link>: congruence is a structural indicator, not
              a measure of how well teams actually communicate.
            </p>
          </>
        )}
      </section>

      {/* ── Value stream hand-offs ───────────────────────── */}
      <section>
        <h3 className={styles.panelHeading}>Value stream hand-offs</h3>
        {streams.length === 0 ? (
          <p className={styles.muted}>This model defines no value streams with services.</p>
        ) : (
          <table className={styles.dataTable}>
            <thead><tr><th scope="col">Stream</th><th scope="col">Teams involved</th><th scope="col">Hand-offs</th></tr></thead>
            <tbody>
              {streams.map(s => (
                <tr key={s.valueStreamId}>
                  <td>{s.name}</td>
                  <td className={styles.small}>
                    {s.teamIds.map((id, i) => <React.Fragment key={id}>{i > 0 && ', '}<UnitLink id={id} /></React.Fragment>)}
                    {s.unownedServiceIds.length > 0 && <> · <Badge variant="error">{s.unownedServiceIds.length} unowned</Badge></>}
                  </td>
                  <td className={styles.num}>{s.handoffs}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className={styles.small}>
          Teams involved = owners of the stream's services plus every team they wait for (team → team <code>depends-on</code>,
          followed transitively). X-as-a-Service and facilitating are not counted as hand-offs.
        </p>
      </section>

      {/* ── Graph metrics ────────────────────────────────── */}
      <section>
        <h3 className={styles.panelHeading}>Team coordination graph</h3>
        <table className={styles.dataTable}>
          <thead><tr><th scope="col">Metric</th><th scope="col">Value</th><th scope="col">Origin</th></tr></thead>
          <tbody>
            {metrics.map(m => (
              <tr key={m.id} title={m.derivation}>
                <td>
                  {m.label}
                  <div className={styles.small}>{m.derivation}</div>
                  {m.entityIds && m.entityIds.length > 0 && (
                    <div className={styles.small}>
                      {m.entityIds.map((id, i) => <React.Fragment key={id}>{i > 0 && ', '}<UnitLink id={id} /></React.Fragment>)}
                    </div>
                  )}
                </td>
                <td className={styles.num}>{m.unit === 'ratio' ? m.value.toFixed(2) : m.value}</td>
                <td><Badge variant="default">{m.origin}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className={styles.small}>
          High connectivity or broker positions are not automatically bad — a platform or a specialist team is often
          central by design. Use them to ask where coordination concentrates, not to score the organization.
        </p>
      </section>

      {/* ── Cognitive load proxy ─────────────────────────── */}
      <section>
        <h3 className={styles.panelHeading}>Cognitive load proxy</h3>
        <Callout variant="warning" title="Teaching proxy, not a measurement">
          Scores add up visible model counts with weights you can change. They do not measure anyone's actual cognitive
          load and never use headcount.
        </Callout>
        {loads.length === 0 ? (
          <p className={styles.muted}>No teams in this model.</p>
        ) : (
          <table className={styles.dataTable}>
            <thead><tr><th scope="col">Team</th><th scope="col">Score</th><th scope="col">Status</th><th scope="col">Largest factor</th></tr></thead>
            <tbody>
              {loads.map(l => (
                <tr key={l.teamId}>
                  <td><UnitLink id={l.teamId} /></td>
                  <td className={styles.num}>{l.score}</td>
                  <td>
                    {l.status === 'over' && <Badge variant="error">Over</Badge>}
                    {l.status === 'borderline' && <Badge variant="warning">Sensitive</Badge>}
                    {l.status === 'under' && <Badge variant="success">Under</Badge>}
                  </td>
                  <td className={styles.small}>{LOAD_FACTORS.find(f => f.id === l.topFactor)?.label ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <p className={styles.small}>
          <strong>Over</strong>/<strong>Under</strong>: the result holds even if all weights change by ±25%.{' '}
          <strong>Sensitive</strong>: the verdict flips within that range — it depends on your assumptions.
        </p>

        <button type="button" className={styles.linkButton} onClick={() => setShowAssumptions(v => !v)} aria-expanded={showAssumptions}>
          {showAssumptions ? 'Hide' : 'Show'} assumptions and weights
        </button>
        {showAssumptions && (
          <div className={styles.weights}>
            {LOAD_FACTORS.map(f => (
              <label key={f.id} className={styles.weightRow}>
                <span>
                  <span className={styles.weightLabel}>{f.label}</span>
                  <span className={styles.small}>{f.explanation}</span>
                </span>
                <input
                  type="range" min={0} max={3} step={0.5}
                  value={weights[f.id]}
                  onChange={e => setWeights(w => ({ ...w, [f.id]: Number(e.target.value) }))}
                  aria-label={`Weight for ${f.label}`}
                />
                <span className={styles.num}>×{weights[f.id]}</span>
              </label>
            ))}
            <label className={styles.weightRow}>
              <span className={styles.weightLabel}>Threshold</span>
              <input type="range" min={2} max={30} step={1} value={threshold} onChange={e => setThreshold(Number(e.target.value))} aria-label="Load threshold" />
              <span className={styles.num}>{threshold}</span>
            </label>
            <button
              type="button" className={styles.linkButton}
              onClick={() => { setWeights(DEFAULT_LOAD_WEIGHTS); setThreshold(DEFAULT_LOAD_THRESHOLD); }}
            >
              Reset to defaults
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
