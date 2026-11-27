import type { CaseStudy } from '@/domain/cases/schema';
import { cloneScenario, newId, type Accountability, type Dependency, type Scenario, type StudioDoc, type Unit } from './model';

/** Starting points for a new design. Every template is fictional. */

function scenario(name: string, units: Unit[], accountabilities: Accountability[], dependencies: Dependency[]): Scenario {
  return { id: newId('sc'), name, units, accountabilities, dependencies };
}

const u = (id: string, name: string, kind: Unit['kind'], parentId: string | null, headcount: number, extra: Partial<Unit> = {}): Unit => ({ id, name, kind, parentId, headcount, ...extra });
const wait = (from: string, to: string, label?: string): Dependency => ({ id: `dep-${from}-${to}`, from, to, kind: 'waits-for', label });

/** A functional IT department of about 60 people: organised by specialism, with the queues that come with it. */
function functionalIt(): Scenario {
  const units: Unit[] = [
    u('cio', 'CIO', 'role', null, 1, { purpose: 'Runs IT for a 1,200-person company' }),
    u('apps', 'Applications', 'group', 'cio', 1, { purpose: 'Builds and maintains business applications' }),
    u('infra', 'Infrastructure & Operations', 'group', 'cio', 1, { purpose: 'Runs servers, networks and the service desk' }),
    u('sec', 'Information Security', 'team', 'cio', 3, { purpose: 'Policy, reviews and access approvals' }),
    u('pmo', 'Project Office', 'team', 'cio', 3, { purpose: 'Prioritises and tracks all IT projects' }),
    u('dev', 'Development', 'team', 'apps', 12, { purpose: 'Builds all application features' }),
    u('qa', 'Testing', 'team', 'apps', 5, { purpose: 'Tests every release' }),
    u('ba', 'Business Analysis', 'team', 'apps', 4, { purpose: 'Writes requirements for every change' }),
    u('dba', 'Database Administration', 'team', 'infra', 3, { purpose: 'Owns every schema change' }),
    u('ops', 'Operations', 'team', 'infra', 8, { purpose: 'Deploys releases and runs production' }),
    u('desk', 'Service Desk', 'team', 'infra', 10, { purpose: 'First line for every user request' }),
    u('net', 'Network', 'team', 'infra', 4, { purpose: 'Networks and firewalls' }),
  ];
  const accountabilities: Accountability[] = [
    { id: 'acc-uptime', name: 'Production availability', ownerIds: ['ops'] },
    { id: 'acc-access', name: 'Access to business systems', ownerIds: ['sec', 'desk'] },
    { id: 'acc-quality', name: 'Quality of releases', ownerIds: ['qa', 'dev'] },
    { id: 'acc-priorities', name: 'Order of work across projects', ownerIds: ['pmo'] },
    { id: 'acc-user-satisfaction', name: 'User satisfaction with IT', ownerIds: [] },
    { id: 'acc-data', name: 'Data protection compliance', ownerIds: [] },
  ];
  const dependencies: Dependency[] = [
    wait('dev', 'ba', 'requirements'), wait('dev', 'dba', 'schema changes'), wait('dev', 'qa', 'test slot'),
    wait('qa', 'ops', 'deployment'), wait('ops', 'sec', 'change approval'), wait('desk', 'sec', 'access requests'),
    wait('desk', 'dev', 'bug fixes'), wait('ba', 'pmo', 'project approval'),
  ];
  return scenario('Current', units, accountabilities, dependencies);
}

