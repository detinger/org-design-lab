import type { LearningPath, Lesson } from '@/domain/encyclopedia/schema';
import { expandedLessons, expandedPaths } from './expanded-paths';

// ─── Foundations learning path ───────────────────────────────────────────────

export const foundationsLessons: Lesson[] = [
  {
    id: 'l-f-01',
    title: 'Why Organisations Exist',
    summary: 'Coordination, division of labour, and the problem that organisations solve.',
    conceptIds: ['scientific-management', 'administrative-principles-fayol'],
    durationMinutes: 15,
    body: [
      { kind: 'heading', level: 2, text: 'The coordination problem' },
      { kind: 'text', content: 'All work beyond a single person requires coordination. When two people dig a trench, they need to decide where to start, which direction to dig, and how to avoid each other. As the task grows — building a city, running a hospital, maintaining a software platform — coordination becomes the dominant challenge. Organisations are coordination mechanisms.' },
      { kind: 'callout', variant: 'info', title: 'Key insight', content: 'Adam Smith observed in 1776 that ten pin-makers working cooperatively could produce 48,000 pins per day; individually, each would struggle to make 20. Division of labour multiplies output — but creates a new problem: coordination.' },
      { kind: 'heading', level: 2, text: 'What classical theorists argued' },
      { kind: 'text', content: 'Taylor, Fayol, and Weber each proposed different solutions to the coordination problem. Taylor: standardise the task; remove variation from execution. Fayol: clarify authority and structure; each person has one boss and a clear role. Weber: write it down; rules and documented procedures free coordination from personal relationships.' },
      { kind: 'heading', level: 2, text: 'The trade-off' },
      { kind: 'text', content: 'All three solutions work for certain types of work — stable, repetitive, well-understood tasks. They break down when the work itself is uncertain, variable, or requires continuous learning. A software incident response team cannot follow a script written for a different incident. A product team cannot plan requirements that do not yet exist. This is the root of the tension that shapes 120 years of management theory.' },
      { kind: 'studio-link', label: 'Try it: coordination vs. specialisation', description: 'Challenge C01 puts you in a university helpdesk: decide where specialisation pays off and where it multiplies hand-offs — the coordination problem Taylor, Fayol and Weber were each trying to solve.', to: '/challenges/c01-coordination-specialization' },
      { kind: 'concept-link', conceptId: 'scientific-management', label: 'Scientific Management' },
      { kind: 'concept-link', conceptId: 'bureaucracy-weber', label: "Weber's Bureaucracy" },
    ],
    quiz: [
      {
        id: 'q-f-01-1',
        text: 'Which best describes what an organisation solves?',
        options: [
          'The problem of creating value from nothing',
          'The coordination problem that arises when multiple people work together',
          'The problem of paying workers fairly',
          'The problem of satisfying shareholders',
        ],
        correctIndex: 1,
        explanation: 'Organisations are fundamentally coordination mechanisms — they allow groups to achieve outcomes that individuals cannot through division of labour and structured coordination.',
      },
      {
        id: 'q-f-01-2',
        text: 'Taylor\'s solution to the coordination problem focused primarily on:',
        options: [
          'Clarifying authority lines and hierarchy',
          'Writing formal rules and procedures',
          'Standardising the best method for each task through measurement',
          'Motivating workers through social relationships',
        ],
        correctIndex: 2,
        explanation: 'Taylor\'s scientific management identified the "one best way" for each task through time-and-motion studies, then standardised that method for all workers.',
      },
    ],
  },

  {
    id: 'l-f-02',
    title: 'Classical Structures: Hierarchy and Bureaucracy',
    summary: 'Authority, scalar chain, and why formal rules replaced personal loyalty.',
    conceptIds: ['administrative-principles-fayol', 'bureaucracy-weber'],
    durationMinutes: 20,
    body: [
      { kind: 'heading', level: 2, text: 'Fayol\'s insight: management is a discipline' },
      { kind: 'text', content: 'Henri Fayol was the first to argue that management itself — the activity of planning, organising, directing, and controlling — was a distinct discipline, separate from technical expertise. A brilliant engineer is not automatically a good manager. Fayol\'s fourteen principles include unity of command (one boss per employee), scalar chain (clear hierarchy), and span of control (the number of direct reports a manager can effectively supervise).' },
      { kind: 'callout', variant: 'recommendation', title: 'Apply this today', content: 'Audit your IT organisation: does each team member have one clear manager? Are escalation paths explicit? Does the reported span of control match actual management capacity? Violations of unity of command show up as conflicting priorities and diffuse accountability.' },
      { kind: 'heading', level: 2, text: 'Weber\'s insight: impersonal authority scales' },
      { kind: 'text', content: 'Max Weber observed that pre-modern organisations ran on personal loyalty or charismatic authority — both fragile and non-scalable. A bureaucracy based on rational-legal authority (rules, documented procedures, merit-based appointment) can function consistently regardless of who occupies a role. This is why ISO 27001 controls, COBIT policies, and change approval boards exist in IT governance.' },
      { kind: 'quote', text: 'The fully developed bureaucratic mechanism compares with other organisations exactly as does the machine with the non-mechanical modes of production.', attribution: 'Max Weber, Economy and Society (1922)' },
      { kind: 'callout', variant: 'warning', title: 'The iron cage', content: 'Weber himself warned that bureaucracy\'s efficiency could become self-perpetuating: procedures become ends in themselves. Goal displacement — where following process replaces achieving the goal — is the pathology of bureaucracy optimised for itself.' },
      { kind: 'interactive', vizId: 'span-of-control', caption: 'Change the span and the number of layers. Watch how many managers the same number of people needs and how many hops an escalation climbs — Fayol\'s scalar chain becomes arithmetic.' },
      { kind: 'concept-link', conceptId: 'administrative-principles-fayol', label: 'Fayol\'s Principles' },
      { kind: 'concept-link', conceptId: 'bureaucracy-weber', label: "Weber's Bureaucracy" },
    ],
    quiz: [
      {
        id: 'q-f-02-1',
        text: 'What does "unity of command" mean?',
        options: [
          'The whole organisation follows one set of values',
          'Each employee receives instructions from only one manager',
          'All commands are issued centrally',
          'There is one chain of command from the board to operations',
        ],
        correctIndex: 1,
        explanation: 'Unity of command (Fayol) means each person has exactly one direct superior. Violating it — common in matrix organisations — creates conflicting instructions and diffuse accountability.',
      },
    ],
  },

  {
    id: 'l-f-03',
    title: 'Contingency: There Is No One Best Way',
    summary: 'Why structure depends on environment, technology, and strategy.',
    conceptIds: ['contingency-theory', 'mintzberg-structures'],
    durationMinutes: 25,
    body: [
      { kind: 'heading', level: 2, text: 'The contingency argument' },
      { kind: 'text', content: 'By the 1960s, field research had made an uncomfortable discovery: highly successful organisations looked very different from each other, and applying one style universally produced failures. Burns and Stalker studied Scottish electronics firms. Those in stable markets succeeded with formal, hierarchical (mechanistic) structures. Those in rapidly changing markets needed flexible, collaborative (organic) structures.' },
      { kind: 'heading', level: 2, text: 'Lawrence and Lorsch: the same is true within one organisation' },
      { kind: 'text', content: 'Lawrence and Lorsch went further: even within one firm, different subunits needed different structures. A manufacturing department in a stable supply chain needs different coordination mechanisms than an R&D department facing high uncertainty. The challenge is not choosing one structure — it is managing the differentiation and integration of multiple structures within one organisation.' },
      { kind: 'callout', variant: 'info', title: 'IT implication', content: 'Most large IT departments contain both mechanistic and organic sub-structures: an IT operations centre (stable, rule-based, high accountability) alongside a product engineering lab (variable, experimental, high autonomy). The challenge is designing coordination between them, not forcing one model on both.' },
      { kind: 'heading', level: 2, text: "Mintzberg's configurations" },
      { kind: 'text', content: 'Henry Mintzberg synthesised contingency research into five structural archetypes: Simple Structure (small, entrepreneurial), Machine Bureaucracy (standardised processes, mass production), Professional Bureaucracy (expert autonomy, standardised skills — universities, law firms, hospitals), Divisionalised Form (autonomous divisions), and Adhocracy (innovation, project-based, mutual adjustment). Most IT departments are hybrids — operational IT is Machine Bureaucracy; software engineering is closer to Professional Bureaucracy or Adhocracy.' },
      { kind: 'interactive', vizId: 'org-structure-gallery', caption: 'Compare the core structural patterns on the same IT department. For each one, ask which coordination problem it solves and which one it creates.' },
      { kind: 'concept-link', conceptId: 'contingency-theory', label: 'Contingency Theory' },
      { kind: 'concept-link', conceptId: 'mintzberg-structures', label: "Mintzberg's Configurations" },
    ],
    quiz: [
      {
        id: 'q-f-03-1',
        text: 'An organic organisational structure is best suited for:',
        options: [
          'High-volume, stable, repetitive operations',
          'Regulated environments requiring documented compliance',
          'Rapidly changing environments requiring flexibility and adaptation',
          'Large organisations needing consistent processes across geographies',
        ],
        correctIndex: 2,
        explanation: 'Burns and Stalker found organic structures (lateral communication, fluid roles, expertise-based influence) outperformed mechanistic ones in rapidly changing environments.',
      },
      {
        id: 'q-f-03-2',
        text: 'Which Mintzberg configuration best describes a law firm or hospital?',
        options: ['Machine Bureaucracy', 'Simple Structure', 'Professional Bureaucracy', 'Adhocracy'],
        correctIndex: 2,
        explanation: 'Professional Bureaucracy coordinates through standardisation of skills (hiring and training qualified professionals) while giving them considerable autonomy in their work — characteristic of knowledge-intensive professional service firms.',
      },
    ],
  },

  {
    id: 'l-f-04',
    title: 'Systems Thinking: Feedback, Delays, and Leverage',
    summary: 'Why events are symptoms of structures, and how to find leverage points.',
    conceptIds: ['senge-learning-organization', 'meadows-leverage'],
    durationMinutes: 25,
    body: [
      { kind: 'heading', level: 2, text: 'Linear thinking vs systems thinking' },
      { kind: 'text', content: 'Conventional management analysis is linear: problem → cause → fix. Systems thinking observes that most management problems involve feedback loops, delays, and circular causality — a fix in one place creates a new problem elsewhere, or the problem resurfaces after the fix appears to have worked. This is not bad luck; it is system structure.' },
      { kind: 'heading', level: 2, text: 'Feedback loops and delays' },
      { kind: 'text', content: 'A reinforcing loop amplifies: quality drops → customers complain → engineers get pressure → rushing increases → quality drops further. A balancing loop regulates toward a goal: deployment speed increases → bugs increase → incidents increase → engineers slow down to stabilise → deployment speed adjusts. Delays make loops invisible: an IT team hires 10 engineers in response to a backlog, but onboarding takes 6 months, so the team overshoots and creates coordination overhead before the original backlog problem has been solved.' },
      { kind: 'callout', variant: 'warning', title: 'Classic system archetype: Shifting the Burden', content: 'A symptom is addressed repeatedly with a quick fix (firefighting, escalation, heroics). Each fix reduces the urgency of addressing the root cause. Over time, the fundamental solution atrophies and the organisation becomes dependent on the quick fix. DevOps\'s "stop the line" principle — pausing deployment when quality degrades — is a counter to this archetype.' },
      { kind: 'heading', level: 2, text: 'Meadows\' leverage points' },
      { kind: 'text', content: 'Meadows ranked twelve places to intervene in a system from least effective (numbers, parameters) to most effective (goals, paradigms). Counterintuitively, the most common interventions — adding resources, changing rules — are the least powerful. Information flows (#6) and system goals (#3) are often more effective and are typically cheaper. The implication: before allocating budget, ask whether the problem is a missing feedback loop or a misaligned incentive, not just a capacity shortfall.' },
      { kind: 'interactive', vizId: 'bottleneck-explorer', caption: 'Raise Development capacity and watch throughput stay flat; then raise the real constraint. This is the feedback structure behind "we hired and nothing got faster".' },
      { kind: 'concept-link', conceptId: 'senge-learning-organization', label: 'Learning Organization' },
      { kind: 'concept-link', conceptId: 'meadows-leverage', label: 'Leverage Points' },
    ],
    quiz: [
      {
        id: 'q-f-04-1',
        text: 'In Meadows\' leverage points, which intervention is generally most powerful?',
        options: [
          'Changing the numbers (parameters, constants)',
          'Changing the rules of the system',
          'Changing the goals of the system',
          'Adjusting the size of buffers',
        ],
        correctIndex: 2,
        explanation: 'Meadows ranked changing goals (#3) as one of the highest-leverage interventions. However, the most powerful (#1) is transcending paradigms — changing the fundamental mental model from which the system was designed.',
      },
    ],
  },

  {
    id: 'l-f-05',
    title: 'Cynefin: Choosing the Right Response',
    summary: 'Distinguish ordered from complex contexts and apply appropriate decision-making.',
    conceptIds: ['cynefin', 'meadows-leverage'],
    durationMinutes: 20,
    body: [
      { kind: 'heading', level: 2, text: 'The domain classification problem' },
      { kind: 'text', content: 'Most management failures are not failures of effort or intelligence — they are failures of context recognition. Best practices applied to complex situations produce rigid, inappropriate responses. Exploratory experiments applied to well-understood problems waste time. Cynefin provides a vocabulary for asking: what kind of problem is this?' },
      { kind: 'heading', level: 2, text: 'Clear and Complicated: ordered domains' },
      { kind: 'text', content: 'In Clear contexts (formerly called Simple), cause and effect are obvious to anyone. The response: sense-categorise-respond. Apply best practice. Example: provisioning a known server configuration. In Complicated contexts, cause and effect are analysable but require expertise. The response: sense-analyse-respond. Apply good practice — bring in experts. Example: diagnosing a performance regression.' },
      { kind: 'heading', level: 2, text: 'Complex: emergent order' },
      { kind: 'text', content: 'In Complex contexts, cause and effect are entangled — you can only identify the relationship in retrospect. No best practice applies. The response: probe-sense-respond. Run safe-to-fail experiments. Example: adopting a new development methodology, designing a new team structure, entering a new market.' },
      { kind: 'callout', variant: 'recommendation', title: 'Safe-to-fail design', content: 'A safe-to-fail experiment is designed so its failure does not cascade — it is contained, reversible, and observable. It is not the same as "low stakes." Define in advance: what does success look like? What does failure look like? What amplifies a successful probe into broader adoption? What dampens a failing probe before it spreads?' },
      { kind: 'heading', level: 2, text: 'Chaotic: no perceivable order' },
      { kind: 'text', content: 'In Chaotic contexts (crisis, collapse, major incident), cause-effect relationships are absent or irrelevant. The response: act-sense-respond. Establish order, then assess. Example: an active data breach or major infrastructure failure requires action before full diagnosis is possible.' },
      { kind: 'studio-link', label: 'Try it: classify real IT situations', description: 'Challenge C09 gives you a set of IT decisions to place in Cynefin domains — with explanations for each.', to: '/challenges/c09-cynefin-domain' },
      { kind: 'concept-link', conceptId: 'cynefin', label: 'Cynefin Framework' },
    ],
    quiz: [
      {
        id: 'q-f-05-1',
        text: 'Which response is appropriate in a Complex domain?',
        options: [
          'Apply the established best practice',
          'Bring in experts to analyse the cause-effect chain',
          'Act immediately to establish order',
          'Run safe-to-fail experiments and observe the response',
        ],
        correctIndex: 3,
        explanation: 'Complex domains lack predictable cause-effect relationships. The right approach is probe-sense-respond: run multiple small, contained experiments and amplify what works while dampening what fails.',
      },
    ],
  },

  {
    id: 'l-f-06',
    title: 'Conway\'s Law and the Architecture–Structure Link',
    summary: 'Why team boundaries become system boundaries, and how to use this deliberately.',
    conceptIds: ['conways-law', 'team-topologies'],
    durationMinutes: 20,
    body: [
      { kind: 'heading', level: 2, text: 'The observation' },
      { kind: 'text', content: 'In 1968, Melvin Conway observed that any organisation that designs a system will produce a design that mirrors the organisation\'s communication structure. A team of five developers can produce one integrated system. Five teams of five developers, coordinating through formal handoffs, will produce five subsystems with an interface layer. This is not a failure of engineering — it is a structural consequence.' },
      { kind: 'quote', text: 'Organizations which design systems... are constrained to produce designs which are copies of the communication structures of these organizations.', attribution: 'Melvin Conway, "How Do Committees Invent?" (1968)' },
      { kind: 'heading', level: 2, text: 'The Inverse Conway Manoeuvre' },
      { kind: 'text', content: 'If architecture mirrors team structure, then designing the team structure first can produce the desired architecture. This is the Inverse Conway Manoeuvre: decide what architecture you want, then design teams that will naturally produce it through their normal communication patterns. This is the central design principle behind Team Topologies.' },
      { kind: 'callout', variant: 'info', title: 'Empirical support', content: 'MacCormack et al. (2012) studied 4000+ open-source software projects and found statistically significant evidence that modular organisational structure produced modular software architecture. Conway\'s Law is not just an aphorism.' },
      { kind: 'heading', level: 2, text: 'IT implication' },
      { kind: 'text', content: 'If your IT organisation is divided by technology layer (frontend team, backend team, data team, QA team), your software will have clear layer boundaries — and every customer-facing feature needs all of those teams. Reorganising around products or value streams (each team owns frontend, backend, data and quality for one product) produces a more product-aligned architecture. The architecture follows the team structure, and so does the path every change has to take.' },
      { kind: 'interactive', vizId: 'handoff-path', caption: 'Follow one checkout change through component teams, then switch to a stream-aligned team. Compare the hand-offs and the days spent waiting — the work itself barely changes.' },
      { kind: 'studio-link', label: 'Try it: a checkout change that crosses seven teams', description: 'Work through the E-commerce case: component teams split every checkout change across frontend, API, database, QA, security and release. Decide where the team boundaries should run, then compare your reasoning with the debrief.', to: '/cases/ecommerce-platform' },
      { kind: 'concept-link', conceptId: 'conways-law', label: "Conway's Law" },
      { kind: 'concept-link', conceptId: 'team-topologies', label: 'Team Topologies' },
    ],
    quiz: [
      {
        id: 'q-f-06-1',
        text: 'What is the Inverse Conway Manoeuvre?',
        options: [
          'Designing software architecture first and then letting teams form around it',
          'Deliberately designing team structure to produce the desired software architecture',
          'Using Conway\'s Law to justify the current org structure',
          'Breaking Conway\'s Law through better communication tooling',
        ],
        correctIndex: 1,
        explanation: 'The Inverse Conway Manoeuvre uses Conway\'s Law as a design tool: decide the architecture you want, then design the team structure that will naturally produce it through communication patterns.',
      },
    ],
  },

  {
    id: 'l-f-07',
    title: 'Designing for Alignment: The Star Model',
    summary: 'Why changing structure alone rarely works, and how to align all five design dimensions.',
    conceptIds: ['star-model', 'contingency-theory'],
    durationMinutes: 20,
    body: [
      { kind: 'heading', level: 2, text: 'The structural fix fallacy' },
      { kind: 'text', content: 'Most organisational change programmes change the structure — the org chart — and leave everything else in place. Reporting lines change; reward systems, processes, people practices, and leadership behaviours do not. Months later, the organisation operates much like it did before, and leaders attribute the failure to "resistance to change" rather than structural misalignment.' },
      { kind: 'heading', level: 2, text: 'Galbraith\'s Star: all five matter' },
      { kind: 'text', content: 'Jay Galbraith\'s Star Model identifies five mutually reinforcing design choices: Strategy (capability priorities and direction), Structure (power and authority), Processes and lateral capability (how information flows and coordination works), Reward systems (what is incentivised), and People practices (skills and development). Changing structure without aligning processes and rewards produces a mismatch: teams are organised for collaboration but rewarded for individual performance.' },
      { kind: 'callout', variant: 'warning', title: 'Common misalignment patterns in IT', content: 'Platform team structure (collaborative, shared responsibility) + individual performance rankings (competitive, siloed) = undermined collaboration. Product team structure (end-to-end ownership) + project-based funding (features over outcomes) = continuous scope anxiety. Agile ceremonies + annual waterfall budgeting = planning that never reaches the team.' },
      { kind: 'heading', level: 2, text: 'Applying the Star Model' },
      { kind: 'text', content: 'Before any structural change: audit all five star points for alignment with the intended design. A platform transformation that changes only the structure without updating the reward system, the portfolio planning process, or the hiring criteria for platform team roles is likely to fail not because the structure was wrong but because the supporting systems were not aligned.' },
      { kind: 'studio-link', label: 'Try it: the flagship case', description: 'The E-commerce checkout case asks you to diagnose the structure and choose a redesign. Use the Star Model as a checklist in the debrief: what besides structure would have to change?', to: '/cases/ecommerce-platform' },
      { kind: 'concept-link', conceptId: 'star-model', label: 'Galbraith Star Model' },
    ],
    quiz: [
      {
        id: 'q-f-07-1',
        text: 'A team is reorganised into a product-aligned structure but the reward system still ranks individuals against each other. According to the Star Model, what is the problem?',
        options: [
          'The structure choice was incorrect',
          'There is a misalignment between structure and reward systems',
          'The people practices need updating',
          'The strategy is not clear enough',
        ],
        correctIndex: 1,
        explanation: 'The Star Model requires all five design points to be mutually aligned. Structure and reward systems are independent Star points — changing one without changing the other creates a mismatch that undermines the structural intent.',
      },
    ],
  },
];

