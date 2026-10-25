import type { OrganizationDocument, OrgUnit } from '@/domain/organization/schema';
import { caseDocument, rel, reportingLines, unit } from './builders';

const c14Units: OrgUnit[] = [
  unit('c14-org', 'organization', 'Acme Services'),
  unit('c14-base', 'base', 'Digital Base', { parentId: 'c14-org' }),
  unit('c14-gov', 'crew', 'Direction Crew', { parentId: 'c14-base', purpose: 'Steer the Base and support its people' }),
  unit('c14-value', 'crew', 'Customer Value Crew', { parentId: 'c14-base', purpose: 'Improve customer onboarding' }),
  unit('c14-platform', 'crew', 'Platform Crew', { parentId: 'c14-base', purpose: 'Provide a paved road for delivery' }),
  unit('c14-forum', 'forum', 'Technology Forum', { parentId: 'c14-base', purpose: 'Discuss and decide cross-crew technology concerns' }),
  unit('c14-chief', 'person-role', 'Digital Chief', { parentId: 'c14-base' }),
];

export const c14Starter = caseDocument({
  id: 'c14-starter', name: 'C14 — unFIX composition starter',
  description: 'Turn the unlabeled structural shell into one Base with typed Crews, a participated Forum, and explicit governance.',
  units: c14Units, relations: reportingLines(c14Units),
});

export const c14Reference: OrganizationDocument = {
  ...c14Starter, id: 'c14-reference', name: 'C14 — unFIX composition reference',
  units: c14Units.map(item => item.id === 'c14-base' ? { ...item, unfix: { baseType: 'fully-integrated' } }
    : item.id === 'c14-gov' ? { ...item, unfix: { baseId: 'c14-base', crewType: 'governance' } }
    : item.id === 'c14-value' ? { ...item, unfix: { baseId: 'c14-base', crewType: 'value-stream' } }
    : item.id === 'c14-platform' ? { ...item, unfix: { baseId: 'c14-base', crewType: 'platform' } }
    : item.id === 'c14-forum' ? { ...item, unfix: { baseId: 'c14-base', forumType: 'technological' } }
    : item.id === 'c14-chief' ? { ...item, unfix: { baseId: 'c14-base', role: 'chief' } }
    : item),
  relations: [...reportingLines(c14Units), rel('member-of', 'c14-chief', 'c14-gov', { label: 'governance member' }), rel('member-of', 'c14-value', 'c14-forum'), rel('member-of', 'c14-platform', 'c14-forum')],
};

const mandateTeams: OrgUnit[] = [
  unit('c15-helpdesk', 'team', 'Helpdesk Team', { purpose: 'Execute classified support tasks using functional support skills' }),
  unit('c15-api', 'team', 'API Capability Team', { purpose: 'Build a multi-skilled API capability consumed by product teams' }),
  unit('c15-checkout', 'team', 'Checkout Slice Team', { purpose: 'Own an end-to-end partial checkout solution, excluding payment authorization' }),
  unit('c15-market', 'team', 'New Market Team', { purpose: 'Discover and deliver a whole market solution while expanding its skills' }),
];

export const c15Starter = caseDocument({
  id: 'c15-starter', name: 'C15 — Org Topologies mapping starter',
  description: 'Read each mission, then map skills and work mandates with a rationale and at least one evidence statement.',
  units: mandateTeams, relations: [],
  designIntent: { strategicGoal: 'Increase end-to-end customer outcome ownership without pretending every team has the same mandate.' },
});

const ot = (skillsMandate: 1 | 2 | 3 | 4, workMandate: 1 | 2 | 3 | 4, rationale: string) => ({ skillsMandate, workMandate, rationale, evidence: ['Mission and work sample reviewed'], assessmentVersion: '2026-Q4' });
export const c15Reference: OrganizationDocument = {
  ...c15Starter, id: 'c15-reference', name: 'C15 — Org Topologies mapping reference',
  units: mandateTeams.map(item => item.id === 'c15-helpdesk' ? { ...item, orgTopologies: ot(1, 1, 'Functional skills executing classified support tasks.') }
    : item.id === 'c15-api' ? { ...item, orgTopologies: ot(2, 2, 'Multi-skilled group owns an API capability.') }
    : item.id === 'c15-checkout' ? { ...item, orgTopologies: ot(3, 3, 'End-to-end skills cover a partial customer solution.') }
    : { ...item, orgTopologies: ot(4, 4, 'The team expands skills while owning the whole market solution.') }),
};