/** A small product start-up: three technology teams and two founders who decide everything. */
function startup(): Scenario {
  const units: Unit[] = [
    u('ceo', 'CEO (founder)', 'role', null, 1, { purpose: 'Approves priorities, pricing and hires' }),
    u('cto', 'CTO (founder)', 'role', 'ceo', 1, { purpose: 'Approves architecture and releases' }),
    u('fe', 'Frontend', 'team', 'cto', 6),
    u('be', 'Backend', 'team', 'cto', 8),
    u('ops', 'Infrastructure', 'team', 'cto', 4),
    u('cs', 'Customer Support', 'team', 'ceo', 6),
  ];
  const accountabilities: Accountability[] = [
    { id: 'acc-roadmap', name: 'Product roadmap', ownerIds: ['ceo'] },
    { id: 'acc-pricing', name: 'Pricing', ownerIds: ['ceo'] },
    { id: 'acc-uptime', name: 'Service availability', ownerIds: ['ops', 'be'] },
    { id: 'acc-onboarding', name: 'New customer onboarding', ownerIds: [] },
  ];
  const dependencies: Dependency[] = [
    wait('fe', 'be', 'API changes'), wait('be', 'cto', 'design review'), wait('fe', 'ops', 'release slot'),
    wait('be', 'ops', 'release slot'), wait('cs', 'be', 'incidents'),
    { id: 'dep-fe-be-collab', from: 'fe', to: 'be', kind: 'collaboration', label: 'every feature' },
  ];
  return scenario('Current', units, accountabilities, dependencies);
}

export const TEMPLATES: { id: string; name: string; description: string; build: () => Scenario }[] = [
  { id: 'functional-it', name: 'Functional IT department', description: 'About 60 people organised by specialism, with the queues and accountability gaps that come with it.', build: functionalIt },
  { id: 'startup', name: 'Founder-led start-up', description: 'Three technology teams and two founders who approve everything.', build: startup },
  { id: 'blank', name: 'Blank', description: 'Just the top of the organisation; add groups, teams and roles yourself.', build: () => scenario('Current', [u('top', 'Organisation', 'group', null, 0)], [], []) },
];

export function newDoc(name: string, current: Scenario, caseId?: string): StudioDoc {
  const now = new Date().toISOString();
  return {
    id: newId('design'),
    name,
    createdAt: now,
    updatedAt: now,
    caseId,
    scenarios: [{ ...current, name: 'Current' }, cloneScenario({ ...current, name: 'Current' }, 'Proposed')],
  };
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/**
 * A case's "current organisation" as a Studio design. Groups become groups under the top; teams, people and AI
 * assistants sit under the case's groups when the case gives none, under the top. Services are not organisation
 * units, so they are left out; `waitsFor` becomes waits-for dependencies.
 */
export function scenarioFromCase(c: CaseStudy): Scenario {
  const top = u('top', c.title, 'group', null, 0, { purpose: c.summary });
  const units: Unit[] = [top];
  const idByName = new Map<string, string>();
  const groups = c.structure.units.filter(x => x.kind === 'group');
  // Cases do not say which group a team belongs to; with exactly one group the answer is obvious.
  const onlyGroup = groups.length === 1 ? groups[0] : undefined;
  for (const g of groups) {
    const id = `g-${slug(g.name)}`;
    idByName.set(g.name, id);
    units.push(u(id, g.name, 'group', 'top', 0, { purpose: g.mission }));
  }
  for (const x of c.structure.units) {
    if (x.kind === 'group' || x.kind === 'service') continue;
    const id = `${x.kind === 'person' ? 'r' : x.kind === 'ai' ? 'ai' : 't'}-${slug(x.name)}`;
    idByName.set(x.name, id);
    const kind: Unit['kind'] = x.kind === 'team' ? 'team' : 'role';
    // A case lists people (founders, leads) as the people others wait for; they sit under the top.
    const parent = x.kind === 'person' || !onlyGroup ? 'top' : idByName.get(onlyGroup.name)!;
    units.push(u(id, x.kind === 'ai' ? `${x.name} (AI)` : x.name, kind, parent, x.kind === 'team' ? 6 : x.kind === 'person' ? 1 : 0, { purpose: x.mission }));
  }
  const dependencies: Dependency[] = [];
  for (const x of c.structure.units) {
    const from = idByName.get(x.name);
    if (!from) continue;
    for (const target of x.waitsFor ?? []) {
      const to = idByName.get(target);
      if (to && to !== from) dependencies.push(wait(from, to));
    }
  }
  return scenario('Current', units, [], dependencies);
}