export const foundationsPath: LearningPath = {
  id: 'foundations',
  title: 'Foundations of Organisation Design',
  description: 'Classical theory, contingency, systems thinking, Conway\'s Law, and alignment. Build the conceptual vocabulary for reasoning about IT organisational design across all frameworks.',
  effortHours: 3.5,
  prerequisitePathIds: [],
  lessonIds: foundationsLessons.map(l => l.id),
  capstoneConceptId: 'star-model',
  capstoneChallengeId: 'c04-contingency-response',
};

// ─── Modern toolkits learning path ───────────────────────────────────────────

export const modernToolkitsLessons: Lesson[] = [
  {
    id: 'l-m-01',
    title: 'From Projects to Products: The Team Ownership Shift',
    summary: 'How the product operating model changes what teams own and how they are structured.',
    conceptIds: ['team-topologies', 'conways-law'],
    durationMinutes: 20,
    body: [
      { kind: 'heading', level: 2, text: 'The project model\'s hidden cost' },
      { kind: 'text', content: 'In the traditional IT project model, a team forms for a project, builds the feature, and disbands or moves on. The product is then "run" by a separate operations team that did not build it. This creates a knowledge boundary: the people who know why decisions were made are gone, and the people running it have no context. Every new project starts from scratch with a new team that will produce software mirroring its new communication structure.' },
      { kind: 'heading', level: 2, text: 'Long-lived product teams' },
      { kind: 'text', content: 'The product operating model forms long-lived, stable teams around a product or customer journey. The same team that builds the product runs it — "you build it, you run it." This creates a feedback loop: when a team suffers from its own poor deployment practices, it fixes them. When a team deploys a feature and sees it fail in production, it learns immediately.' },
      { kind: 'heading', level: 2, text: 'Team Topologies: designing for fast flow' },
      { kind: 'text', content: 'Skelton and Pais observed that most IT reorganisations create new teams without asking what type of work each team should do, what cognitive load is reasonable, and what kind of relationship two teams should have. Team Topologies provides a vocabulary for these questions: team type (stream-aligned, platform, enabling, complicated-subsystem) and interaction mode (collaboration, x-as-a-service, facilitating).' },
      { kind: 'concept-link', conceptId: 'team-topologies', label: 'Team Topologies' },
      { kind: 'studio-link', label: 'Try it: from technology teams to outcome teams', description: 'The SaaS Startup Scaling case: ninety people organised as Frontend, Backend and Infrastructure, with founders approving everything. Decide which teams should own which customer outcome — and what the founders keep.', to: '/cases/saas-startup-scaling' },
    ],
    quiz: [
      {
        id: 'q-m-01-1',
        text: 'Which Team Topologies team type is responsible for a complete user journey or business domain from ideation to production?',
        options: [
          'Platform team',
          'Enabling team',
          'Stream-aligned team',
          'Complicated-subsystem team',
        ],
        correctIndex: 2,
        explanation: 'Stream-aligned teams own a flow of work from a business domain — they are responsible end-to-end for a product or customer journey, including deployment and operation.',
      },
    ],
  },

  {
    id: 'l-m-02',
    title: 'Four Team Types and Three Interaction Modes',
    summary: 'Deep-dive on Team Topologies\' core vocabulary with IT examples.',
    conceptIds: ['team-topologies'],
    durationMinutes: 30,
    body: [
      { kind: 'heading', level: 2, text: 'Stream-aligned team' },
      { kind: 'text', content: 'The default team type. Aligned to a continuous flow of work from a business domain: a product, a service, or a user journey. Should be able to build, deploy, and operate independently. Owns the full capability stack needed for its domain. Cannot be permanently dependent on another team without creating bottlenecks.' },
      { kind: 'heading', level: 2, text: 'Platform team' },
      { kind: 'text', content: 'Provides internal services that reduce the cognitive load of stream-aligned teams. Runs the platform as a product — with a roadmap, user research (stream teams are the users), and service agreements. The platform team should make it easier to do the right thing than the wrong thing — the "golden path" principle.' },
      { kind: 'heading', level: 2, text: 'Enabling team' },
      { kind: 'text', content: 'Temporarily assists stream-aligned teams to acquire new capabilities (security practices, observability, test automation). The enabling team\'s goal is to make itself unnecessary — once the capability is transferred, the enabling team moves on. Not a permanent dependency or approval gate.' },
      { kind: 'heading', level: 2, text: 'Complicated-subsystem team' },
      { kind: 'text', content: 'Maintains a technically complex subsystem requiring specialist expertise that would be too expensive or risky for stream-aligned teams to own themselves. Examples: a real-time payments engine, a machine learning inference service, a cryptographic key management system. Stream-aligned teams use the subsystem as a service.' },
      { kind: 'heading', level: 2, text: 'Three interaction modes' },
      { kind: 'text', content: 'Collaboration: both teams work jointly on a problem; high bandwidth; appropriate for discovery and initial service design. Should be time-bounded — permanent collaboration is a dependency. X-as-a-Service: one team provides a service with a clear API; the consumer team self-serves; low bandwidth. Facilitating: enabling team helps another team; one-directional capability transfer; ends when the capability is established.' },
      { kind: 'interactive', vizId: 'tt-interactions', caption: 'Step through the four team types and the three ways two teams can work together. Notice which interactions carry an end date.' },
      { kind: 'callout', variant: 'recommendation', title: 'Design the interaction, not just the org chart', content: 'Two teams that are "related" on an org chart may have any of three interaction modes — or may be inappropriately in permanent collaboration where X-as-a-Service would be healthier. Make the interaction mode an explicit design choice.' },
      { kind: 'studio-link', label: 'Try it: name the team types', description: 'The Campus IT case has a service desk, an identity team, an endpoint team and a security office. Decide which should be stream-aligned, platform or enabling, and which interaction mode each pair needs.', to: '/cases/campus-it' },
      { kind: 'concept-link', conceptId: 'team-topologies', label: 'Team Topologies' },
    ],
    quiz: [
      {
        id: 'q-m-02-1',
        text: 'An enabling team\'s goal should be:',
        options: [
          'To become a permanent support function for stream-aligned teams',
          'To build the most technically sophisticated platform services',
          'To transfer capability to stream-aligned teams and then move on',
          'To audit and approve stream-aligned team practices',
        ],
        correctIndex: 2,
        explanation: 'Enabling teams are designed to be temporary — they help stream-aligned teams build specific capabilities, then step back. Permanent enabling teams become approval gates or bottlenecks.',
      },
      {
        id: 'q-m-02-2',
        text: 'Which interaction mode is most appropriate for a mature, stable platform providing infrastructure services?',
        options: ['Collaboration', 'X-as-a-Service', 'Facilitating', 'Direct supervision'],
        correctIndex: 1,
        explanation: 'X-as-a-Service is appropriate when a platform team provides a well-defined service with a clear API that consumer teams can use without constant coordination. High-bandwidth Collaboration is reserved for discovery and new service design.',
      },
    ],
  },

  {
    id: 'l-m-03',
    title: 'Mandate Mapping with Org Topologies',
    summary: 'Diagnose what teams are actually empowered to own, not just what they are called.',
    conceptIds: ['org-topologies', 'team-topologies'],
    durationMinutes: 25,
    body: [
      { kind: 'heading', level: 2, text: 'What mandate mapping reveals' },
      { kind: 'text', content: 'Two IT teams can both be called "stream-aligned" with identical org charts, yet one team waits for product management to write requirements while the other owns discovery to deployment. The team type label has not changed; the mandate has. Org Topologies makes this visible.' },
      { kind: 'heading', level: 2, text: 'The two axes' },
      { kind: 'text', content: 'Skills mandate (x-axis): how much skill variety does the team integrate? Functional (one discipline) → Multi-Skill (several disciplines) → End-to-End (all skills for a value stream) → Expanding (growing with new needs). Work mandate (y-axis): what breadth of outcome is the team accountable for? Tasks (execute assigned items) → Capabilities (build and own a capability) → Partial Solution (part of a customer outcome) → Whole Solution (complete customer outcome).' },
      { kind: 'heading', level: 2, text: '16 cells, three topology groups' },
      { kind: 'text', content: 'TASKS-1 through CAPS-2 form the Resource topology group: teams execute defined work, supported by external product or delivery management. CAPS-3 through PART-2 form the Delivery topology group: teams own capabilities and partial solutions with some end-to-end responsibility. PART-3 through WHOLE-4 form the Adaptive topology group: teams own complete outcomes and adapt their work based on customer feedback.' },
      { kind: 'callout', variant: 'info', title: 'Terminology note', content: 'The current Org Topologies framework uses TASKS/CAPS/PART/WHOLE codes. The course slides may show older codes (Y0, A1, B2, C3) from before 2025. These refer to the same cells with different notation. Verify current terminology at orgtopologies.com.' },
      { kind: 'heading', level: 2, text: 'The MADE process' },
      { kind: 'text', content: 'Map current team positions → Assess fit to your strategy → Design target state → Elevate through specific experiments. MADE is a conversation tool, not a reclassification exercise. Moving from TASKS-1 to PART-3 requires explicit decisions about decision rights, product ownership, skill investment, and management behaviour change — not just a new label.' },
      { kind: 'studio-link', label: 'Try it: compare three lenses in a memo', description: 'Challenge C24 asks you to analyse one organisation with a classical hierarchy, Team Topologies and Org Topologies, and to say what each lens sees that the others miss — including mandates.', to: '/challenges/c24-compare-frameworks' },
      { kind: 'concept-link', conceptId: 'org-topologies', label: 'Org Topologies' },
    ],
    quiz: [
      {
        id: 'q-m-03-1',
        text: 'A team is labelled "product team" but receives a prioritised feature list from a product manager and has no access to user research. Where does it sit in Org Topologies?',
        options: ['WHOLE-4', 'TASKS-1 or CAPS-1', 'PART-2 or PART-3', 'CAPS-3'],
        correctIndex: 1,
        explanation: 'The team is executing assigned tasks (TASKS level) with limited skills mandate integration — it is in the Resource topology group, despite the "product team" label. The mandate, not the name, determines the Org Topologies position.',
      },
    ],
  },

  {
    id: 'l-m-04',
    title: 'Lean Flow and the Delivery Pipeline',
    summary: 'Value stream mapping, WIP limits, and flow metrics applied to IT delivery.',
    conceptIds: ['lean-thinking', 'kanban-method', 'toc-bottleneck'],
    durationMinutes: 25,
    body: [
      { kind: 'heading', level: 2, text: 'Where does delivery time go?' },
      { kind: 'text', content: 'Value-stream mapping studies in software delivery frequently find that only a small fraction of total lead time is spent doing actual work (practitioner reports vary widely — measure your own). The rest is spent waiting: waiting for review, waiting for approval, waiting in a queue, waiting for the build. This is not individual laziness — it is system design. Batch processing, large hand-offs, and unlimited work-in-progress create queues that dwarf the actual work time.' },
      { kind: 'interactive', vizId: 'handoff-path', caption: 'A value stream in miniature: each box shows days of work and days of waiting. Most of the lead time is queueing between teams, not work.' },
      { kind: 'heading', level: 2, text: 'Value stream mapping for delivery' },
      { kind: 'text', content: 'Map every step from "idea committed to backlog" to "deployed to production." For each step, record: process time (actual work), wait time (time before work starts), and quality (rework rate). Sum them: if process time = 4 hours and total lead time = 10 days, flow efficiency is 5%. This number is both humbling and actionable.' },
      { kind: 'heading', level: 2, text: 'Little\'s Law and WIP limits' },
      { kind: 'text', content: 'Little\'s Law: Average Cycle Time = Average WIP / Average Throughput. This is a mathematical identity — not a guideline. If you want to reduce cycle time, reduce WIP. A Kanban board with WIP limits enforces this: when a column is full, the team must finish before starting. This is uncomfortable and exactly the point — it forces the question "what is blocking us?" rather than "what can we start next?"' },
      { kind: 'heading', level: 2, text: 'The constraint (TOC)' },
      { kind: 'text', content: 'Theory of Constraints adds precision: among all the steps in your value stream, one is the binding constraint. Every minute lost at the constraint is a minute lost from total throughput. Every minute saved elsewhere is an illusion. Find the step with the longest queue and highest utilisation — that is your constraint. Invest there first, not at the step that is most technically interesting.' },
      { kind: 'interactive', vizId: 'bottleneck-explorer', caption: 'Find the stage that limits throughput, add capacity there, and compare with adding it anywhere else. Then look at utilisation: the constraint is the only stage running at 100%.' },
      { kind: 'concept-link', conceptId: 'lean-thinking', label: 'Lean Thinking' },
      { kind: 'concept-link', conceptId: 'kanban-method', label: 'Kanban Method' },
      { kind: 'concept-link', conceptId: 'toc-bottleneck', label: 'Theory of Constraints' },
    ],
    quiz: [
      {
        id: 'q-m-04-1',
        text: 'Your delivery pipeline has these average stage times: Dev (3 days), Code Review (1 day), QA (5 days), Deploy (0.5 days). Where should you focus improvement effort first?',
        options: [
          'Dev — it is the largest block',
          'Code Review — it is the fastest bottleneck to fix',
          'QA — it is the binding constraint with highest wait time',
          'Deploy — automating it is easiest',
        ],
        correctIndex: 2,
        explanation: 'TOC says focus on the binding constraint — the step that limits total throughput. QA has the longest stage time; improving it will reduce total lead time. Improving deploy (0.5 days) saves half a day per cycle; QA improvement can save 5 days.',
      },
    ],
  },

  {
    id: 'l-m-05',
    title: 'DevOps, DORA, and Measuring Delivery Health',
    summary: 'The four key metrics, what they predict, and how to avoid teaching to the test.',
    conceptIds: ['devops', 'dora-metrics', 'platform-engineering'],
    durationMinutes: 25,
    body: [
      { kind: 'heading', level: 2, text: 'The wall between development and operations' },
      { kind: 'text', content: 'Development wants to deploy frequently; operations wants stable systems. Before DevOps, these goals were managed by separate departments with different reporting lines, incentives, and tooling. The result: infrequent, high-risk deployments; long lead times; slow recovery from failure; a blame cycle across the wall when something went wrong.' },
      { kind: 'heading', level: 2, text: 'The three ways' },
      { kind: 'text', content: 'Gene Kim\'s Three Ways describe DevOps as a flow principle: (1) Flow — optimise end-to-end from development to operations; (2) Feedback — create fast feedback loops from production back to development; (3) Continual Learning — blameless post-mortems, experimentation, shared improvement. CALMS adds: Culture (breaking the wall), Automation (repeatable deployments), Lean (flow and WIP limits), Measurement (instrument everything), Sharing (make knowledge available).' },
      { kind: 'heading', level: 2, text: 'DORA metrics' },
      { kind: 'text', content: 'Forsgren, Humble, and Kim\'s research identified four metrics that distinguish elite from low-performing organisations: Deployment Frequency (how often?), Lead Time for Changes (commit to production), Mean Time to Recover (how long to restore service?), Change Failure Rate (what % of changes cause problems?). Key finding: high frequency and low failure rate are not in conflict — high-frequency deployers have lower failure rates because smaller changes are safer.' },
      { kind: 'callout', variant: 'warning', title: 'Goodhart\'s Law applies', content: 'When DORA metrics become performance targets, teams game them. Deployment frequency can be inflated by merging empty commits. MTTR can be "improved" by closing incidents before they are resolved. Use DORA metrics as diagnostic instruments, not performance targets tied to compensation.' },
      { kind: 'heading', level: 2, text: 'Platform engineering: scaling DevOps' },
      { kind: 'text', content: 'DevOps practices require tooling investment that each team cannot afford individually. Platform engineering provides a self-service Internal Developer Platform that makes the right thing easy: pre-configured CI/CD, one-click environment provisioning, standardised observability. The platform team is a Team Topologies platform team; the IDP is their product; stream-aligned teams are their customers.' },
      { kind: 'studio-link', label: 'Try it: a platform that is really a queue', description: 'The Platform Team Overload case: one platform team, forty product teams, tickets everywhere. Diagnose it, then redesign it as a product.', to: '/cases/platform-team-overload' },
      { kind: 'concept-link', conceptId: 'devops', label: 'DevOps' },
      { kind: 'concept-link', conceptId: 'dora-metrics', label: 'DORA Metrics' },
    ],
    quiz: [
      {
        id: 'q-m-05-1',
        text: 'DORA research found that elite software delivery organisations have:',
        options: [
          'High deployment frequency AND high change failure rate',
          'Low deployment frequency AND low change failure rate',
          'High deployment frequency AND low change failure rate',
          'Low deployment frequency AND fast MTTR',
        ],
        correctIndex: 2,
        explanation: 'Counter-intuitive but research-validated: high-frequency deployers have LOWER failure rates. Small, frequent changes are easier to validate and roll back than large, infrequent deployments.',
      },
    ],
  },

  {
    id: 'l-m-06',
    title: 'LeSS and Multi-Team Single-Product Design',
    summary: 'One product backlog, feature teams, and the structural requirements for scaling Scrum.',
    conceptIds: ['less', 'agile-manifesto', 'team-topologies'],
    durationMinutes: 25,
    body: [
      { kind: 'heading', level: 2, text: 'The multi-team product problem' },
      { kind: 'text', content: 'When a single product grows beyond one team\'s capacity, organisations typically split it into component teams (frontend, backend, database, QA) or into feature teams (each owning a complete slice of functionality). Component teams produce integration problems — features require coordination across all teams. Feature teams produce alignment problems — how does one Product Owner manage eight teams? LeSS is the organisational design answer for the latter.' },
      { kind: 'heading', level: 2, text: 'LeSS rules: minimal structure' },
      { kind: 'text', content: 'LeSS is explicit about what it requires and what it prohibits. Required: one Product Owner, one Product Backlog, one Sprint, one integrated Increment per Sprint, long-lived cross-functional feature teams. Prohibited: component teams (they reintroduce integration waste), team-level backlogs (they reintroduce alignment waste), separate sprint reviews per team (they fragment the integrated increment). These rules are not arbitrary — each one prevents a specific failure mode.' },
      { kind: 'callout', variant: 'warning', title: 'LeSS requires restructuring', content: 'A common LeSS failure is adopting ceremonies without the structural changes. Teams that run LeSS events but retain component ownership, team-level backlogs, and separate product owners are running a ceremony layer over an unchanged structure. LeSS predicts this will not improve outcomes.' },
      { kind: 'heading', level: 2, text: 'LeSS Huge: requirement areas' },
      { kind: 'text', content: 'For very large products (>8 teams), LeSS Huge introduces Requirement Areas — major areas of the product from a customer perspective. Each area has an Area Product Owner and an Area Backlog within the overall product. This is qualitatively different from LeSS, not just bigger — it requires different coordination mechanisms and deliberate work to keep areas from becoming de facto independent products.' },
      { kind: 'studio-link', label: 'Try it: why copying a scaling model fails', description: 'Challenge C23 examines an organisation that copied a famous scaling model without its context. Use the LeSS rules above to explain what it copied, what it left out and what that cost.', to: '/challenges/c23-spotify-copy-wrong' },
      { kind: 'concept-link', conceptId: 'less', label: 'LeSS Framework' },
    ],
    quiz: [
      {
        id: 'q-m-06-1',
        text: 'LeSS explicitly prohibits which of the following?',
        options: [
          'Multiple Scrum Masters',
          'Component teams with narrow technical scope',
          'Cross-functional feature teams',
          'Regular Sprint Reviews',
        ],
        correctIndex: 1,
        explanation: 'LeSS prohibits component teams because they reintroduce the integration waste and slow feature delivery that LeSS is designed to eliminate. Feature teams that own end-to-end slices are required.',
      },
    ],
  },

  {
    id: 'l-m-07',
    title: 'OKRs, Culture, and Making Change Stick',
    summary: 'Aligning goals, Schein\'s culture levels, and how organisational change actually works.',
    conceptIds: ['okr', 'schein-culture', 'star-model', 'psychological-safety'],
    durationMinutes: 25,
    body: [
      { kind: 'heading', level: 2, text: 'Why transformations stall' },
      { kind: 'text', content: 'Most organisational transformations stall not because the new structure was wrong but because the goal system, culture, and management behaviours did not change with it. Teams are put in new structures but measured on old metrics. Leaders declare "we are Agile now" but continue to demand quarterly commitment plans. Engineers join platform teams but are promoted based on individual code output rather than team adoption.' },
      { kind: 'heading', level: 2, text: 'OKRs as outcome anchors' },
      { kind: 'text', content: 'OKRs work when they connect structural change to outcome accountability. A platform transformation OKR: Objective — become the most trusted internal platform in the company. KR1: stream-aligned team NPS for platform services reaches +40. KR2: mean time to provision a new environment drops from 5 days to 2 hours. KR3: zero bespoke CI/CD pipelines in use by stream-aligned teams. These KRs make the transformation concrete and measurable, without prescribing method.' },
      { kind: 'heading', level: 2, text: 'Schein: the culture layer that matters' },
      { kind: 'text', content: 'Schein\'s three levels remind us that most culture-change attempts stay at level 1 (artifacts — new posters, new names, new ceremonies). The actual change required is at level 3: basic assumptions about what is valued, what behaviour is rewarded, and what happens when things go wrong. Basic assumptions change through: consistent leadership modelling over time, structural reinforcement (reward systems, promotion criteria), and repeated experience of a different pattern.' },
      { kind: 'callout', variant: 'recommendation', title: 'Psychological safety as a precondition', content: 'If engineers are afraid to report problems, admit uncertainty, or challenge architectural decisions, no structural change will reach its potential. Psychological safety is not a nice-to-have; it is a prerequisite for the learning behaviour that adaptive, product-oriented organisations require.' },
      { kind: 'interactive', vizId: 'schein-iceberg', caption: 'Open each level of the iceberg. Sort the IT examples into artifacts, espoused values and basic assumptions, and notice why most culture programmes stop at level one.' },
      { kind: 'concept-link', conceptId: 'okr', label: 'OKRs' },
      { kind: 'concept-link', conceptId: 'schein-culture', label: "Schein's Culture Model" },
      { kind: 'concept-link', conceptId: 'psychological-safety', label: 'Psychological Safety' },
    ],
    quiz: [
      {
        id: 'q-m-07-1',
        text: 'Schein\'s three levels of culture are:',
        options: [
          'Values, norms, and behaviours',
          'Artifacts, espoused values, and basic assumptions',
          'Leadership, management, and staff culture',
          'Strategy, structure, and processes',
        ],
        correctIndex: 1,
        explanation: 'Schein\'s model has three levels: Artifacts (visible, observable); Espoused values (stated beliefs); Basic assumptions (tacit, unconscious — the deepest and most resistant-to-change level).',
      },
    ],
  },
];

