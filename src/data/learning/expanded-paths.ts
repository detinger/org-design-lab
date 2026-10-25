import type { LearningPath, Lesson } from '@/domain/encyclopedia/schema';

interface LessonSeed {
  id: string;
  title: string;
  summary: string;
  concepts: string[];
  situation: string;
  method: string;
  caution: string;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  challengeId?: string;
}

function makeLesson(seed: LessonSeed): Lesson {
  return {
    id: seed.id,
    title: seed.title,
    summary: seed.summary,
    conceptIds: seed.concepts,
    durationMinutes: 25,
    body: [
      { kind: 'heading', level: 2, text: 'The situation' },
      { kind: 'text', content: seed.situation },
      { kind: 'heading', level: 2, text: 'A practical method' },
      { kind: 'text', content: seed.method },
      { kind: 'callout', variant: 'warning', title: 'Boundary and counterargument', content: seed.caution },
      { kind: 'list', ordered: true, items: ['State the observation separately from your explanation.', 'Name a competing explanation and evidence that would distinguish it.', 'Design a bounded change with benefit, harm, and stop measures.', 'Review with the people who experience the system.'] },
      ...seed.concepts.map(conceptId => ({ kind: 'concept-link' as const, conceptId })),
    ],
    quiz: [{ id: `q-${seed.id}`, text: seed.question, options: seed.options, correctIndex: seed.correct, explanation: seed.explanation }],
    challengeId: seed.challengeId,
  };
}

export const cultureHumanLessons: Lesson[] = [
  makeLesson({
    id: 'l-c-01', title: 'Motivation Is a Design Question', summary: 'Compare needs, job characteristics, and managerial assumptions without reducing people to types.', concepts: ['maslow-needs', 'herzberg-two-factor', 'job-characteristics-model', 'mcgregor-theory-x-y'],
    situation: 'A technology group responds to declining engagement with recognition awards and new benefits. Interviews show that people cannot see a complete outcome, receive little user feedback, and need approval for reversible choices. Several theories can generate questions, but none licenses a single diagnosis from a survey score.',
    method: 'Audit working conditions separately from autonomy, feedback, task identity, growth, and fairness. Then inspect the management assumptions embedded in allocation, approval, and measurement systems. Choose one observable work-design change rather than trying to “motivate” people directly.',
    caution: 'Maslow’s fixed pyramid is not empirically universal; Herzberg’s categories are contested; Theory X/Y are managerial assumptions, not employee personalities. Use all three as prompts and test against local evidence.',
    question: 'Which intervention most directly changes a core job characteristic?', options: ['A motivational poster', 'Giving a team end-to-end ownership and user feedback', 'Renaming the department', 'Adding a status report'], correct: 1, explanation: 'End-to-end ownership can alter task identity, autonomy, significance, and feedback; the other choices mainly change artifacts or reporting.',
  }),
  makeLesson({
    id: 'l-c-02', title: 'Culture: From Artifacts to Learning', summary: 'Use Schein, Westrum, and psychological safety to diagnose behavior without stereotyping groups.', concepts: ['schein-culture', 'westrum-culture', 'psychological-safety', 'mental-models'],
    situation: 'After a severe incident, leaders introduce blameless-postmortem templates, but staff still omit uncertainties and wait for managers to speak first. The artifact changed while assumptions about status, mistakes, and consequences remained intact.',
    method: 'Compare visible artifacts, stated values, and repeated behavior under pressure. Ask what happens to messengers, how responsibility is shared, and whether dissent changes decisions. Protect one recurring learning forum and track whether weak signals arrive earlier.',
    caution: 'Culture models compress a diverse organization. Do not assign a single culture label from one event, confuse psychological safety with comfort, or ask employees to take interpersonal risks without changing consequences.',
    question: 'What is the strongest evidence of a change in basic assumptions?', options: ['A new values poster', 'A renamed incident meeting', 'Repeated safe escalation that changes decisions', 'A culture survey launch'], correct: 2, explanation: 'Repeated behavior and consequences reveal deeper assumptions more credibly than new artifacts or declarations.',
  }),
  makeLesson({
    id: 'l-c-03', title: 'Conflict, Power, and Participation', summary: 'Distinguish collaboration, consent, authority, and accountable decision rights.', concepts: ['follett-power-with', 'sociocracy', 'decision-rights-raci'],
    situation: 'Security, product, and operations repeatedly debate release policy. Everyone is consulted, yet nobody knows who can accept residual risk. Meetings seek unanimity and defer conflict until urgent work bypasses the policy.',
    method: 'Separate interests from positions, define the decision and named accountability, specify input rights, then use joint inquiry to redesign the control. Consent can govern a circle’s domain, but it is not a substitute for regulatory accountability.',
    caution: 'Collaborative language can mask power. Participation must include access to information, time, safety, and a real path to influence; otherwise consultation merely legitimizes a predetermined decision.',
    question: 'In a RACI-style assignment, which role should be singular for a specific decision?', options: ['Consulted', 'Informed', 'Accountable', 'Responsible'], correct: 2, explanation: 'A concrete decision needs one accountable owner, even when several people perform work or provide input.',
  }),
  makeLesson({
    id: 'l-c-04', title: 'Capability Communities Across Product Teams', summary: 'Maintain professional learning without recreating a functional approval queue.', concepts: ['communities-of-practice', 'functional-structure', 'team-topologies'],
    situation: 'An organization moves specialists into product teams. Cross-team standards drift and junior engineers lose mentoring, so leaders propose returning everyone to functional queues. The choice is falsely framed as flow versus professional capability.',
    method: 'Keep delivery ownership in outcome-aligned teams while cultivating voluntary communities around real practice. Give communities time and stewardship, but distinguish shared learning from mandatory approval and delivery accountability.',
    caution: 'A community can become an exclusive club or shadow standards board. Observe who participates, whose knowledge counts, and whether guidance improves practice or merely adds review.',
    question: 'What best distinguishes a healthy community of practice from a functional gate?', options: ['It owns every delivery decision', 'It develops shared practice through participation', 'It has a larger budget', 'It reports to the CIO'], correct: 1, explanation: 'A community’s core mechanism is social learning and shared repertoire, not control of every delivery decision.',
  }),
];

