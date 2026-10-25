import type { OrganizationDocument, OrgTopologiesSkillsLevel, OrgTopologiesWorkLevel, OrgUnit, UnfixCrewType } from '@/domain/organization/schema';
import { caseDocument, rel, reportingLines, service, unit } from './builders';

const crewNames = [
  'Access', 'Activation', 'Workspace', 'Insights',
  'Billing', 'Reliability', 'Developer Experience', 'Integrations',
  'Growth', 'Trust', 'Data Products', 'Enterprise',
  'Mobile', 'Automation', 'Partner Ecosystem', 'Portfolio Governance',
];

const baseFor = (index: number) => index < 5 ? 'base-experience' : index < 10 ? 'base-foundation' : 'base-enterprise';
const governance = new Set([0, 5, 10]);
const lessIndices = new Set([1, 2, 3, 4, 6, 7, 8, 9, 11]);
const otherCrewTypes: UnfixCrewType[] = ['value-stream', 'value-stream', 'experience', 'platform', 'capability', 'platform', 'facilitation', 'partnership'];

const crews: OrgUnit[] = crewNames.map((name, index) => {
  const skills = ((index % 4) + 1) as OrgTopologiesSkillsLevel;
  const work = (Math.floor(index / 4) + 1) as OrgTopologiesWorkLevel;
  const baseId = baseFor(index);
  const crewType = governance.has(index) ? 'governance' : otherCrewTypes[index % otherCrewTypes.length]!;
  return unit(`crew-${index + 1}`, 'crew', `${name} Crew`, {
    parentId: baseId,
    headcount: governance.has(index) ? 4 : 7,
    purpose: governance.has(index) ? `Steer ${baseId.replace('base-', '')} Base` : `Own ${name.toLowerCase()} outcomes`,
    teamTopologies: {
      type: crewType === 'platform' ? 'platform' : crewType === 'facilitation' ? 'enabling' : crewType === 'capability' ? 'complicated-subsystem' : 'stream-aligned',
      justification: `${name} has a stable mission and an explicit service boundary.`,
    },
    orgTopologies: {
      skillsMandate: skills,
      workMandate: work,
      rationale: `Observed mandate combines ${['', 'functional', 'multi-skill', 'end-to-end', 'expanding'][skills]} skills with ${['', 'task', 'capability', 'partial-solution', 'whole-solution'][work]} work.`,
      evidence: [`Quarterly mandate review ${index + 1}`, `Work sample WS-${100 + index}`],
      assessmentVersion: '2026-Q4',
      strategyFit: index % 5 === 0 ? 'partial' : 'aligned',
      targetSkillsMandate: Math.min(4, skills + (skills < 3 ? 1 : 0)) as OrgTopologiesSkillsLevel,
      targetWorkMandate: Math.min(4, work + (work < 3 ? 1 : 0)) as OrgTopologiesWorkLevel,
      targetRationale: 'Test broader decision authority while keeping the current service boundary observable.',
    },
    unfix: { crewType, baseId },
    less: lessIndices.has(index) ? {
      teamType: 'feature', productId: 'product-cloud',
      requirementAreaId: index <= 4 ? 'area-adoption' : 'area-scale',
      rationale: 'Cross-functional feature team contributing to the shared Cloud Workspace product.',
    } : undefined,
  });
});

const bases: OrgUnit[] = [
  unit('base-experience', 'base', 'Customer Experience Base', { parentId: 'org-nimbus', purpose: 'Customer journeys and adoption', unfix: { baseType: 'fully-integrated' } }),
  unit('base-foundation', 'base', 'Product Foundation Base', { parentId: 'org-nimbus', purpose: 'Shared product and engineering foundations', unfix: { baseType: 'strongly-aligned' } }),
  unit('base-enterprise', 'base', 'Enterprise Solutions Base', { parentId: 'org-nimbus', purpose: 'Enterprise and ecosystem outcomes', unfix: { baseType: 'loosely-aligned' } }),
];

const forums: OrgUnit[] = [
  unit('forum-customer', 'forum', 'Customer Journey Forum', { parentId: 'base-experience', unfix: { forumType: 'customer-journey', baseId: 'base-experience' } }),
  unit('forum-product', 'forum', 'Product Forum', { parentId: 'base-experience', unfix: { forumType: 'product', baseId: 'base-experience' } }),
  unit('forum-tech', 'forum', 'Technology Forum', { parentId: 'base-foundation', unfix: { forumType: 'technological', baseId: 'base-foundation' } }),
  unit('forum-market', 'forum', 'Market Forum', { parentId: 'base-enterprise', unfix: { forumType: 'market', baseId: 'base-enterprise' } }),
  unit('forum-operating', 'forum', 'Organization Forum', { parentId: 'base-enterprise', unfix: { forumType: 'organizational', baseId: 'base-enterprise' } }),
];

