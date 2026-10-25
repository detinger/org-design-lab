import type { OrganizationDocument, OrgUnit } from '@/domain/organization/schema';
import { caseDocument, rel, reportingLines, service, unit } from './builders';

// ─── C12: classify and connect four team types ──────────────────────────────

const c12Units: OrgUnit[] = [
  unit('c12-org', 'organization', 'Foodly Technology (fictional)'),
  unit('c12-mobile', 'team', 'Mobile Ordering', {
    parentId: 'c12-org', headcount: 8,
    mission: 'Owns the customer ordering journey in the mobile app end to end — discovery, basket, payment hand-off and order tracking.',
  }),
  unit('c12-devplat', 'team', 'Developer Platform', {
    parentId: 'c12-org', headcount: 7,
    mission: 'Provides self-service build pipelines, environments and observability that other teams use without filing tickets.',
  }),
  unit('c12-a11y', 'team', 'Accessibility Guild Team', {
    parentId: 'c12-org', headcount: 3,
    mission: 'Spends 6–8 weeks with one product team at a time to build accessibility testing and design skills, then moves on.',
  }),
  unit('c12-ranking', 'team', 'Search Ranking', {
    parentId: 'c12-org', headcount: 5,
    mission: 'Builds the restaurant-ranking model; requires machine-learning specialists that other teams do not have.',
  }),
  service('c12-s-app', 'Ordering App', 'ordering'),
  service('c12-s-pipeline', 'Build Pipeline', 'delivery-platform'),
  service('c12-s-ranking', 'Ranking Engine', 'ranking'),
];

export const c12Starter: OrganizationDocument = caseDocument({
  id: 'challenge-c12-starter-v1',
  name: 'C12 — Classify and connect four team types',
  description: 'Four teams with written missions. Classify each with a Team Topologies type and connect them with appropriate interaction modes.',
  units: c12Units,
  relations: [
    ...reportingLines(c12Units),
    rel('owns', 'c12-mobile', 'c12-s-app'),
    rel('owns', 'c12-devplat', 'c12-s-pipeline'),
    rel('owns', 'c12-ranking', 'c12-s-ranking'),
    rel('depends-on', 'c12-s-app', 'c12-s-pipeline'),
    rel('depends-on', 'c12-s-app', 'c12-s-ranking'),
  ],
});

const typed = (u: OrgUnit, type: NonNullable<OrgUnit['teamTopologies']>['type'], justification: string): OrgUnit =>
  ({ ...u, teamTopologies: { type, justification } });

export const c12Reference: OrganizationDocument = {
  ...c12Starter,
  id: 'challenge-c12-reference-v1',
  name: 'C12 — reference answer',
  units: c12Starter.units.map(u => {
    switch (u.id) {
      case 'c12-mobile': return typed(u, 'stream-aligned', 'Owns a customer journey end to end.');
      case 'c12-devplat': return typed(u, 'platform', 'Internal self-service product consumed by other teams.');
      case 'c12-a11y': return typed(u, 'enabling', 'Time-boxed capability building, then moves on.');
      case 'c12-ranking': return typed(u, 'complicated-subsystem', 'Scarce ML expertise the stream team cannot absorb.');
      default: return u;
    }
  }),
  relations: [
    ...c12Starter.relations,
    rel('provides-service', 'c12-devplat', 'c12-mobile', { context: 'Self-service pipeline' }),
    rel('facilitates', 'c12-a11y', 'c12-mobile', { context: 'Accessibility testing', activeUntil: '2027-02-28' }),
    rel('provides-service', 'c12-ranking', 'c12-mobile', { context: 'Ranking API' }),
  ],
};

// ─── C13: replace permanent collaboration with X-as-a-Service ────────────────

const c13Units: OrgUnit[] = [
  unit('c13-org', 'organization', 'Insurely IT (fictional)'),
  unit('c13-platform', 'team', 'Cloud Platform', {
    parentId: 'c13-org', headcount: 8,
    mission: 'Runs the Kubernetes platform and database service.',
    teamTopologies: { type: 'platform' },
  }),
  unit('c13-claims', 'team', 'Claims', {
    parentId: 'c13-org', headcount: 7, mission: 'Owns online claims submission.',
    teamTopologies: { type: 'stream-aligned' },
  }),
  unit('c13-policy', 'team', 'Policy Admin', {
    parentId: 'c13-org', headcount: 7, mission: 'Owns policy changes and renewals.',
    teamTopologies: { type: 'stream-aligned' },
  }),
  service('c13-s-cluster', 'Kubernetes Cluster', 'platform'),
  service('c13-s-dbaas', 'Database Service', 'platform'),
  service('c13-s-claims', 'Claims Service', 'claims'),
  service('c13-s-policy', 'Policy Service', 'policy'),
];

export const c13Starter: OrganizationDocument = caseDocument({
  id: 'challenge-c13-starter-v1',
  name: 'C13 — Replace permanent collaboration',
  description: 'Two years after the platform was introduced, both product teams still hold daily joint sessions with the platform team for every deployment. Platform engineers report constant interruptions.',
  units: c13Units,
  relations: [
    ...reportingLines(c13Units),
    rel('owns', 'c13-platform', 'c13-s-cluster'),
    rel('owns', 'c13-platform', 'c13-s-dbaas'),
    rel('owns', 'c13-claims', 'c13-s-claims'),
    rel('owns', 'c13-policy', 'c13-s-policy'),
    rel('depends-on', 'c13-s-claims', 'c13-s-cluster'),
    rel('depends-on', 'c13-s-claims', 'c13-s-dbaas'),
    rel('depends-on', 'c13-s-policy', 'c13-s-cluster'),
    rel('collaborates-with', 'c13-platform', 'c13-claims', { context: 'Daily deployment pairing' }),
    rel('collaborates-with', 'c13-platform', 'c13-policy', { context: 'Daily deployment pairing' }),
  ],
});

export const c13Reference: OrganizationDocument = {
  ...c13Starter,
  id: 'challenge-c13-reference-v1',
  name: 'C13 — reference answer',
  relations: [
    ...c13Starter.relations.filter(r => r.kind !== 'collaborates-with'),
    rel('provides-service', 'c13-platform', 'c13-claims', { context: 'Self-service deploy via documented golden path; platform SLO 99.9%' }),
    rel('provides-service', 'c13-platform', 'c13-policy', { context: 'Self-service deploy via documented golden path; platform SLO 99.9%' }),
    rel('collaborates-with', 'c13-platform', 'c13-claims', { context: 'Joint work on database migration tooling', activeUntil: '2027-01-31' }),
  ],
};