export const c16Starter: OrganizationDocument = {
  ...c15Reference, id: 'c16-starter', name: 'C16 — MADE target starter',
  description: 'Design credible target mandates and one or more safe-to-try, measurable experiments for the first three teams.',
  units: c15Reference.units.map(item => ({ ...item, orgTopologies: item.orgTopologies ? { ...item.orgTopologies, targetSkillsMandate: undefined, targetWorkMandate: undefined, targetRationale: undefined } : undefined })),
  designIntent: { ...c15Reference.designIntent, orgTopologies: { madeStage: 'design', experiments: [] } },
};

export const c16Reference: OrganizationDocument = {
  ...c16Starter, id: 'c16-reference', name: 'C16 — MADE target reference',
  units: c16Starter.units.map(item => item.id === 'c15-helpdesk' ? { ...item, orgTopologies: { ...item.orgTopologies!, targetSkillsMandate: 2, targetWorkMandate: 2, targetRationale: 'Trial a multi-skilled capability cell for one support journey.' } }
    : item.id === 'c15-api' ? { ...item, orgTopologies: { ...item.orgTopologies!, targetSkillsMandate: 3, targetWorkMandate: 3, targetRationale: 'Add product-facing discovery and outcome accountability.' } }
    : item.id === 'c15-checkout' ? { ...item, orgTopologies: { ...item.orgTopologies!, targetSkillsMandate: 3, targetWorkMandate: 4, targetRationale: 'Extend the existing end-to-end skills to whole checkout outcomes.' } }
    : item),
  designIntent: {
    ...c16Starter.designIntent,
    orgTopologies: { madeStage: 'elevate', experiments: [{ id: 'c16-exp', title: 'Mandate ladder pilot', hypothesis: 'Broader mandates reduce waiting without increasing escaped defects.', unitIds: ['c15-helpdesk', 'c15-api', 'c15-checkout'], measure: 'Lead time, blocked days, and escaped defects', safeToTry: 'One journey for six weeks with weekly review and explicit rollback.', status: 'proposed' }] },
  },
};

const lessUnits: OrgUnit[] = [
  unit('c17-po', 'person-role', 'Product Owner'),
  ...['Web', 'API', 'Data', 'QA'].map((name, index) => unit(`c17-team-${index + 1}`, 'team', `${name} Component Team`, {
    purpose: `Own the ${name.toLowerCase()} component`,
    less: { teamType: 'component', productId: 'c17-product', rationale: 'Current component boundary' },
  })),
];

export const c17Starter = caseDocument({
  id: 'c17-starter', name: 'C17 — LeSS feature-team starter',
  description: 'Replace component ownership with feature teams while keeping one product, one Product Backlog, one Product Owner, and one common Sprint.',
  units: lessUnits, relations: [],
  products: [{ id: 'c17-product', name: 'Claims Product', vision: 'Settle an eligible claim without channel hand-offs' }],
});

export const c17Reference: OrganizationDocument = {
  ...c17Starter, id: 'c17-reference', name: 'C17 — LeSS feature-team reference',
  products: [{ id: 'c17-product', name: 'Claims Product', vision: 'Settle an eligible claim without channel hand-offs', backlogId: 'claims-product-backlog', productOwnerUnitId: 'c17-po', commonSprint: true }],
  units: lessUnits.map((item, index) => item.less ? { ...item, name: `Claims Feature Team ${index}`, purpose: 'Deliver customer-centric claims features across components', less: { ...item.less, teamType: 'feature', rationale: 'Cross-functional feature delivery within one shared product.' } } : item),
};