const roles: OrgUnit[] = [
  unit('chief-experience', 'person-role', 'Experience Chief', { parentId: 'base-experience', unfix: { role: 'chief', baseId: 'base-experience' } }),
  unit('chief-foundation', 'person-role', 'Foundation Chief', { parentId: 'base-foundation', unfix: { role: 'chief', baseId: 'base-foundation' } }),
  unit('chief-enterprise', 'person-role', 'Enterprise Chief', { parentId: 'base-enterprise', unfix: { role: 'chief', baseId: 'base-enterprise' } }),
  unit('captain-activation', 'person-role', 'Activation Captain', { parentId: 'base-experience', unfix: { role: 'captain', baseId: 'base-experience', isCaptain: true } }),
  unit('captain-platform', 'person-role', 'Platform Captain', { parentId: 'base-foundation', unfix: { role: 'captain', baseId: 'base-foundation', isCaptain: true } }),
  unit('captain-enterprise', 'person-role', 'Enterprise Captain', { parentId: 'base-enterprise', unfix: { role: 'captain', baseId: 'base-enterprise', isCaptain: true } }),
  unit('chair-customer', 'person-role', 'Customer Forum Chair', { parentId: 'base-experience', unfix: { role: 'chair', baseId: 'base-experience' } }),
  unit('chair-tech', 'person-role', 'Technology Forum Chair', { parentId: 'base-foundation', unfix: { role: 'chair', baseId: 'base-foundation' } }),
  unit('po-cloud', 'person-role', 'Cloud Product Owner', { parentId: 'org-nimbus', purpose: 'Own ordering of the single Product Backlog' }),
];

const services = Array.from({ length: 12 }, (_, index) => service(`svc-${index + 1}`, `${crewNames[index]} Service`, `domain-${index + 1}`));
const units = [unit('org-nimbus', 'organization', 'Nimbus Cloud'), ...bases, ...crews, ...forums, ...roles, ...services];
const relations = [
  ...reportingLines(units),
  ...services.map((item, index) => rel('owns', crews[(index + 1) % crews.length]!.id, item.id)),
  rel('member-of', 'chief-experience', 'crew-1', { label: 'governance member' }),
  rel('member-of', 'chief-foundation', 'crew-6', { label: 'governance member' }),
  rel('member-of', 'chief-enterprise', 'crew-11', { label: 'governance member' }),
  rel('member-of', 'captain-activation', 'crew-2', { label: 'captain' }),
  rel('member-of', 'captain-platform', 'crew-7', { label: 'captain' }),
  rel('member-of', 'captain-enterprise', 'crew-12', { label: 'captain' }),
  rel('member-of', 'chair-customer', 'forum-customer', { label: 'chair' }),
  rel('member-of', 'chair-tech', 'forum-tech', { label: 'chair' }),
  rel('member-of', 'crew-2', 'forum-customer'),
  rel('member-of', 'crew-3', 'forum-product'),
  rel('member-of', 'crew-7', 'forum-tech'),
  rel('member-of', 'crew-12', 'forum-market'),
  rel('member-of', 'crew-16', 'forum-operating'),
];

export const phase5Saas: OrganizationDocument = caseDocument({
  id: 'phase5-nimbus',
  name: 'Nimbus Cloud — multi-framework organization',
  description: 'A 46-unit example designed to inspect the same organization through Team Topologies, Org Topologies, unFIX, and LeSS without copying or rewriting units.',
  units,
  relations,
  products: [{ id: 'product-cloud', name: 'Cloud Workspace', vision: 'One secure workspace for distributed companies', backlogId: 'backlog-cloud', productOwnerUnitId: 'po-cloud', commonSprint: true }],
  productAreas: [
    { id: 'area-adoption', productId: 'product-cloud', name: 'Adoption', description: 'Customer-centric adoption and activation requirements', areaBacklogId: 'view-adoption', areaProductOwnerUnitId: 'po-cloud' },
    { id: 'area-scale', productId: 'product-cloud', name: 'Scale & Trust', description: 'Customer-centric scale, reliability, and trust requirements', areaBacklogId: 'view-scale', areaProductOwnerUnitId: 'po-cloud' },
  ],
  designIntent: {
    strategicGoal: 'Double enterprise adoption without increasing lead time or weakening reliability.',
    targetOutcomes: ['More end-to-end decision authority', 'One coherent product backlog', 'Observable Base governance'],
    constraints: ['SOC 2 controls remain effective', 'No forced framework equivalence'],
    orgTopologies: {
      madeStage: 'elevate',
      experiments: [
        { id: 'exp-adoption', title: 'Broaden adoption mandate', hypothesis: 'Broader skills and work mandates reduce activation hand-offs.', unitIds: ['crew-2', 'crew-3', 'crew-4'], measure: 'Median activation lead time', safeToTry: 'One customer segment for six weeks; rollback ownership boundaries if escaped defects rise.', status: 'running' },
        { id: 'exp-scale', title: 'Delegate scale decisions', hypothesis: 'Feature teams can own more reliability decisions with platform guardrails.', unitIds: ['crew-7', 'crew-8', 'crew-9'], measure: 'Decision wait time and change failure rate', safeToTry: 'Only non-critical services; SRE retains incident override.', status: 'proposed' },
      ],
    },
  },
  scenario: { id: 'phase5-multi-framework', version: '1.0', context: 'Fictional SaaS scale-up used to compare framework lenses.' },
});
