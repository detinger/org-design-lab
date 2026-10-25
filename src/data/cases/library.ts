import type { CaseStudy } from '@/domain/cases/schema';
import type { OrganizationDocument, OrgUnit } from '@/domain/organization/schema';
import { caseDocument, rel, reportingLines, service, unit } from './builders';

interface CaseSeed {
  id: string;
  name: string;
  context: string;
  goal: string;
  constraints: string[];
  teams: [string, string, string, string];
  services: [string, string, string, string];
}

function caseSnapshot(seed: CaseSeed, state: 'initial' | 'target'): OrganizationDocument {
  const p = seed.id;
  const initial = state === 'initial';
  const teamType = initial ? undefined : { type: 'stream-aligned' as const, justification: 'Reference design aligns ownership to a user or product outcome.' };
  const units: OrgUnit[] = [
    unit(`${p}-org`, 'organization', seed.name, { headcount: 72 }),
    unit(`${p}-delivery`, 'department', initial ? 'Technology Delivery' : 'Product & Service Groups', { parentId: `${p}-org`, headcount: 54 }),
    unit(`${p}-governance`, 'department', 'Risk, Architecture & Enablement', { parentId: `${p}-org`, headcount: 18 }),
    unit(`${p}-t1`, 'team', seed.teams[0], { parentId: `${p}-delivery`, headcount: 12, teamTopologies: teamType }),
    unit(`${p}-t2`, 'team', seed.teams[1], { parentId: `${p}-delivery`, headcount: 12, teamTopologies: teamType }),
    unit(`${p}-t3`, 'team', seed.teams[2], { parentId: `${p}-delivery`, headcount: 10, teamTopologies: initial ? undefined : { type: 'platform', justification: 'Provides a reusable self-service capability.' } }),
    unit(`${p}-t4`, 'team', seed.teams[3], { parentId: `${p}-governance`, headcount: 8, teamTopologies: initial ? undefined : { type: 'enabling', justification: 'Transfers specialist capability through time-bounded engagements.' } }),
    service(`${p}-s1`, seed.services[0], 'journey-a'),
    service(`${p}-s2`, seed.services[1], 'journey-a'),
    service(`${p}-s3`, seed.services[2], 'shared-platform'),
    service(`${p}-s4`, seed.services[3], 'controls'),
  ];
  const ownership = initial
    ? [
        rel('owns', `${p}-t1`, `${p}-s1`), rel('owns', `${p}-t2`, `${p}-s2`),
        rel('owns', `${p}-t3`, `${p}-s3`), rel('owns', `${p}-t4`, `${p}-s4`),
      ]
    : [
        rel('owns', `${p}-t1`, `${p}-s1`), rel('owns', `${p}-t1`, `${p}-s2`),
        rel('owns', `${p}-t3`, `${p}-s3`), rel('owns', `${p}-t4`, `${p}-s4`),
      ];
  const interactions = initial
    ? [
        rel('depends-on', `${p}-t1`, `${p}-t2`, { label: 'specialist hand-off' }),
        rel('depends-on', `${p}-t2`, `${p}-t3`, { label: 'environment ticket' }),
        rel('depends-on', `${p}-t1`, `${p}-t4`, { label: 'approval gate' }),
        rel('depends-on', `${p}-s1`, `${p}-s2`), rel('depends-on', `${p}-s2`, `${p}-s3`),
      ]
    : [
        rel('provides-service', `${p}-t3`, `${p}-t1`, { interactionMode: 'x-as-a-service', context: 'Documented self-service path' }),
        rel('facilitates', `${p}-t4`, `${p}-t1`, { interactionMode: 'facilitating', context: 'Eight-week control automation engagement', activeUntil: '2027-06-30' }),
        rel('depends-on', `${p}-s1`, `${p}-s2`), rel('depends-on', `${p}-s2`, `${p}-s3`),
      ];
  return caseDocument({
    id: `${p}-${state}`,
    name: `${seed.name} — ${initial ? 'current design' : 'reference redesign'}`,
    description: seed.context,
    scenario: { id: p, version: '1', context: seed.context },
    designIntent: {
      strategicGoal: seed.goal,
      targetOutcomes: ['Shorter end-to-end feedback loops', 'Explicit service ownership and decision rights'],
      constraints: seed.constraints,
      orgTopologies: {
        madeStage: initial ? 'map' : 'design',
        experiments: [{
          id: `${p}-experiment`,
          title: 'Pilot outcome ownership',
          hypothesis: 'Giving one team end-to-end ownership and self-service support will reduce avoidable coordination without weakening controls.',
          unitIds: [`${p}-t1`, `${p}-t3`, `${p}-t4`],
          measure: 'Lead time, blocked days, change failure rate, and staff-reported cognitive load',
          safeToTry: 'Run for eight weeks on one journey; retain the current escalation route and publish stop conditions.',
          status: 'proposed',
        }],
      },
    },
    units,
    relations: [...reportingLines(units), ...ownership, ...interactions],
    valueStreams: [{ id: `${p}-journey`, name: seed.goal, stageIds: [], serviceIds: [`${p}-s1`, `${p}-s2`, `${p}-s3`] }],
    annotations: [
      { id: `${p}-assumption`, kind: 'assumption', text: 'Relationship edges represent recurring coordination, not a measured communication log.' },
      { id: `${p}-risk`, kind: 'risk', targetId: `${p}-t1`, text: 'Moving responsibility without capability or authority would only relabel the bottleneck.' },
    ],
  });
}