export const systemsChangeLessons: Lesson[] = [
  makeLesson({
    id: 'l-s-01', title: 'From Events to Feedback Structure', summary: 'Build and challenge causal-loop explanations for recurring organizational behavior.', concepts: ['feedback-loops', 'system-archetypes', 'meadows-leverage'],
    situation: 'Incident demand leads teams to defer reliability work. Deferred work increases incidents, while temporary staffing reduces pressure just enough to postpone systemic change. A list of root causes misses the circular pattern and delay.',
    method: 'Graph measurable variables and signed causal links, close the reinforcing and balancing loops, mark delays, and compare the model with behavior over time. Use archetypes to generate questions, then select leverage only after seeking disconfirming evidence.',
    caution: 'A causal-loop diagram is a hypothesis, not proof. Boundary choices, missing stakeholders, and vague variables can predetermine the conclusion.',
    question: 'Why are delays important in feedback analysis?', options: ['They prove causality', 'They can make an intervention appear ineffective or cause overshoot', 'They remove uncertainty', 'They always create reinforcing loops'], correct: 1, explanation: 'Delayed effects obscure feedback and can trigger overreaction before an earlier intervention becomes visible.',
  }),
  makeLesson({
    id: 'l-s-02', title: 'Complexity and Safe-to-Fail Change', summary: 'Choose probes for complex conditions and rules for amplification, dampening, and stopping.', concepts: ['complex-adaptive-systems', 'cynefin', 'safe-to-fail-experiments'],
    situation: 'A division wants to copy one celebrated operating model across forty teams. Goals, dependencies, capability, and local constraints differ, and teams will adapt to the rollout itself. A single irreversible program hides that uncertainty.',
    method: 'Classify the decision context, run several coherent bounded probes, define observation windows and harm limits, and preserve enough variation to learn. Amplify favorable patterns only after checking local and system-level effects.',
    caution: '“Complex” does not mean leaderless, evidence-free, or harmless. Some constraints are clear, some expertise is analyzable, and affected people must have meaningful protection and voice.',
    question: 'Which feature makes an experiment safe-to-fail?', options: ['It is inexpensive', 'Leadership supports it', 'Failure is bounded, observable, and recoverable', 'It uses an agile team'], correct: 2, explanation: 'Safety comes from containment, observability, recovery, and stop conditions—not merely cost or method branding.',
  }),
  makeLesson({
    id: 'l-s-03', title: 'Boundaries, Variety, and Viability', summary: 'Use system boundaries, requisite variety, and viable-system recursion to test control designs.', concepts: ['general-systems-theory', 'ashby-requisite-variety', 'vsm-beer'],
    situation: 'A central operations center standardizes all responses to a diverse global product portfolio. Exceptions multiply because the controller sees less situational variety than the services it is expected to regulate.',
    method: 'Declare the system-in-focus and environment, compare disturbance variety with response variety, then decide what to attenuate, amplify, or delegate. Check operational autonomy, coordination, control, intelligence, and policy at each recursive level.',
    caution: 'Cybernetic vocabulary can dehumanize social systems if variety is treated as a count detached from knowledge, power, purpose, and lived consequences.',
    question: 'Ashby’s law implies an effective regulator needs:', options: ['More hierarchy', 'At least enough response variety for relevant disturbances', 'One standardized response', 'Complete prediction'], correct: 1, explanation: 'Only variety can absorb variety; the controller needs adequate responses or must reduce the variety it faces.',
  }),
  makeLesson({
    id: 'l-s-04', title: 'Decision-Making with Bounded Information', summary: 'Design realistic governance for limited attention, incomplete options, and competing mental models.', concepts: ['bounded-rationality', 'mental-models', 'decision-rights-raci'],
    situation: 'A portfolio board receives polished business cases once a year and selects the most legible proposals. Small experiments and emerging risks remain invisible because the process determines which options can be considered.',
    method: 'Map what information reaches the decision, who frames alternatives, search cost, time pressure, and revision cadence. Improve the choice environment and feedback instead of assuming more rational or more senior people will optimize globally.',
    caution: 'Bounded rationality describes constraints; it does not excuse secrecy, avoidable bias, or excluding people who hold essential evidence.',
    question: 'What is satisficing?', options: ['Maximizing every outcome', 'Choosing an acceptable option within cognitive and information limits', 'Avoiding all decisions', 'Delegating to an algorithm'], correct: 1, explanation: 'Satisficing selects an option that meets relevant thresholds when exhaustive global optimization is unavailable.',
  }),
];