export const modernToolkitsPath: LearningPath = {
  id: 'modern-toolkits',
  title: 'Modern Structural Toolkits',
  description: 'Team Topologies, Org Topologies, LeSS, Lean delivery, DevOps, DORA, and OKRs. Practical frameworks for designing product-oriented IT organisations.',
  effortHours: 3,
  prerequisitePathIds: ['foundations'],
  lessonIds: modernToolkitsLessons.map(l => l.id),
  capstoneConceptId: 'team-topologies',
  capstoneChallengeId: 'c24-compare-frameworks',
};

// ─── Combined exports ─────────────────────────────────────────────────────────

export const ALL_LESSONS: Lesson[] = [...foundationsLessons, ...modernToolkitsLessons, ...expandedLessons];
/** Order: foundations → modern toolkits → systems/culture/change → flow/governance/AI. */
export const ALL_PATHS: LearningPath[] = [foundationsPath, modernToolkitsPath, ...expandedPaths];

export const LESSON_BY_ID = new Map<string, Lesson>(ALL_LESSONS.map(l => [l.id, l]));
export const PATH_BY_ID  = new Map<string, LearningPath>(ALL_PATHS.map(p => [p.id, p]));

export function getLesson(id: string): Lesson | undefined {
  return LESSON_BY_ID.get(id);
}

export function getPath(id: string): LearningPath | undefined {
  return PATH_BY_ID.get(id);
}

export function getLessonsForPath(pathId: string): Lesson[] {
  const path = PATH_BY_ID.get(pathId);
  if (!path) return [];
  return path.lessonIds.map(id => LESSON_BY_ID.get(id)).filter((l): l is Lesson => l !== undefined);
}

/** Lessons that cover a concept and contain a quiz — the runnable exercises for an article. */
export function getQuizLessonsForConcept(conceptId: string): Lesson[] {
  return ALL_LESSONS.filter(l => l.conceptIds.includes(conceptId) && (l.quiz?.length ?? 0) > 0);
}

export function getPathForLesson(lessonId: string): LearningPath | undefined {
  return ALL_PATHS.find(p => p.lessonIds.includes(lessonId));
}