const seeds: CaseSeed[] = [
  { id: 'campus-it', name: 'Campus IT Service Desk', context: 'A university service desk supports students, faculty, and researchers. Seasonal demand, fragmented escalation paths, and separate endpoint and identity queues make apparently simple requests travel through several teams.', goal: 'Resolve common campus technology needs at the first capable team.', constraints: ['Semester-start demand cannot be deferred', 'Identity controls require auditable access decisions'], teams: ['Student & Faculty Support', 'Application Support', 'Campus Platform', 'Security Enablement'], services: ['Support Portal', 'Knowledge & Request API', 'Identity Platform', 'Access Control Service'] },
  { id: 'university-learning', name: 'University Digital Learning Platform', context: 'A university is consolidating its learning platform while faculties retain authority over teaching practice. Central technology owns the platform, but local support teams and vendors shape the learner experience.', goal: 'Improve the end-to-end digital learning journey without erasing faculty autonomy.', constraints: ['Accessibility compliance is mandatory', 'The academic calendar limits migration windows'], teams: ['Learning Experience', 'Faculty Integrations', 'Learning Platform', 'Accessibility Enablement'], services: ['Learning Portal', 'Course Integration API', 'Teaching Platform', 'Accessibility Controls'] },
  { id: 'saas-startup-scaling', name: 'SaaS Startup Scaling', context: 'A twelve-person startup grew to ninety people. Specialist functions and approval meetings appeared faster than product boundaries, leaving founders as the default decision escalation point.', goal: 'Scale product decisions without making founders the coordination bottleneck.', constraints: ['Enterprise customers expect predictable support', 'Hiring is frozen for two quarters'], teams: ['Customer Workflow', 'Admin Experience', 'Developer Platform', 'Architecture Enablement'], services: ['Workflow App', 'Administration API', 'Delivery Platform', 'Architecture Guardrails'] },
  { id: 'bank-modernization', name: 'Bank Technology Modernization', context: 'A retail bank is modernizing a core customer journey across legacy systems, digital channels, and regulated control functions. Project funding and annual gates conflict with incremental delivery.', goal: 'Modernize one regulated customer journey through evidence-based increments.', constraints: ['Regulatory accountability remains explicit', 'The core ledger cannot be replaced during the pilot'], teams: ['Digital Journey', 'Core Integration', 'Banking Platform', 'Risk Enablement'], services: ['Digital Channel', 'Core Adapter', 'Integration Platform', 'Control Evidence Service'] },
  { id: 'public-digital-services', name: 'Public-Sector Digital Services', context: 'A public agency runs citizen services through policy, operations, technology, and procurement silos. Caseworkers compensate manually when digital workflows do not match legislation.', goal: 'Reduce citizen hand-offs while preserving lawful and transparent decisions.', constraints: ['Decisions must be explainable and appealable', 'Procurement contracts limit near-term vendor changes'], teams: ['Citizen Journey', 'Casework Integration', 'Government Platform', 'Policy Enablement'], services: ['Citizen Portal', 'Casework API', 'Shared Government Platform', 'Decision Record Service'] },
  { id: 'video-streaming', name: 'Video Streaming Company', context: 'A fast-growing streaming service suffers playback incidents across client, encoding, recommendation, and infrastructure teams. Growth targets reward feature launches while reliability work waits.', goal: 'Improve playback reliability without stopping product discovery.', constraints: ['Live events create immovable peaks', 'Regional rights rules affect content availability'], teams: ['Playback Experience', 'Content Journey', 'Media Platform', 'Reliability Enablement'], services: ['Playback Client', 'Streaming API', 'Media Platform', 'Reliability Controls'] },
  { id: 'hospital-scheduling', name: 'Hospital Scheduling IT', context: 'Hospital scheduling crosses clinics, central booking, identity, and electronic health record teams. Local workarounds protect patient care but conceal delay and duplicate data entry.', goal: 'Shorten the referral-to-appointment journey while protecting patient safety.', constraints: ['Clinical accountability cannot be delegated to software', 'Patient data access is tightly controlled'], teams: ['Patient Scheduling', 'Clinical Integration', 'Health Platform', 'Safety Enablement'], services: ['Booking Portal', 'Referral API', 'Clinical Platform', 'Safety Evidence Service'] },
  { id: 'merger-cultures', name: 'M&A: Two IT Cultures', context: 'Two technology organizations have merged. One optimizes through centralized standards; the other through autonomous product teams. A rushed uniform model is increasing attrition and shadow coordination.', goal: 'Integrate critical services while learning which differences should remain.', constraints: ['Customer migrations must continue', 'No involuntary role reductions during the discovery period'], teams: ['Combined Customer Journey', 'Migration Delivery', 'Shared Platform', 'Culture & Capability Enablement'], services: ['Customer Experience', 'Migration API', 'Enterprise Platform', 'Decision Log'] },
  { id: 'ai-augmented-division', name: 'AI-Augmented Product Division', context: 'A product division is introducing coding, support, and research assistants. Local experiments move quickly, but accountability, data boundaries, evaluation, and newly shifted bottlenecks remain unclear.', goal: 'Use AI to improve outcomes while preserving human accountability and safe escalation.', constraints: ['Sensitive data cannot enter unapproved models', 'Material decisions require named human owners'], teams: ['AI-Augmented Product', 'Customer Operations', 'AI Platform', 'Responsible AI Enablement'], services: ['Product Assistant', 'Support Assistant API', 'AI Platform', 'Model Evidence Service'] },
  { id: 'platform-team-overload', name: 'Platform Team Overload', context: 'One platform team supports forty product teams through tickets, bespoke pipelines, and urgent production requests. Leaders call it self-service, but most consumers require synchronous help.', goal: 'Turn a ticket queue into a paved-road platform product with explicit boundaries.', constraints: ['Critical production support continues', 'Product teams cannot all migrate at once'], teams: ['Developer Journey', 'Migration Cohort', 'Internal Platform', 'Platform Adoption'], services: ['Developer Portal', 'Golden Path API', 'Internal Platform', 'Adoption Telemetry'] },
  { id: 'multi-product-enterprise', name: 'Multi-Product Enterprise', context: 'An enterprise funds dozens of products but shares identity, data, integration, and compliance capabilities. Every product claims top priority and shared teams arbitrate demand through escalation.', goal: 'Clarify product and platform boundaries across a shared enterprise portfolio.', constraints: ['Common controls must remain demonstrable', 'Business units retain profit accountability'], teams: ['Customer Product Group', 'Operations Product Group', 'Enterprise Platform', 'Portfolio Enablement'], services: ['Customer Product', 'Operations API', 'Enterprise Platform', 'Portfolio Evidence Service'] },
];