export const flowReliabilityLessons: Lesson[] = [
  makeLesson({
    id: 'l-r-01', title: 'See the Flow Before Optimizing It', summary: 'Connect value-stream observation, WIP limits, queues, and the system constraint.', concepts: ['value-stream-mapping', 'wip-limits', 'queueing-variability', 'toc-bottleneck'],
    situation: 'Every specialist group reports high utilization, yet customer changes wait for weeks. More work starts whenever someone becomes free, ageing items accumulate, and managers fund the most visible busy team.',
    method: 'Follow one demand type from request to outcome, measure process and wait time, count WIP and blocked age, and identify the binding constraint. Limit starts, protect capacity from variability, and improve at the constraint first.',
    caution: 'Averages can hide classes of service and vulnerable users. A local WIP limit or capacity increase can simply move the queue, so measure the end-to-end system.',
    question: 'What usually happens as a variable service approaches full utilization?', options: ['Waiting falls linearly', 'Waiting grows nonlinearly', 'Throughput becomes unlimited', 'Variation disappears'], correct: 1, explanation: 'Variability and near-full utilization interact to create rapidly increasing and unstable queues.',
  }),
  makeLesson({
    id: 'l-r-02', title: 'Reliability as a Product Decision', summary: 'Use SLOs and error budgets to negotiate risk without promising perfection.', concepts: ['service-level-objectives', 'error-budgets', 'site-reliability-engineering'],
    situation: 'Product leaders want faster releases while operations asks for stability. Both sides use anecdotes, uptime hides failed user journeys, and incident severity is debated after every outage.',
    method: 'Define a user-relevant SLI and defensible SLO, derive the error budget, and agree the policy before the next incident. Inspect both aggregate performance and severe subgroup harm.',
    caution: 'An SLO is a chosen target, not an ethical permission slip. A healthy aggregate can conceal unacceptable failures, and error budgets must not reward preventable harm.',
    question: 'What is an error budget derived from?', options: ['Team capacity', 'The gap between perfect reliability and the SLO', 'Incident headcount', 'Deployment frequency'], correct: 1, explanation: 'The SLO sets tolerated unreliability; the gap to perfection becomes the budget used in a decision policy.',
  }),
  makeLesson({
    id: 'l-r-03', title: 'Platform as Product, Not Ticket Queue', summary: 'Design an internal developer platform around user journeys and cognitive load.', concepts: ['internal-developer-platform', 'platform-engineering', 'team-topologies', 'developer-experience'],
    situation: 'A “platform” team serves forty products through tickets and custom pipelines. A portal lists requests but users still need synchronous help, and the platform roadmap follows executive requests rather than developer evidence.',
    method: 'Research one developer journey, define a smallest viable platform, create a coherent paved road and escape hatch, publish service boundaries, and measure adoption, task success, feedback time, and cognitive load.',
    caution: 'Centralized abstractions can force product teams into the wrong model. Adoption should be earned through useful service, not compelled to make a dashboard look successful.',
    question: 'Which observation best indicates self-service?', options: ['A ticket portal exists', 'Users complete a supported journey without synchronous platform-team intervention', 'The platform has many tools', 'All teams are mandated to adopt'], correct: 1, explanation: 'Self-service is an interaction property: consumers can achieve an outcome through a supported interface without waiting for provider action.',
  }),
  makeLesson({
    id: 'l-r-04', title: 'Secure Flow and Service Management', summary: 'Combine continuous controls with service thinking while keeping accountable risk decisions.', concepts: ['devsecops', 'itil', 'devops'],
    situation: 'Security reviews happen at release time, service teams own incidents but not product priorities, and delivery teams treat controls as somebody else’s queue. Each group can demonstrate activity while the service remains slow and risky.',
    method: 'Map control objectives and service relationships onto the actual value stream. Automate repeatable evidence, name residual-risk ownership, connect incident learning to product decisions, and retain independent challenge where warranted.',
    caution: 'Automation is not assurance by itself, and a broad framework implemented as templates can create compliance theater. Evaluate whether controls change risk and whether practices improve service outcomes.',
    question: 'What should continuous control automation preserve?', options: ['A separate final gate for every change', 'Evidence, accountability, and an escalation path', 'Maximum tool count', 'Only developer speed'], correct: 1, explanation: 'Automation should make evidence timely and repeatable while keeping ownership and exception decisions explicit.',
  }),
];