export const CASE_LIBRARY_DOCUMENTS: Record<string, OrganizationDocument> = Object.fromEntries(
  seeds.flatMap(seed => {
    const initial = caseSnapshot(seed, 'initial');
    const target = ['campus-it', 'platform-team-overload'].includes(seed.id) ? caseSnapshot(seed, 'target') : undefined;
    return target ? [[initial.id, initial], [target.id, target]] : [[initial.id, initial]];
  }),
);

const common = {
  sourceStatus: 'fictional' as const,
  workstreams: ['Map demand and recurring hand-offs', 'Clarify ownership and interaction modes', 'Design a reversible structural experiment'],
};

export const CASE_LIBRARY: CaseStudy[] = [
  {
    id: 'campus-it', title: 'Campus IT Service Desk', scale: '20–35 staff', summary: 'Diagnose seasonal queues and fragmented escalation across a university service desk.', ...common,
    context: seeds[0]!.context, strategy: ['First-capable-team resolution', 'Reliable semester starts'], constraints: seeds[0]!.constraints,
    risks: ['A generalist front door can become another queue', 'Access shortcuts can weaken auditability'], symptoms: ['Password and enrolment issues bounce between three queues', 'Knowledge articles have owners but no review cadence', 'Peak demand creates a six-day backlog'],
    groundTruthHints: ['Distinguish a platform service from a ticket-taking function.', 'Look for work that can be resolved where it first arrives.'], suggestedExperiments: ['Pilot an identity self-service path for one faculty', 'Give one support pod end-to-end ownership of the top five request types'],
    discussionQuestions: ['Which demand is genuinely variable?', 'Where must segregation of duties remain?'], conceptIds: ['team-topologies', 'toc-bottleneck', 'it-governance'], modes: ['guided', 'unguided'], initialDocumentId: 'campus-it-initial', targetDocumentId: 'campus-it-target',
  },
  {
    id: 'university-learning', title: 'University Digital Learning Platform', scale: '60–90 staff', summary: 'Balance platform coherence with faculty autonomy and accessible learning.', ...common,
    context: seeds[1]!.context, strategy: ['Accessible digital learning', 'Faculty autonomy with shared standards'], constraints: seeds[1]!.constraints,
    risks: ['Centralization can suppress local teaching needs', 'Vendor constraints may be mistaken for organizational constraints'], symptoms: ['Each faculty builds a separate integration', 'Accessibility reviews happen just before launch', 'Course issues cross vendor and central queues'],
    groundTruthHints: ['Separate policy authority from service ownership.', 'Treat faculty support as users of the platform.'], suggestedExperiments: ['Co-design one golden integration path with two faculties', 'Move accessibility expertise into an enabling engagement'], discussionQuestions: ['What should remain federated?', 'Who owns the learner journey?'], conceptIds: ['platform-engineering', 'contingency-theory', 'star-model'], modes: ['guided', 'unguided'], initialDocumentId: 'university-learning-initial',
  },
  {
    id: 'ecommerce-platform', title: 'E-commerce Platform', scale: '80–120 staff', summary: 'Redesign component teams around checkout flow while retaining credible payment controls.', ...common,
    context: 'Shoply sells home goods online. Component teams make every checkout change cross frontend, API, database, QA, security, release, and operations queues.', strategy: ['Short checkout lead time', 'Safe card processing'], constraints: ['Existing headcount', 'PCI DSS scope remains explicit'], risks: ['A stream team can be overloaded', 'Automation can conceal weak control ownership'], symptoms: ['Fortnightly release train', 'Seven teams touch a checkout change', 'Permanent cross-team coordination'], groundTruthHints: ['Trace the saved-address and pay-by-card journeys separately.', 'Keep specialist tokenization ownership explicit.'], suggestedExperiments: ['Create one checkout stream team', 'Offer release controls as a self-service platform capability'], discussionQuestions: ['Which dependencies can become services?', 'What evidence would disprove the redesign?'], conceptIds: ['team-topologies', 'conways-law', 'devops'], modes: ['guided', 'unguided'], initialDocumentId: 'ecommerce-initial', targetDocumentId: 'ecommerce-target', simulationScenarioId: 'ecommerce',
  },
  {
    id: 'saas-startup-scaling', title: 'SaaS Startup Scaling', scale: '12 → 90 staff', summary: 'Remove founder bottlenecks without replacing them with premature bureaucracy.', ...common,
    context: seeds[2]!.context, strategy: ['Fast enterprise learning', 'Distributed product decisions'], constraints: seeds[2]!.constraints,
    risks: ['Autonomy without product boundaries fragments the service', 'New management layers may add latency'], symptoms: ['Founders approve routine changes', 'Teams are named after technologies', 'Roadmaps compete for the same specialists'], groundTruthHints: ['Map decisions, not only reporting lines.', 'Preserve direct customer feedback.'], suggestedExperiments: ['Delegate one reversible pricing decision', 'Form one long-lived customer workflow team'], discussionQuestions: ['Which founder decisions are principles versus habits?', 'What is the smallest viable platform?'], conceptIds: ['decision-rights-raci', 'team-topologies', 'star-model'], modes: ['guided', 'unguided'], initialDocumentId: 'saas-startup-scaling-initial',
  },
  ...seeds.slice(3).map((seed): CaseStudy => ({
    id: seed.id,
    title: seed.name,
    scale: seed.id === 'bank-modernization' ? '500+ staff' : seed.id === 'public-digital-services' ? '150–300 staff' : '45–120 staff',
    summary: seed.goal,
    ...common,
    context: seed.context,
    strategy: [seed.goal, 'Preserve learning and operational safety'],
    constraints: seed.constraints,
    risks: ['A new label without changed authority will preserve the old system', 'Local optimization may shift the bottleneck elsewhere'],
    symptoms: ['Recurring work crosses several ownership boundaries', 'Shared specialists prioritize through escalation', 'Outcome measures lag behind activity measures'],
    groundTruthHints: ['Trace one user journey before changing the chart.', 'Make assumptions and decision rights visible.'],
    suggestedExperiments: ['Pilot one outcome-aligned team for eight weeks', 'Replace one approval with an automated or evidence-on-demand control'],
    discussionQuestions: ['What must remain independent?', 'Which measure would reveal harm early?'],
    conceptIds: seed.id === 'ai-augmented-division' ? ['sociotechnical-systems', 'cynefin', 'it-governance'] : ['team-topologies', 'star-model', 'meadows-leverage'],
    modes: seed.id === 'platform-team-overload' ? ['guided', 'unguided'] : ['unguided'],
    initialDocumentId: `${seed.id}-initial`,
    targetDocumentId: seed.id === 'platform-team-overload' ? `${seed.id}-target` : undefined,
  })),
  {
    id: 'nimbus-frameworks', title: 'Nimbus Multi-Framework SaaS', scale: '46 modeled units', summary: 'Inspect one organization through Team Topologies, Org Topologies, unFIX, and LeSS without claiming that the lenses are equivalent.', ...common,
    context: 'Nimbus is a fictional multi-product SaaS organization modeled deeply enough to compare four structural frameworks on the same canonical document.', strategy: ['Compare frameworks on identical evidence', 'Keep unmappable concepts explicit'], constraints: ['No framework label may rewrite unrelated data', 'Unknown evidence remains unknown'], risks: ['False equivalence between frameworks', 'Diagram complexity can obscure the question'], symptoms: ['Different lenses use overlapping words', 'Teams have current and target mandates', 'Product and base boundaries coexist'], groundTruthHints: ['Ask what question each lens is designed to answer.'], suggestedExperiments: ['Compare the same units in all four views'], discussionQuestions: ['Which mappings are partial?', 'What evidence is missing?'], conceptIds: ['team-topologies', 'org-topologies', 'unfix', 'less'], modes: ['unguided'], initialDocumentId: 'phase5-nimbus',
  },
];

export const CASE_BY_ID = new Map(CASE_LIBRARY.map(caseStudy => [caseStudy.id, caseStudy]));