export const governanceAiLessons: Lesson[] = [
  makeLesson({
    id: 'l-g-01', title: 'Governance Is Not Management', summary: 'Compare ISO/IEC 38500, COBIT, and decision rights without turning them into checklists.', concepts: ['iso-38500', 'cobit', 'it-governance'],
    situation: 'A governance committee approves project documents but cannot explain the technology outcomes it directs, how it oversees performance, or who owns decisions after launch. Management activity is mistaken for governing accountability.',
    method: 'Start with organizational purpose and the governing body’s accountability. Use ISO principles to frame direction and oversight, COBIT design factors to tailor a governance system, and explicit decision rights to connect intent to operation.',
    caution: 'Neither a framework catalogue nor a capability score proves effective governance. Evidence must show how direction, oversight, accountability, value, and risk operate in the real organization.',
    question: 'Which responsibility remains with a governing body?', options: ['Running every control', 'Writing every procedure', 'Direction, oversight, and accountability for organizational use of IT', 'Administering the service desk'], correct: 2, explanation: 'Management operates the system; the governing body remains accountable for direction and oversight.',
  }),
  makeLesson({
    id: 'l-g-02', title: 'Architecture and Adaptive Strategy', summary: 'Use TOGAF, Wardley mapping, and federation at the right decision scale.', concepts: ['togaf', 'wardley-mapping', 'federated-it'],
    situation: 'An enterprise has dozens of product roadmaps, duplicated capabilities, and a central architecture review that sees designs only after teams commit. Strategy slides and technical standards do not create a coherent path of change.',
    method: 'Map user needs and component evolution to expose strategic choices, define enterprise and local decision rights, then configure architecture work around useful transition decisions rather than exhaustive documentation.',
    caution: 'Maps and architectures are representations built from assumptions. They can centralize authority, omit frontline constraints, and become obsolete faster than their review cycles.',
    question: 'What should determine how much TOGAF method is used?', options: ['The maximum available artifact set', 'The decision, stakeholders, and change context', 'Certification level', 'Organization headcount alone'], correct: 1, explanation: 'The method should be configured to the decision and context; exhaustive use is neither required nor automatically valuable.',
  }),
  makeLesson({
    id: 'l-g-03', title: 'Measure Without Manufacturing the Number', summary: 'Design balanced evidence with SPACE, DevEx, EBM, and Goodhart’s Law.', concepts: ['space-framework', 'developer-experience', 'evidence-based-management', 'goodharts-law'],
    situation: 'Leadership creates one engineering productivity score tied to bonuses. Teams increase visible activity, shift work outside measured systems, and avoid difficult services while customer outcomes barely change.',
    method: 'Begin with a decision and outcome hypothesis. Triangulate perceptual, workflow, product, reliability, and capability evidence across levels. Inspect distributions and adaptation, and keep measures revisable.',
    caution: 'Every metric changes the system when attached to consequences. Balanced does not mean collecting everything; it means preserving enough independent evidence to notice gaming and harm.',
    question: 'What is the safest use of a DORA or SPACE measure?', options: ['Ranking individual engineers', 'Diagnosing a system and testing an improvement hypothesis', 'Setting one universal target', 'Determining compensation'], correct: 1, explanation: 'These frameworks support system learning; individual ranking increases distortion and exceeds what the measures establish.',
  }),
  makeLesson({
    id: 'l-g-04', title: 'Accountable Human–AI Organization Design', summary: 'Allocate AI work, human judgment, evaluation, and governance across the lifecycle.', concepts: ['human-ai-teaming', 'ai-governance-nist', 'sociotechnical-systems'],
    situation: 'Teams adopt assistants for coding, support, and analysis. Local throughput appears higher, but review work, evaluation, incident response, data boundaries, and accountability have shifted to poorly defined roles.',
    method: 'Map the joint human–AI task and affected groups, assign accountable owners, make uncertainty and override usable, evaluate benefits and harms, record residual risk, and monitor where the bottleneck and cognitive load move.',
    caution: 'A human “in the loop” is not meaningful oversight without time, competence, information, authority, and a viable non-AI path. NIST AI RMF adoption is not certification of safety or fairness.',
    question: 'Which condition makes human oversight meaningful?', options: ['A reviewer is named in policy', 'The model explains itself', 'The reviewer has information, time, authority, and an alternative action', 'Every output is logged'], correct: 2, explanation: 'Nominal review cannot govern an outcome unless the person can understand, intervene, and choose a viable alternative.',
  }),
];

export const expandedPaths: LearningPath[] = [
  { id: 'culture-human-systems', title: 'Culture and Human Systems', description: 'Motivation, culture, power, conflict, and learning communities for humane organization design.', effortHours: 2, prerequisitePathIds: ['foundations'], lessonIds: cultureHumanLessons.map(l => l.id), capstoneConceptId: 'psychological-safety' },
  { id: 'systems-change', title: 'Systems, Complexity and Change', description: 'Feedback, complexity, viable systems, bounded decisions, and safe-to-fail change.', effortHours: 2, prerequisitePathIds: ['foundations'], lessonIds: systemsChangeLessons.map(l => l.id), capstoneConceptId: 'safe-to-fail-experiments' },
  { id: 'flow-reliability-platforms', title: 'Flow, Reliability and Platforms', description: 'Observe delivery flow, manage reliability, build platform products, and integrate controls.', effortHours: 2, prerequisitePathIds: ['modern-toolkits'], lessonIds: flowReliabilityLessons.map(l => l.id), capstoneConceptId: 'internal-developer-platform' },
  { id: 'governance-measurement-ai', title: 'Governance, Measurement and AI', description: 'Govern technology, guide enterprise change, measure responsibly, and design accountable human–AI work.', effortHours: 2, prerequisitePathIds: ['systems-change', 'flow-reliability-platforms'], lessonIds: governanceAiLessons.map(l => l.id), capstoneConceptId: 'ai-governance-nist' },
];

export const expandedLessons: Lesson[] = [...cultureHumanLessons, ...systemsChangeLessons, ...flowReliabilityLessons, ...governanceAiLessons];
