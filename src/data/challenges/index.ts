import type { ChallengeDefinition } from '@/domain/challenges/schema';

const TT_SOURCE = {
  title: 'Team Topologies key concepts',
  authorOrOrganization: 'Team Topologies Ltd',
  url: 'https://teamtopologies.com/key-concepts/',
  sourceType: 'official' as const,
};

const OT_SOURCE = {
  title: 'Org Topologies glossary and 4×4 map',
  authorOrOrganization: 'Org Topologies',
  url: 'https://www.orgtopologies.com/glossary',
  sourceType: 'official' as const,
};

const UNFIX_SOURCE = {
  title: 'unFIX Crew Types, Base Types, and Forum Types',
  authorOrOrganization: 'unFIX',
  url: 'https://unfix.com/crew-types',
  sourceType: 'official' as const,
};

const LESS_SOURCE = {
  title: 'The LeSS Rules',
  authorOrOrganization: 'The LeSS Company',
  url: 'https://less.works/less/rules',
  sourceType: 'official' as const,
};

const FAYOL_SOURCE = {
  title: 'Administration industrielle et générale',
  authorOrOrganization: 'Fayol, H.',
  year: 1916,
  sourceType: 'book' as const,
  note: 'English translation "General and Industrial Management", 1949',
};

const SCHEIN_SOURCE = {
  title: 'Organizational Culture and Leadership',
  authorOrOrganization: 'Schein, E. H.',
  year: 1985,
  sourceType: 'book' as const,
  note: '4th edition 2010',
};

const CVF_SOURCE = {
  title: 'Diagnosing and Changing Organizational Culture',
  authorOrOrganization: 'Cameron, K. S. & Quinn, R. E.',
  year: 1999,
  sourceType: 'book' as const,
  note: '3rd edition 2011',
};

const CYNEFIN_SOURCE = {
  title: "A Leader's Framework for Decision Making",
  authorOrOrganization: 'Snowden, D. J. & Boone, M. E.',
  year: 2007,
  sourceType: 'paper' as const,
  note: 'Harvard Business Review',
};

const TOC_SOURCE = {
  title: 'The Goal',
  authorOrOrganization: 'Goldratt, E. M. & Cox, J.',
  year: 1984,
  sourceType: 'book' as const,
};

const LITTLE_SOURCE = {
  title: "Little's law as viewed on its 50th anniversary",
  authorOrOrganization: 'Little, J. D. C.',
  year: 2011,
  sourceType: 'paper' as const,
  note: 'Operations Research 59(3)',
};

const DORA_SOURCE = {
  title: 'Accelerate: The Science of Lean Software and DevOps',
  authorOrOrganization: 'Forsgren, N., Humble, J. & Kim, G.',
  year: 2018,
  sourceType: 'book' as const,
};

export const CHALLENGES: ChallengeDefinition[] = [
  // ── C01 ─ Intro ──────────────────────────────────────────────────────────────
  {
    id: 'c01-coordination-specialization',
    code: 'C01',
    title: 'Coordination vs. specialization in a helpdesk',
    version: 1,
    type: 'scenario',
    difficulty: 'intro',
    tags: ['org design fundamentals', 'coordination', 'specialization'],
    summary: 'A campus IT helpdesk considers splitting generalists into specialists. Identify the coordination costs and structural trade-offs.',
    instructions: [
      'Read the scenario below, then answer the three questions.',
      'Each question has one best answer based on classical organisational theory.',
    ],
    exerciseData: {
      kind: 'quiz',
      context: 'A campus IT helpdesk has 8 generalist engineers who handle all ticket types (hardware, software, network, accounts). A manager proposes splitting into four specialist teams of 2 (Infrastructure, Applications, Security, End-User Computing) with a dispatcher who classifies each incoming ticket and routes it.',
      questions: [
        {
          id: 'q1',
          prompt: 'What is the main NEW coordination cost introduced when switching from generalists to specialists?',
          options: [
            { id: 'a', label: 'Each specialist needs more training time than a generalist.' },
            { id: 'b', label: 'The dispatcher must correctly classify and route every ticket before any work begins.' },
            { id: 'c', label: 'Specialists can only ever handle one ticket at a time.' },
            { id: 'd', label: 'The helpdesk now needs more staff overall.' },
          ],
        },
        {
          id: 'q2',
          prompt: 'A ticket requires both infrastructure and applications expertise (e.g. a web app failing because of a server configuration). In the specialist model, what is most likely to happen?',
          options: [
            { id: 'a', label: 'The dispatcher routes it to the most experienced specialist, who immediately resolves it alone.' },
            { id: 'b', label: 'The ticket is automatically escalated to management for resolution.' },
            { id: 'c', label: 'The ticket crosses a team boundary, creating a hand-off and a potential waiting queue between teams.' },
            { id: 'd', label: 'The ticket is rejected because it falls outside any single specialist scope.' },
          ],
        },
        {
          id: 'q3',
          prompt: 'Ticket volume is stable, 90% of tickets fall into clear predictable categories, and the same procedures resolve most of them. Which statement is most consistent with classical contingency theory (Burns & Stalker; Lawrence & Lorsch)?',
          options: [
            { id: 'a', label: 'This environment favours specialisation because stable, classifiable work benefits from focused expertise and standardised procedures.' },
            { id: 'b', label: 'This environment favours generalism because knowledge work always requires flexibility.' },
            { id: 'c', label: 'Specialisation always reduces quality in knowledge work regardless of environment.' },
            { id: 'd', label: 'The structure decision should always be based on headcount, not the nature of the work.' },
          ],
        },
      ],
    },
    rubric: [
      {
        id: 'q1-correct', description: 'Identify the primary coordination cost of specialisation',
        weight: 35, grading: 'deterministic', evaluator: 'singleAnswerCorrect',
        params: { questionId: 'q1', correctId: 'b' },
        rationale: 'Specialisation introduces classification overhead at the boundary (the dispatcher) before any expert work begins.',
      },
      {
        id: 'q2-correct', description: 'Predict what happens to a cross-domain ticket',
        weight: 35, grading: 'deterministic', evaluator: 'singleAnswerCorrect',
        params: { questionId: 'q2', correctId: 'c' },
        rationale: 'Cross-boundary tickets require hand-offs between specialists, creating queuing delays not present with a generalist.',
      },
      {
        id: 'q3-correct', description: 'Apply contingency theory to the environmental context',
        weight: 30, grading: 'deterministic', evaluator: 'singleAnswerCorrect',
        params: { questionId: 'q3', correctId: 'a' },
        rationale: 'Stable, routine, classifiable work (mechanistic environment) suits specialised structures; volatile, novel work suits organic/generalist ones.',
      },
    ],
    hints: [
      { level: 1, text: 'Think about what must happen before any specialist can start working on a ticket. Who does that work, and what if they classify it wrongly?' },
      { level: 2, text: 'Burns and Stalker distinguished mechanistic structures (for stable environments) from organic ones (for dynamic environments). Which fits a predictable helpdesk?' },
    ],
    expectedConceptIds: ['contingency-theory', 'administrative-principles-fayol'],
    sources: [FAYOL_SOURCE, { title: 'The Management of Innovation', authorOrOrganization: 'Burns, T. & Stalker, G. M.', year: 1961, sourceType: 'book' }],
    modelAnswer: 'Specialisation introduces dispatcher classification as new coordination overhead (Q1). Cross-domain tickets must hand off between specialist teams, adding queuing delays not present with generalists (Q2). Contingency theory says stable, predictable environments suit specialist (mechanistic) structures because the coordination cost is predictable and the expertise benefit is real — generalism is preferred when work is novel and highly variable (Q3).',
    timeTargetMinutes: 10,
  },

  // ── C02 ─ Intro ──────────────────────────────────────────────────────────────
  {
    id: 'c02-fayol-hierarchy',
    code: 'C02',
    title: 'Draw a valid Fayol hierarchy and spot broken chains',
    version: 1,
    type: 'matching',
    difficulty: 'intro',
    tags: ['Fayol', 'hierarchy', 'classical management'],
    summary: 'Match each organisational symptom to the Fayol principle it violates.',
    instructions: [
      'Read each symptom on the left. Match it to the Fayol principle it most directly violates on the right.',
      'Each principle is used exactly once.',
    ],
    exerciseData: {
      kind: 'matching',
      context: "Henri Fayol described 14 principles of management. Four of them — unity of command, scalar chain, authority and responsibility, and subordination of individual to general interest — are each violated by one of the symptoms below.",
      leftItems: [
        { id: 'l1', label: 'Two department heads both issue conflicting orders to the same engineering team.' },
        { id: 'l2', label: 'A senior engineer is authorised to approve server purchases but not to hire contractors, even though both decisions carry the same financial risk.' },
        { id: 'l3', label: 'An IT team reports to a division head who reports directly to the CEO, skipping the IT Director in the chain.' },
        { id: 'l4', label: 'Each team optimises its own delivery metrics at the expense of other teams\' work, reducing overall system throughput.' },
      ],
      rightItems: [
        { id: 'r1', label: 'Unity of command — each employee should receive orders from one superior only.' },
        { id: 'r2', label: 'Authority and responsibility — authority must be balanced with matching responsibility.' },
        { id: 'r3', label: 'Scalar chain — a clear, unbroken line of authority from the top to the bottom of the organisation.' },
        { id: 'r4', label: 'Subordination of individual interest to general interest — the organisation\'s goals take precedence over a unit\'s local goals.' },
      ],
    },
    rubric: [
      {
        id: 'all-pairs', description: 'All four symptoms matched to the correct Fayol principle',
        weight: 100, grading: 'deterministic', evaluator: 'matchingAllCorrect',
        params: { expected: { l1: 'r1', l2: 'r2', l3: 'r3', l4: 'r4' } },
        rationale: 'Misidentifying the violated principle suggests misunderstanding of the principle itself, not just the example.',
      },
    ],
    hints: [
      { level: 1, text: 'Unity of command concerns who issues instructions; scalar chain concerns who is in the reporting line. They are related but distinct.' },
      { level: 2, text: 'Authority and responsibility must match: someone authorised to spend budget should be responsible for the outcome. The financial risk in Q2 is the same — why is the authority different?' },
    ],
    expectedConceptIds: ['administrative-principles-fayol'],
    sources: [FAYOL_SOURCE],
    modelAnswer: 'Conflicting orders from two superiors = Unity of command. Mismatched authority and financial risk = Authority and responsibility. Skipping the IT Director = Scalar chain. Local metric optimisation at system cost = Subordination of individual to general interest.',
    timeTargetMinutes: 10,
  },

  // ── C03 ─ Intro ──────────────────────────────────────────────────────────────
  {
    id: 'c03-weber-bureaucracy',
    code: 'C03',
    title: 'Weber bureaucracy vs. rule-light startup coordination',
    version: 1,
    type: 'scenario',
    difficulty: 'intro',
    tags: ['Weber', 'bureaucracy', 'contingency'],
    summary: 'Apply Weber\'s analysis of rational-legal authority to compare a regulated IT department with a fast-moving fintech.',
    instructions: [
      'Read the scenario, then choose the answer that best reflects Weber\'s analysis of formal bureaucracy.',
    ],
    exerciseData: {
      kind: 'quiz',
      context: 'An insurance IT department (200 people) has 42 formal procedures and a change advisory board that approves every production deployment. A fintech startup (15 people) has no formal procedures and one informal rule: "never break the payment flow." Both organisations are profitable in their respective markets.',
      questions: [
        {
          id: 'q1',
          prompt: 'According to Weber\'s analysis of rational-legal authority and bureaucracy, which statement best characterises the insurance department\'s formal procedures?',
          options: [
            { id: 'a', label: 'The procedures are dysfunctional and should be eliminated — bureaucracy always reduces effectiveness.' },
            { id: 'b', label: 'The procedures reflect rational-legal authority appropriate to the regulatory environment: they provide predictability, accountability and equity across cases.' },
            { id: 'c', label: 'The fintech\'s informal rule is more efficient, and the insurance department should copy it immediately.' },
            { id: 'd', label: 'Both organisations are bureaucracies; they differ only in headcount.' },
          ],
        },
      ],
    },
    rubric: [
      {
        id: 'q1-correct', description: 'Characterise formal procedures through a Weberian lens',
        weight: 100, grading: 'deterministic', evaluator: 'singleAnswerCorrect',
        params: { questionId: 'q1', correctId: 'b' },
        rationale: 'Weber did not view bureaucracy as inherently inefficient; he saw it as the most rational form for large organisations requiring predictability and accountability under rule of law — appropriate in regulated environments.',
      },
    ],
    hints: [
      { level: 1, text: 'Weber argued that rational-legal authority replaced arbitrary (traditional or charismatic) authority with rule-based predictability. When is predictability valuable?' },
      { level: 2, text: 'The fintech\'s informal coordination works because it is small, low-risk (one rule), and not regulated. Would it scale to 200 people under financial regulators?' },
    ],
    expectedConceptIds: ['bureaucracy-weber', 'contingency-theory'],
    sources: [{ title: 'Economy and Society', authorOrOrganization: 'Weber, M.', year: 1922, sourceType: 'book', note: 'Posthumous; English translation 1978' }],
    modelAnswer: 'Weber saw formal bureaucracy as the most rational form of organisation for environments requiring accountability and consistent application of rules. The insurance department\'s 42 procedures reflect rational-legal authority appropriate to regulated financial services. The fintech\'s informality is appropriate to its small scale and risk profile, but would not satisfy regulatory requirements at larger scale. Neither model is universally superior — the context determines fitness.',
    timeTargetMinutes: 8,
  },

  // ── C04 ─ Intro ──────────────────────────────────────────────────────────────
  {
    id: 'c04-contingency-response',
    code: 'C04',
    title: 'Choose a structural response using contingency theory',
    version: 1,
    type: 'scenario',
    difficulty: 'intro',
    tags: ['contingency theory', 'org design', 'Burns and Stalker'],
    summary: 'Apply contingency theory to choose the most appropriate structural response to a changing environment.',
    instructions: [
      'Read the scenario, then select the answer most consistent with contingency theory.',
    ],
    exerciseData: {
      kind: 'quiz',
      context: 'A municipality IT department has stable demand, no competition, a fixed multi-year budget, and strong compliance requirements from regulators. Leadership is considering adopting the product-team model used by a fast-growing cloud startup in a competitive consumer market.',
      questions: [
        {
          id: 'q1',
          prompt: 'According to contingency theory (Burns & Stalker; Lawrence & Lorsch), what should the municipality evaluate FIRST before deciding whether to copy the startup model?',
          options: [
            { id: 'a', label: 'The startup\'s exact team size and headcount.' },
            { id: 'b', label: 'Whether the municipality\'s environmental conditions (uncertainty, rate of change, competitive pressure) match those of the startup.' },
            { id: 'c', label: 'Whether the municipality\'s IT staff have previously worked in product teams.' },
            { id: 'd', label: 'The number of hierarchy layers in the current organisational chart.' },
          ],
        },
      ],
    },
    rubric: [
      {
        id: 'q1-correct', description: 'Identify the key contingency variable before structural change',
        weight: 100, grading: 'deterministic', evaluator: 'singleAnswerCorrect',
        params: { questionId: 'q1', correctId: 'b' },
        rationale: 'Contingency theory says there is no universally optimal structure — the right structure depends on environmental conditions, particularly environmental uncertainty and rate of change.',
      },
    ],
    hints: [
      { level: 1, text: 'Contingency theory asks: what is the nature of the environment this organisation faces? A stable, regulated, non-competitive environment is very different from a volatile startup market.' },
    ],
    expectedConceptIds: ['contingency-theory', 'administrative-principles-fayol'],
    sources: [{ title: 'Organization and Environment', authorOrOrganization: 'Lawrence, P. R. & Lorsch, J. W.', year: 1967, sourceType: 'book' }],
    modelAnswer: 'Contingency theory holds that there is no universally best structure. The critical first question is whether the environmental conditions — stability, uncertainty, competitive pressure, regulatory constraints — are similar enough to justify the comparison. A stable, regulated public-sector IT department faces fundamentally different conditions than a fast-growing consumer tech startup. Copying the startup model without this analysis risks introducing agility overhead where predictability and accountability are the primary requirements.',
    timeTargetMinutes: 8,
  },

  // ── C05 ─ Intro ──────────────────────────────────────────────────────────────
  {
    id: 'c05-culture-indicators',
    code: 'C05',
    title: "Classify visible and invisible culture indicators (Schein's model)",
    version: 1,
    type: 'scenario',
    difficulty: 'intro',
    tags: ['Schein', 'culture', 'artifacts', 'basic assumptions'],
    summary: "Apply Schein's three-level culture model to diagnose why a culture change intervention failed.",
    instructions: [
      'Read the scenario. Select the answer that best applies Schein\'s three-level model.',
    ],
    exerciseData: {
      kind: 'quiz',
      context: 'An IT manager wants to improve accountability culture. She updates the post-mortem template to remove the "Who caused this incident?" field and replaces it with a timeline of contributing factors. Six months later, post-mortems formally follow the new template — but engineers still experience implicit blame in retrospective discussions, and psychological safety scores have not improved.',
      questions: [
        {
          id: 'q1',
          prompt: "According to Schein's three-level model of culture, which level is the manager primarily failing to address?",
          options: [
            { id: 'a', label: 'Level 1: Artifacts — she should also change the physical workspace and meeting rituals.' },
            { id: 'b', label: 'Level 2: Espoused values — she should update the company values statements and mission documents.' },
            { id: 'c', label: "Level 3: Basic underlying assumptions — the deeply held belief that outages reflect individual competence hasn't changed, even though the artifact (the template) has." },
            { id: 'd', label: 'No level — the template change should have been sufficient; the persistence of blame suggests engineers are resisting the change maliciously.' },
          ],
        },
      ],
    },
    rubric: [
      {
        id: 'q1-correct', description: "Correctly identify the Schein level that's not being addressed",
        weight: 100, grading: 'deterministic', evaluator: 'singleAnswerCorrect',
        params: { questionId: 'q1', correctId: 'c' },
        rationale: "Schein's model predicts that changing artifacts (Level 1) without addressing the underlying assumptions (Level 3) produces compliance without real culture change. The assumption that failure reflects personal incompetence regenerates blame behaviour even after the formal process changes.",
      },
    ],
    hints: [
      { level: 1, text: "Schein's three levels are: (1) observable artifacts (symbols, processes, office layout), (2) espoused values (stated goals and beliefs), (3) basic assumptions (unconscious taken-for-granted beliefs). The template is at which level?" },
      { level: 2, text: 'The manager changed what is visible (Level 1). But the observable outcome — implicit blame — persists. What deeper belief would cause people to still experience blame even when the template no longer asks "who caused this?"' },
    ],
    expectedConceptIds: ['schein-culture', 'psychological-safety'],
    sources: [SCHEIN_SOURCE],
    modelAnswer: "The post-mortem template is a Level 1 artifact. Changing it is necessary but insufficient if the Level 3 basic assumption — that outages reflect individual engineer competence — remains intact. Engineers will comply with the new format while still experiencing and expressing blame in body language, tone, and informal conversations. Culture change requires identifying and shifting the underlying assumption through consistent leadership modelling, reward systems aligned to learning behaviours, and patient reinforcement over time.",
    timeTargetMinutes: 10,
  },

  // ── C06 ─ Intro ──────────────────────────────────────────────────────────────
  {
    id: 'c06-cvf-matching',
    code: 'C06',
    title: 'Match CVF culture scenarios to the four quadrants',
    version: 1,
    type: 'matching',
    difficulty: 'intro',
    tags: ['CVF', 'culture', 'Cameron Quinn'],
    summary: "Identify which Competing Values Framework quadrant — Clan, Adhocracy, Market, or Hierarchy — each organisational behaviour best exemplifies.",
    instructions: [
      'Match each behaviour on the left to the CVF culture quadrant it best exemplifies on the right.',
      'Each quadrant is used exactly once.',
    ],
    exerciseData: {
      kind: 'matching',
      context: "The Competing Values Framework (Cameron & Quinn) maps cultures along two axes: internal vs external focus, and stability vs flexibility. This produces four quadrants: Clan (internal + flexible), Adhocracy (external + flexible), Market (external + stable), Hierarchy (internal + stable).",
      leftItems: [
        { id: 'l1', label: 'Teams compete on individual sales metrics; quarterly bonuses are awarded entirely on personal results.' },
        { id: 'l2', label: 'New feature ideas are prototyped in two-day hackathons; successful experiments get immediate resources; failed ones are celebrated as learning.' },
        { id: 'l3', label: 'All production changes require a written impact assessment approved by three management layers before execution.' },
        { id: 'l4', label: 'Friday standups focus on personal check-ins, morale, and team relationships before discussing work.' },
      ],
      rightItems: [
        { id: 'r1', label: 'Market — external focus + stability/control: driven by results, competition, achievement, and goal orientation.' },
        { id: 'r2', label: 'Adhocracy — external focus + flexibility/discretion: driven by innovation, agility, experimentation, and growth.' },
        { id: 'r3', label: 'Hierarchy — internal focus + stability/control: driven by control, consistency, efficiency, and formal procedures.' },
        { id: 'r4', label: 'Clan — internal focus + flexibility/discretion: driven by collaboration, participation, loyalty, and human development.' },
      ],
    },
    rubric: [
      {
        id: 'all-pairs', description: 'All four behaviours matched to the correct CVF quadrant',
        weight: 100, grading: 'deterministic', evaluator: 'matchingAllCorrect',
        params: { expected: { l1: 'r1', l2: 'r2', l3: 'r3', l4: 'r4' } },
        rationale: 'Understanding which values drive each quadrant is prerequisite to diagnosing cultural gaps and designing appropriate interventions.',
      },
    ],
    hints: [
      { level: 1, text: 'Ask two questions for each behaviour: (1) Is the focus on the organisation itself and its people, or on external results and customers? (2) Is there emphasis on stability and control, or on flexibility and change?' },
      { level: 2, text: 'Competition and individual performance metrics signal Market culture (external + results-driven). Innovation and experiments signal Adhocracy (external + change-driven). Formal approvals signal Hierarchy (internal + control). Personal relationships signal Clan (internal + people-driven).' },
    ],
    expectedConceptIds: ['cvf-culture', 'schein-culture'],
    sources: [CVF_SOURCE],
    modelAnswer: 'Individual sales competition = Market (external + stable). Hackathon experimentation = Adhocracy (external + flexible). Three-layer approval = Hierarchy (internal + stable). Friday morale standups = Clan (internal + flexible).',
    timeTargetMinutes: 10,
  },

  // ── C07 — already defined, kept as-is ───────────────────────────────────────
  {
    id: 'c07-conway-mismatch',
    code: 'C07',
    title: 'Detect a Conway mismatch',
    version: 1,
    type: 'model-diagnosis',
    difficulty: 'intermediate',
    tags: ['Conway', 'architecture', 'Team Topologies'],
    summary: 'Compare the service graph with the team graph and find the dependencies that no team interaction supports.',
    instructions: [
      'Open the e-commerce model in Studio and look at the Architecture view: services are grouped inside the team that owns them.',
      'Switch to the Team Topologies view to see which teams have a defined interaction.',
      'Back here, select every cross-team service dependency whose owning teams have no interaction at all.',
    ],
    initialDocumentId: 'ecommerce-initial',
    rubric: [
      { id: 'all', description: 'All unsupported dependencies found', weight: 70, grading: 'deterministic', evaluator: 'diagnosisFindsAllUnsupported', rationale: 'A dependency without a team interaction means coordination is left to chance.' },
      { id: 'precise', description: 'No supported dependency flagged', weight: 30, grading: 'deterministic', evaluator: 'diagnosisNoFalsePositives', rationale: 'Cross-team dependencies are not a problem in themselves when teams have an agreed way to work together.' },
      { id: 'consequence', description: 'Explain the likely consequence for a checkout change', weight: 0, grading: 'self-reflection', rationale: 'The diagnosis matters only if you can say what it will cost in practice.' },
    ],
    hints: [
      { level: 1, text: 'A cross-team dependency is only a mismatch if the two owning teams have no collaboration, X-as-a-Service or facilitating relation.' },
      { level: 2, text: 'A team → team "depends-on" (e.g. waiting for a security review) is a hand-off, not an agreed interaction mode.' },
    ],
    expectedConceptIds: ['conways-law', 'team-topologies', 'sociotechnical-systems'],
    sources: [{ title: 'How do committees invent?', authorOrOrganization: 'Conway, M. E.', year: 1968, sourceType: 'paper' }],
    modelAnswer: 'Payment Adapter → Card Tokenization is the only unsupported dependency: Backend API and Security have a blocking review hand-off but no defined interaction. Expect payment changes to stall in an unplanned security queue and integration problems to be found late. The Web → API and API → Database dependencies are supported, but by permanent collaborations — a different smell, addressed in C13.',
    timeTargetMinutes: 10,
  },

  // ── C08 ─ Intermediate ────────────────────────────────────────────────────────
  {
    id: 'c08-unowned-journey',
    code: 'C08',
    title: 'Resolve an unowned end-to-end customer journey',
    version: 1,
    type: 'graph-edit',
    difficulty: 'intermediate',
    tags: ['service ownership', 'Conway', 'Team Topologies'],
    summary: 'Three services on the "Book appointment" path have no owner. Assign ownership so every service has an accountable team.',
    instructions: [
      'Open the model in Studio (Architecture view). The Appointment Service, Notification Service, and Billing Service are highlighted as unowned.',
      'Decide which existing team(s) should own each service. Edit each team to add "owns" relations to the appropriate services.',
      'Add team interaction modes so the patient portal\'s ownership is clear and coordination is explicit.',
      'Check your design — the evaluator reads ownership relations from your model.',
    ],
    initialDocumentId: 'c08-starter',
    referenceDocumentId: 'c08-reference',
    rubric: [
      {
        id: 'all-owned', description: 'Every service has at least one owning team',
        weight: 60, grading: 'deterministic', evaluator: 'allServicesOwned',
        rationale: 'Without ownership, there is no clear accountability for incidents, changes, or quality.',
      },
      {
        id: 'congruence', description: 'Cross-team service dependencies are backed by team interactions',
        weight: 40, grading: 'deterministic', evaluator: 'congruenceAtLeast',
        params: { min: 0.8 },
        rationale: 'Assigning ownership without defining how owning teams coordinate leaves the Conway mismatch unresolved.',
      },
      {
        id: 'rationale', description: 'Note the trade-off: one team owns all three vs splitting across teams',
        weight: 0, grading: 'self-reflection',
        rationale: 'Both approaches are defensible; the key is to articulate what you gave up.',
      },
    ],
    hints: [
      { level: 1, text: 'In Studio: click a team, then "Edit". In the relations section, add an "owns" relation pointing to the service.' },
      { level: 2, text: 'Consider whether the Backend Team (which already builds APIs) is a natural owner for all three backend services, or whether splitting them across teams creates useful specialisation.' },
    ],
    expectedConceptIds: ['conways-law', 'team-topologies', 'sociotechnical-systems'],
    sources: [{ title: 'How do committees invent?', authorOrOrganization: 'Conway, M. E.', year: 1968, sourceType: 'paper' }],
    modelAnswer: 'The simplest valid design assigns all three backend services (Appointment, Notification, Billing) to the Backend Team, making them a stream-aligned team for patient-journey services. The Web Team keeps the Patient Portal. A provides-service relation from Platform to all teams handles the pipeline. If you want to split ownership (e.g. Billing to a Finance-aligned team), you need to add an explicit team interaction to handle the Appointment → Billing dependency.',
    timeTargetMinutes: 20,
  },

  // ── C09 ─ Intermediate ────────────────────────────────────────────────────────
  {
    id: 'c09-cynefin-domain',
    code: 'C09',
    title: 'Identify the Cynefin domain and select the appropriate response',
    version: 1,
    type: 'scenario',
    difficulty: 'intermediate',
    tags: ['Cynefin', 'complexity', 'decision making'],
    summary: 'Classify two IT scenarios into the correct Cynefin domain and select the domain-appropriate response.',
    instructions: [
      'Read each scenario below and select the Cynefin domain it best illustrates, plus the appropriate response.',
    ],
    exerciseData: {
      kind: 'quiz',
      context: "The Cynefin framework (Snowden & Boone) distinguishes five contexts: Clear (cause-effect obvious; apply best practice), Complicated (cause-effect requires analysis; apply good practice via experts), Complex (cause-effect only evident in retrospect; probe → sense → respond), Chaotic (no perceivable cause-effect; act → sense → respond to stabilise), and Disorder (unclear which domain applies).",
      questions: [
        {
          id: 'q1',
          prompt: 'An IT ops team is dealing with intermittent performance degradation. Three different optimisations over two weeks each improved some metrics while degrading others. The behaviour appears non-linear and depends on conditions they cannot fully control (external traffic patterns, user behaviour). Previous experience does not transfer. Which domain best describes this situation?',
          options: [
            { id: 'a', label: 'Clear — apply the industry-standard performance optimisation playbook.' },
            { id: 'b', label: 'Complicated — bring in a performance expert to analyse the system architecture.' },
            { id: 'c', label: 'Complex — run small, reversible experiments to probe the system; sense emerging patterns; adapt the response accordingly.' },
            { id: 'd', label: 'Chaotic — halt all optimisations immediately and accept the current state.' },
          ],
        },
        {
          id: 'q2',
          prompt: 'A new SaaS product has just launched. The team runs five separate A/B tests on the onboarding flow to learn what causes users to complete registration. Which Cynefin domain does this describe, and what does it imply about decision-making?',
          options: [
            { id: 'a', label: 'Clear — best practices for onboarding are well known and do not require testing.' },
            { id: 'b', label: 'Complicated — a UX expert could analyse the flow without running experiments.' },
            { id: 'c', label: 'Complex — user behaviour in a new product is emergent; A/B tests are safe-to-fail probes that help the team sense patterns before committing to a design.' },
            { id: 'd', label: 'Chaotic — the team is acting without strategy and should stop testing.' },
          ],
        },
      ],
    },
    rubric: [
      {
        id: 'q1-correct', description: 'Correctly classify the non-linear performance problem',
        weight: 50, grading: 'deterministic', evaluator: 'singleAnswerCorrect',
        params: { questionId: 'q1', correctId: 'c' },
        rationale: 'Non-linear, non-transferable, non-reproducible behaviour is the hallmark of the Complex domain; probe → sense → respond is the appropriate strategy.',
      },
      {
        id: 'q2-correct', description: 'Correctly classify A/B testing in a new product',
        weight: 50, grading: 'deterministic', evaluator: 'singleAnswerCorrect',
        params: { questionId: 'q2', correctId: 'c' },
        rationale: 'Running multiple probes to learn emergent user behaviour and then amplifying what works is the probe-sense-respond strategy of the Complex domain.',
      },
    ],
    hints: [
      { level: 1, text: 'Ask: can you predict the outcome in advance based on known cause-effect? If yes, it is Clear or Complicated. If the outcome is only knowable in retrospect, it is Complex.' },
      { level: 2, text: 'The Complicated domain involves knowable cause-effect that requires expertise to uncover. The Complex domain involves emergent cause-effect that you discover through experiments. A/B tests are explicitly designed to discover, not to apply known expertise.' },
    ],
    expectedConceptIds: ['cynefin', 'senge-learning-organization'],
    sources: [CYNEFIN_SOURCE],
    modelAnswer: 'The intermittent, non-linear performance problem (Q1) is Complex: three interventions produced contradictory results, and the system\'s behaviour depends on uncontrollable variables. The appropriate response is to run small reversible experiments and let patterns emerge. The A/B testing scenario (Q2) is also Complex: the team correctly uses safe-to-fail probes (A/B tests) to learn emergent user behaviour rather than applying a pre-defined best practice.',
    timeTargetMinutes: 12,
  },

  // ── C10 ─ Intermediate ────────────────────────────────────────────────────────
  {
    id: 'c10-system-bottleneck',
    code: 'C10',
    title: 'Find the system bottleneck and test a non-bottleneck investment',
    version: 1,
    type: 'scenario',
    difficulty: 'intermediate',
    tags: ['Theory of Constraints', 'TOC', 'bottleneck', 'flow'],
    summary: 'Identify the capacity constraint in a delivery pipeline, then predict the effect of investing in a non-bottleneck.',
    instructions: [
      'Study the pipeline data below, then answer the three questions.',
    ],
    exerciseData: {
      kind: 'quiz',
      context: `A software delivery pipeline has 5 stages. Utilisation is measured as the fraction of time each stage is busy (higher = tighter constraint):

Stage          | People | Avg. service time | Utilisation
Requirements   | 2      | 6 h               | 28%
Development    | 8      | 16 h              | 71%
Testing        | 2      | 12 h              | 94%  ← observe this
Security review| 1      | 4 h               | 47%
Release        | 2      | 2 h               | 19%`,
      questions: [
        {
          id: 'q1',
          prompt: 'Which stage is the system bottleneck?',
          options: [
            { id: 'a', label: 'Requirements (28% utilisation).' },
            { id: 'b', label: 'Development (71% utilisation).' },
            { id: 'c', label: 'Testing (94% utilisation).' },
            { id: 'd', label: 'Security Review (47% utilisation).' },
          ],
        },
        {
          id: 'q2',
          prompt: 'Management adds 4 more developers, increasing Development capacity by 50%. According to the Theory of Constraints, what is the most likely effect on overall throughput?',
          options: [
            { id: 'a', label: 'Throughput increases significantly because Development handles the largest service volume.' },
            { id: 'b', label: 'No meaningful throughput improvement — work will queue in front of the Testing bottleneck faster, but Testing still limits the system.' },
            { id: 'c', label: 'Lead time decreases by 50% because Development is the biggest stage.' },
            { id: 'd', label: 'Security Review becomes the new bottleneck immediately.' },
          ],
        },
        {
          id: 'q3',
          prompt: 'Management instead adds 1 more tester (increasing Testing capacity from 2 to 3 testers, a 50% increase). What is the most likely effect?',
          options: [
            { id: 'a', label: 'No change — the bottleneck will just move to Development.' },
            { id: 'b', label: 'Throughput increases because the binding constraint is now relieved; the previous Testing backlog can drain.' },
            { id: 'c', label: 'Security Review load increases proportionally and immediately becomes a bottleneck.' },
            { id: 'd', label: 'Requirements becomes the new bottleneck.' },
          ],
        },
      ],
    },
    rubric: [
      {
        id: 'q1-correct', description: 'Identify the stage with the highest utilisation as the bottleneck',
        weight: 30, grading: 'deterministic', evaluator: 'singleAnswerCorrect',
        params: { questionId: 'q1', correctId: 'c' },
        rationale: 'The bottleneck is the stage running closest to capacity — here Testing at 94%. It limits the whole system.',
      },
      {
        id: 'q2-correct', description: 'Predict that investment at a non-bottleneck stage does not improve throughput',
        weight: 40, grading: 'deterministic', evaluator: 'singleAnswerCorrect',
        params: { questionId: 'q2', correctId: 'b' },
        rationale: 'TOC: improving a non-bottleneck stage only builds up inventory in front of the constraint. It does not change system output.',
      },
      {
        id: 'q3-correct', description: 'Predict that investment at the bottleneck increases throughput',
        weight: 30, grading: 'deterministic', evaluator: 'singleAnswerCorrect',
        params: { questionId: 'q3', correctId: 'b' },
        rationale: 'Adding capacity at the binding constraint (Testing) directly relieves the system limitation and allows throughput to increase.',
      },
    ],
    hints: [
      { level: 1, text: 'Goldratt\'s Theory of Constraints: in any system there is one bottleneck (the constraint) that determines the maximum throughput of the entire system. All other stages have spare capacity.' },
      { level: 2, text: 'Adding capacity anywhere except the bottleneck only adds queue in front of the constraint. The system output is still limited by Testing until Testing is no longer the tightest constraint.' },
    ],
    expectedConceptIds: ['toc-bottleneck', 'lean-thinking'],
    sources: [TOC_SOURCE],
    modelAnswer: 'Testing (94% util) is the bottleneck (Q1). Adding developers to Development only increases the rate at which work arrives at the Testing constraint — no throughput gain (Q2). Adding a tester to Testing relieves the constraint; throughput increases until Testing is no longer binding (Q3). This is the "exploit then elevate" sequence from TOC: first maximise the constraint\'s output, then increase its capacity.',
    timeTargetMinutes: 15,
  },

  // ── C11 ─ Intermediate ────────────────────────────────────────────────────────
  {
    id: 'c11-wip-little-law',
    code: 'C11',
    title: "Change WIP policy and interpret lead-time results using Little's Law",
    version: 1,
    type: 'scenario',
    difficulty: 'intermediate',
    tags: ["Little's Law", 'WIP', 'Kanban', 'flow'],
    summary: "Apply Little's Law to predict the lead-time effect of a WIP limit, then interpret what the result means for team practice.",
    instructions: [
      "Read the scenario below and apply Little's Law (L = λW) to answer both questions.",
    ],
    exerciseData: {
      kind: 'quiz',
      context: `A product team tracks their Kanban board over two months:

Before WIP limit:
  Active items in progress (L): 24
  Average throughput (λ): 0.5 items/day
  Average lead time (W): 48 days  (check: 24 = 0.5 × 48 ✓)

The team introduces a strict WIP limit of 5 items.
After two months:
  Active items in progress (L): 5
  Average throughput (λ): 0.6 items/day (slightly higher — less context switching)

Little's Law: L = λ × W  →  W = L ÷ λ`,
      questions: [
        {
          id: 'q1',
          prompt: "Using Little's Law, what is the predicted average lead time after the WIP limit?",
          options: [
            { id: 'a', label: '48 days — lead time does not change when you add WIP limits.' },
            { id: 'b', label: '8.3 days (5 ÷ 0.6) — lead time drops sharply because WIP dropped while throughput was maintained.' },
            { id: 'c', label: '24 days — lead time decreases proportionally to the WIP reduction.' },
            { id: 'd', label: "Lead time cannot be calculated from Little's Law in a Kanban system." },
          ],
        },
        {
          id: 'q2',
          prompt: "The team's throughput slightly increased (0.5 → 0.6 items/day) after the WIP limit. What is the most plausible explanation?",
          options: [
            { id: 'a', label: 'Fewer items in flight means less context switching and more focused completion of each item.' },
            { id: 'b', label: 'The WIP limit automatically makes developers work faster.' },
            { id: 'c', label: 'The increase is certainly due to better tooling adopted at the same time.' },
            { id: 'd', label: 'A lower WIP always increases throughput — this is a mathematical guarantee of Little\'s Law.' },
          ],
        },
      ],
    },
    rubric: [
      {
        id: 'q1-correct', description: "Correctly calculate lead time using Little's Law",
        weight: 60, grading: 'deterministic', evaluator: 'singleAnswerCorrect',
        params: { questionId: 'q1', correctId: 'b' },
        rationale: "W = L ÷ λ = 5 ÷ 0.6 ≈ 8.3 days. Little's Law predicts a ~6× lead-time reduction from the WIP limit, assuming steady state and consistent throughput.",
      },
      {
        id: 'q2-correct', description: 'Identify context switching as the most plausible mechanism',
        weight: 40, grading: 'deterministic', evaluator: 'singleAnswerCorrect',
        params: { questionId: 'q2', correctId: 'a' },
        rationale: "Little's Law itself makes no claim about WHY throughput changes — that requires a model. Reduced context switching is the most commonly observed mechanism, but it's a hypothesis, not a guarantee.",
      },
    ],
    hints: [
      { level: 1, text: "Little's Law: L = λ × W. To find W (lead time), rearrange: W = L ÷ λ. Plug in the numbers from the 'after WIP limit' row." },
      { level: 2, text: "Little's Law is a mathematical identity under steady-state assumptions — it tells you WHAT the relationship must be, not WHY throughput changed. The 0.6 items/day is an observed fact; the question asks for the most plausible explanation." },
    ],
    expectedConceptIds: ['lean-thinking', 'toc-bottleneck', 'littles-law'],
    sources: [LITTLE_SOURCE, { title: 'Lean Software Development', authorOrOrganization: 'Poppendieck, M. & Poppendieck, T.', year: 2003, sourceType: 'book' }],
    modelAnswer: "W = L ÷ λ = 5 ÷ 0.6 ≈ 8.3 days — an approximately 6× reduction from the 48-day pre-WIP-limit baseline (Q1). The most plausible reason for the slight throughput increase is reduced context switching: with fewer active items, developers focus on completing work rather than juggling many partially-done tasks (Q2). Note: Little's Law assumes steady state; the real team should track whether these numbers are stable over months, not just a single measurement.",
    timeTargetMinutes: 12,
  },

  // ── C12 — unchanged ───────────────────────────────────────────────────────────
  {
    id: 'c12-classify-team-types',
    code: 'C12',
    title: 'Classify and connect four Team Topologies team types',
    version: 1,
    type: 'graph-edit',
    difficulty: 'intermediate',
    tags: ['Team Topologies'],
    summary: 'Read four team missions, assign team types, and connect the teams with interaction modes that fit.',
    instructions: [
      'Select each team in Studio, choose Edit, and set its Team Topologies type with a one-sentence justification.',
      'Add interactions: how should the stream-aligned team consume the platform, the enabling team and the specialist team?',
      'Use "Check design" — feedback is computed from your model.',
    ],
    initialDocumentId: 'c12-starter',
    referenceDocumentId: 'c12-reference',
    rubric: [
      { id: 'types', description: 'Team types match the missions', weight: 40, grading: 'deterministic', evaluator: 'teamTypesMatch', params: { expected: { 'c12-mobile': 'stream-aligned', 'c12-devplat': 'platform', 'c12-a11y': 'enabling', 'c12-ranking': 'complicated-subsystem' } }, rationale: 'Type follows purpose and engagement pattern, not the technology a team uses.' },
      { id: 'platform', description: 'Platform offers X-as-a-Service to a stream-aligned team', weight: 20, grading: 'deterministic', evaluator: 'interactionBetweenTypes', params: { mode: 'x-as-a-service', fromType: 'platform', toType: 'stream-aligned' }, rationale: 'A platform reduces load by being consumable without hand-offs.' },
      { id: 'enabling', description: 'Enabling team facilitates a stream-aligned team', weight: 20, grading: 'deterministic', evaluator: 'interactionBetweenTypes', params: { mode: 'facilitating', fromType: 'enabling', toType: 'stream-aligned' }, rationale: 'Enabling teams build capability in other teams rather than doing the work for them.' },
      { id: 'subsystem', description: 'Specialist team serves the stream team X-as-a-Service', weight: 10, grading: 'deterministic', evaluator: 'interactionBetweenTypes', params: { mode: 'x-as-a-service', fromType: 'complicated-subsystem', toType: 'stream-aligned' }, rationale: 'A complicated-subsystem team typically exposes its capability through a clear interface.' },
      { id: 'justified', description: 'Each classification is justified in writing', weight: 10, grading: 'deterministic', evaluator: 'teamsJustified', params: { teamIds: ['c12-mobile', 'c12-devplat', 'c12-a11y', 'c12-ranking'] }, rationale: 'Only presence is checked; the reasoning itself is for you or your teacher to assess.' },
    ],
    hints: [
      { level: 1, text: "Ask: who are the team's users — external customers, or other teams? Is the engagement permanent or time-boxed?" },
      { level: 2, text: 'A team that moves on after a few weeks is not a platform, even if it provides expertise.' },
    ],
    expectedConceptIds: ['team-topologies', 'platform-engineering'],
    sources: [TT_SOURCE],
    modelAnswer: 'Mobile Ordering is stream-aligned (customer journey, end to end). Developer Platform is a platform team consumed X-as-a-Service. The accessibility team is enabling: it facilitates, time-boxed. Search Ranking is a complicated-subsystem team exposing a ranking API.',
    timeTargetMinutes: 15,
  },

  // ── C13 — unchanged ───────────────────────────────────────────────────────────
  {
    id: 'c13-collaboration-to-xaas',
    code: 'C13',
    title: 'Replace permanent collaboration with an X-as-a-Service contract',
    version: 1,
    type: 'graph-edit',
    difficulty: 'intermediate',
    tags: ['Team Topologies', 'platform'],
    summary: 'A platform team is stuck in daily collaboration with every product team. Redesign the interactions.',
    instructions: [
      'Open the model in Studio and inspect the Team Topologies view and the Diagnostics tab.',
      "Change the permanent collaborations into X-as-a-Service relations with a described contract (use the relation's context field).",
      'If some joint discovery work is still needed, keep a collaboration — but give it an end date.',
    ],
    initialDocumentId: 'c13-starter',
    referenceDocumentId: 'c13-reference',
    rubric: [
      { id: 'bounded', description: 'No open-ended collaboration remains', weight: 30, grading: 'deterministic', evaluator: 'collaborationsTimeBounded', rationale: 'Collaboration is expensive and intended to be temporary.' },
      { id: 'serves', description: 'Platform serves every dependent team X-as-a-Service', weight: 30, grading: 'deterministic', evaluator: 'providerServesDependents', params: { providerId: 'c13-platform' }, rationale: 'Every team depending on platform services needs a defined way to consume them.' },
      { id: 'contract', description: 'Each X-as-a-Service relation describes its contract', weight: 20, grading: 'deterministic', evaluator: 'xaasHasContract', rationale: 'X-as-a-Service only works with a clear interface, documentation and expectations.' },
      { id: 'congruence', description: 'All cross-team dependencies remain supported', weight: 20, grading: 'deterministic', evaluator: 'congruenceAtLeast', params: { min: 1 }, rationale: 'Removing collaboration must not leave dependencies without any interaction.' },
      { id: 'readiness', description: 'Note what the platform must provide before collaboration can end', weight: 0, grading: 'self-reflection', rationale: 'Self-service needs documentation, golden paths and support; switching the label alone changes nothing.' },
    ],
    hints: [
      { level: 1, text: 'Edit a relation and change its type from "Collaborates with" to "Provides service" (provider → consumer).' },
      { level: 2, text: 'The contract can be short: what is offered, how to use it, and what level of service to expect.' },
    ],
    expectedConceptIds: ['team-topologies', 'platform-engineering'],
    sources: [TT_SOURCE],
    modelAnswer: 'Replace both collaborations with Cloud Platform → Claims and Cloud Platform → Policy Admin X-as-a-Service relations describing a self-service deployment path and its service level. A collaboration may remain where something new is being discovered (e.g. migration tooling with Claims), bounded by a date. Before switching, the platform needs documentation, a golden path and a support channel.',
    timeTargetMinutes: 15,
  },

  // ── C14 ─ Intermediate ────────────────────────────────────────────────────────
  {
    id: 'c14-unfix-composition',
    code: 'C14',
    title: 'Compose an unFIX Base with Crews and a Forum',
    version: 1,
    type: 'graph-edit',
    difficulty: 'intermediate',
    tags: ['unFIX', 'Base', 'Crew', 'Forum'],
    summary: 'Turn an unlabeled structural shell into a coherent unFIX Base with explicit Crew types, governance, and Forum participation.',
    instructions: [
      'Open the unFIX view. Edit the Base, three Crews, Forum, and Chief to set their unFIX properties.',
      'Every Crew and Forum belongs to the Digital Base. Use exactly one Governance Crew.',
      'Add at least one member-of relation into the Technology Forum so participation is explicit.',
    ],
    initialDocumentId: 'c14-starter',
    referenceDocumentId: 'c14-reference',
    studioView: 'unfix',
    rubric: [
      { id: 'assigned', description: 'Every Crew has a Base and Crew type', weight: 35, grading: 'deterministic', evaluator: 'unfixCrewsAssigned', rationale: 'An untyped or unassigned Crew cannot be interpreted in the compound organization.' },
      { id: 'governance', description: 'The Base has exactly one Governance Crew', weight: 35, grading: 'deterministic', evaluator: 'unfixExactlyOneGovernance', rationale: 'unFIX places the management team in one Governance Crew per Base.' },
      { id: 'forum', description: 'The Forum has an explicit participant', weight: 30, grading: 'deterministic', evaluator: 'unfixForumsParticipated', rationale: 'A Forum is a cross-Crew discussion and decision space, so participation must be modeled.' },
      { id: 'roles', description: 'Explain why Chief, Captain, and Chair are roles rather than synonyms', weight: 0, grading: 'self-reflection', rationale: 'The Chief manages the Base, a Captain leads a Crew mission, and a Chair convenes a Forum.' },
    ],
    hints: [
      { level: 1, text: 'The Direction Crew is the management team, so it is the Governance Crew. The Platform and Customer Value Crews have different Crew types.' },
      { level: 2, text: 'A Forum is not another line-management team. Add a member-of relation from a Crew or role to the Forum.' },
    ],
    expectedConceptIds: ['unfix'],
    sources: [UNFIX_SOURCE],
    modelAnswer: 'Use one Fully Integrated Digital Base containing a Governance Crew, Value Stream Crew, Platform Crew, and Technological Forum. Put the Chief in the Governance Crew and add relevant Crew participants to the Forum. The Forum coordinates a concern without becoming a second reporting structure.',
    timeTargetMinutes: 20,
  },

  // ── C15 ─ Intermediate ────────────────────────────────────────────────────────
  {
    id: 'c15-org-topologies-map',
    code: 'C15',
    title: 'Map four mandates on the Org Topologies 4×4',
    version: 1,
    type: 'graph-edit',
    difficulty: 'intermediate',
    tags: ['Org Topologies', 'mandates', '4×4'],
    summary: 'Use work evidence—not team names—to place four different mandates in the current 4×4 map.',
    instructions: [
      'Open the Org Topologies view and read each unit mission.',
      'Edit each unit: set its current skills and work mandates, add a rationale, and record at least one evidence statement.',
      'Keep current codes separate from target aspirations; this challenge maps the current state only.',
    ],
    initialDocumentId: 'c15-starter',
    referenceDocumentId: 'c15-reference',
    studioView: 'org-topologies',
    rubric: [
      { id: 'cells', description: 'All four units are placed in cells consistent with their missions', weight: 65, grading: 'deterministic', evaluator: 'orgTopologiesCodesMatch', params: { expected: { 'c15-helpdesk': 'TASKS-1', 'c15-api': 'CAPS-2', 'c15-checkout': 'PART-3', 'c15-market': 'WHOLE-4' } }, rationale: 'The two axes describe observed skills and work mandates; the current row-name codes avoid legacy terminology.' },
      { id: 'evidence', description: 'Every placement has a rationale and evidence', weight: 35, grading: 'deterministic', evaluator: 'orgTopologiesEvidencePresent', params: { unitIds: ['c15-helpdesk', 'c15-api', 'c15-checkout', 'c15-market'] }, rationale: 'A placement without evidence should remain unknown rather than become false precision.' },
    ],
    hints: [
      { level: 1, text: 'The four missions form a deliberate diagonal: functional tasks, multi-skilled capability, end-to-end partial solution, expanding whole solution.' },
      { level: 2, text: 'Current codes are TASKS/CAPS/PART/WHOLE plus skills level 1–4. Older letter-number codes are legacy.' },
    ],
    expectedConceptIds: ['org-topologies'],
    sources: [OT_SOURCE],
    modelAnswer: 'Helpdesk = TASKS-1; API Capability = CAPS-2; Checkout Slice = PART-3; New Market = WHOLE-4. Each is supported by a mission/work observation. These are current-state claims, not a maturity ranking or a demand that every unit move to the top-right.',
    timeTargetMinutes: 20,
  },

  // ── C16 ─ Advanced ────────────────────────────────────────────────────────────
  {
    id: 'c16-made-experiments',
    code: 'C16',
    title: 'Turn target mandates into MADE experiments',
    version: 1,
    type: 'graph-edit',
    difficulty: 'advanced',
    tags: ['Org Topologies', 'MADE', 'experiments'],
    summary: 'Separate current and target mappings, then connect the proposed movement to a measurable, safe-to-try change experiment.',
    instructions: [
      'Open MADE. Set target placements for Helpdesk (CAPS-2), API Capability (PART-3), and Checkout Slice (WHOLE-3).',
      'Add one or more change experiments covering all three units. Each needs a hypothesis, measure, and safe-to-try boundary.',
      'Move the MADE stage to Elevate when the experiment is ready to run.',
    ],
    initialDocumentId: 'c16-starter',
    referenceDocumentId: 'c16-reference',
    studioView: 'made',
    rubric: [
      { id: 'targets', description: 'Target mandates encode the intended direction without overwriting current state', weight: 55, grading: 'deterministic', evaluator: 'madeTargetsMatch', params: { expected: { 'c15-helpdesk': 'CAPS-2', 'c15-api': 'PART-3', 'c15-checkout': 'WHOLE-3' } }, rationale: 'Current observations and target hypotheses must remain separately inspectable.' },
      { id: 'experiments', description: 'Safe-to-try change experiments cover all target units', weight: 45, grading: 'deterministic', evaluator: 'madeExperimentsCoverUnits', params: { unitIds: ['c15-helpdesk', 'c15-api', 'c15-checkout'] }, rationale: 'A design becomes testable when it names a hypothesis, measure, scope, and rollback boundary.' },
      { id: 'causality', description: 'Explain what evidence would falsify the target hypothesis', weight: 0, grading: 'self-reflection', rationale: 'A MADE experiment should permit learning, including evidence that the target is wrong.' },
    ],
    hints: [
      { level: 1, text: 'Double-click a row or use Edit Unit to set target skills/work separately from the current mapping.' },
      { level: 2, text: 'A safe experiment bounds time and scope, identifies a measure, and says when to stop or roll back.' },
    ],
    expectedConceptIds: ['org-topologies'],
    sources: [OT_SOURCE, { title: 'The MADE Approach', authorOrOrganization: 'Org Topologies', url: 'https://www.orgtopologies.com/made', sourceType: 'official' }],
    modelAnswer: 'Keep current cells intact and record targets of CAPS-2, PART-3, and WHOLE-3. A six-week pilot on one journey could test whether broader authority reduces blocked days and lead time while escaped defects stay within a threshold. A rollback condition prevents the target from becoming an irreversible reorganization.',
    timeTargetMinutes: 25,
  },

  // ── C17 ─ Advanced ────────────────────────────────────────────────────────────
  {
    id: 'c17-less-feature-teams',
    code: 'C17',
    title: 'Replace component teams with a LeSS product design',
    version: 1,
    type: 'graph-edit',
    difficulty: 'advanced',
    tags: ['LeSS', 'feature teams', 'Product Backlog'],
    summary: 'Redesign four component teams around one shared product without creating separate team backlogs.',
    instructions: [
      'Open the LeSS view and edit the Claims Product: record one Product Backlog, one Product Owner, and a common Sprint.',
      'Edit all four teams into feature teams mapped to that same product.',
      'Rename or rewrite team missions so they no longer promise ownership of only one technical component.',
    ],
    initialDocumentId: 'c17-starter',
    referenceDocumentId: 'c17-reference',
    studioView: 'less',
    rubric: [
      { id: 'product', description: 'One Product Backlog, Product Owner, and common Sprint are recorded', weight: 45, grading: 'deterministic', evaluator: 'lessProductConfigured', params: { productId: 'c17-product' }, rationale: 'LeSS organizes around one product rather than a federation of team backlogs.' },
      { id: 'teams', description: 'At least four feature teams share the product and no component team remains', weight: 40, grading: 'deterministic', evaluator: 'lessFeatureTeams', params: { productId: 'c17-product', minimum: 4 }, rationale: 'Feature teams reduce component hand-offs by delivering customer-centric work across components.' },
      { id: 'consistent', description: 'LeSS consistency checks pass', weight: 15, grading: 'deterministic', evaluator: 'lessConsistent', rationale: 'The product-level facts and team mappings must agree.' },
      { id: 'transition', description: 'Identify one skill-development risk in the component-to-feature-team transition', weight: 0, grading: 'self-reflection', rationale: 'Relabeling teams does not instantly create cross-component skills.' },
    ],
    hints: [
      { level: 1, text: 'Use Edit product in the LeSS view for product-level facts, then Edit Unit for each team.' },
      { level: 2, text: 'A feature team is long-lived and cross-functional enough to deliver end-customer features—not a temporary project group or a renamed component team.' },
    ],
    expectedConceptIds: ['less'],
    sources: [LESS_SOURCE],
    modelAnswer: 'Configure Claims as one product with one Product Backlog, one Product Owner, and a shared Sprint. Convert Web, API, Data, and QA component teams into cross-functional feature teams drawing work from the same backlog. The difficult transition is skill broadening and shared code ownership, so use mentoring and gradual work selection rather than changing names alone.',
    timeTargetMinutes: 25,
  },

  // ── C19 ─ Advanced ────────────────────────────────────────────────────────────
  {
    id: 'c19-ai-bottleneck-migration',
    code: 'C19',
    title: 'AI bottleneck migration experiment — write a defensible conclusion',
    version: 1,
    type: 'scenario',
    difficulty: 'advanced',
    tags: ['AI', 'TOC', 'simulation', 'bottleneck'],
    summary: 'An AI coding assistant halves development time. Predict where the new bottleneck moves and evaluate the organisational consequences.',
    instructions: [
      'Study the pipeline data below and answer all three questions.',
      'The last question asks for your written conclusion — use the reflection box.',
    ],
    exerciseData: {
      kind: 'quiz',
      context: `A product-development pipeline before any AI tooling:

Stage          | People | Util.  | Notes
Requirements   | 3      | 30%    |
Development    | 10     | 85%    | ← bottleneck
Code Review    | 2      | 40%    |
Testing / QA   | 4      | 50%    |
Release        | 2      | 20%    |

An AI coding assistant is introduced that reduces Development's average service time by 50%.
This effectively halves the load on Development, dropping its utilisation to approximately 43%.

Now consider the effect on downstream stages: all stages after Development now receive work at roughly twice the rate.`,
      questions: [
        {
          id: 'q1',
          prompt: 'Before AI: which stage is the binding constraint?',
          options: [
            { id: 'a', label: 'Requirements (30% util).' },
            { id: 'b', label: 'Development (85% util).' },
            { id: 'c', label: 'Code Review (40% util).' },
            { id: 'd', label: 'Testing / QA (50% util).' },
          ],
        },
        {
          id: 'q2',
          prompt: 'After the AI assistant doubles Development output, downstream stages receive approximately twice the work. Which stage is most likely to become the new binding constraint?',
          options: [
            { id: 'a', label: 'Requirements — it still only has 30% utilisation.' },
            { id: 'b', label: 'Development — AI cannot reduce utilisation below 43%.' },
            { id: 'c', label: "Testing / QA — previously at 50%, now facing ~100% load; it's the next tightest stage." },
            { id: 'd', label: 'Release — it will be overwhelmed by the doubled throughput.' },
          ],
        },
        {
          id: 'q3',
          prompt: 'Management adds Testing capacity to match the new throughput. Which stage would logically be evaluated next?',
          options: [
            { id: 'a', label: 'Development — restore the original bottleneck after AI tools are removed.' },
            { id: 'b', label: 'Code Review — previously 40% util, now ~80% util after the AI increase; the next candidate constraint.' },
            { id: 'c', label: 'Release — it was always the final gate.' },
            { id: 'd', label: 'Requirements — the pipeline starts there.' },
          ],
        },
      ],
    },
    rubric: [
      {
        id: 'q1-correct', description: 'Identify the pre-AI bottleneck correctly',
        weight: 25, grading: 'deterministic', evaluator: 'singleAnswerCorrect',
        params: { questionId: 'q1', correctId: 'b' },
        rationale: 'Development at 85% util is the binding constraint before AI tooling.',
      },
      {
        id: 'q2-correct', description: 'Predict the constraint migration after AI doubles development output',
        weight: 40, grading: 'deterministic', evaluator: 'singleAnswerCorrect',
        params: { questionId: 'q2', correctId: 'c' },
        rationale: 'Testing was at 50% — approximately double input demand brings it to ~100%. Code Review goes from 40% to ~80%, a significant increase but slightly below Testing.',
      },
      {
        id: 'q3-correct', description: 'Identify the next stage to examine after Testing is resolved',
        weight: 35, grading: 'deterministic', evaluator: 'singleAnswerCorrect',
        params: { questionId: 'q3', correctId: 'b' },
        rationale: 'After Testing is addressed, Code Review (previously 40% → now ~80%) is the next tightest stage in the system.',
      },
      {
        id: 'conclusion', description: 'Write a one-paragraph defensible management conclusion: what does this simulation imply for how organisations should invest when adopting AI coding assistants?',
        weight: 0, grading: 'self-reflection',
        rationale: 'The numbers only matter if you can articulate the managerial consequence and the assumptions the model rests on.',
      },
    ],
    hints: [
      { level: 1, text: 'When Development produces code twice as fast, every downstream stage (Code Review, Testing, Release) must also process it twice as fast. Compare each stage\'s current utilisation to 2× its pre-AI level.' },
      { level: 2, text: 'This scenario uses a simple linear model. Real constraint migration may differ if: (a) code quality changes with AI-generated code; (b) review complexity changes; (c) test automation absorbs some of the load. What assumptions would change your answer?' },
    ],
    expectedConceptIds: ['toc-bottleneck', 'sociotechnical-systems', 'devops'],
    sources: [TOC_SOURCE, DORA_SOURCE],
    modelAnswer: 'Before AI: Development (85%) is the bottleneck (Q1). After AI doubles development output, Testing (50% → ~100%) becomes the new constraint (Q2). After Testing is addressed, Code Review (40% → ~80%) is next (Q3). Management conclusion: AI coding assistants shift bottlenecks downstream — organisations that invest only in AI tooling without expanding review, testing, and integration capacity will see throughput capped by the new constraint. This is a predictable consequence of TOC. The model assumes: AI-generated code requires the same review and testing effort as human-written code; no change in rework rates; linear throughput scaling. These assumptions should be tested before making staffing decisions.',
    timeTargetMinutes: 20,
  },

  // ── C20 ─ Advanced ────────────────────────────────────────────────────────────
  {
    id: 'c20-metric-gaming',
    code: 'C20',
    title: 'Diagnose metric gaming and recommend outcomes-based measurements',
    version: 1,
    type: 'essay',
    difficulty: 'advanced',
    tags: ['metrics', 'OKR', 'Goodhart\'s law', 'measurement'],
    summary: "Apply Goodhart's Law to diagnose gaming in three real-world metric scenarios and recommend better outcome-based alternatives.",
    instructions: [
      "Read each scenario below. For each one: (1) identify which metric is being gamed, (2) explain why the metric fails to capture the intended outcome, and (3) suggest a better outcome-based measure.",
      "Write your answer in the reflection box. There is no single correct answer — you are assessed against the rubric.",
    ],
    exerciseData: {
      kind: 'quiz',
      context: `Three IT team scenarios involving measurement problems:

Scenario A — Velocity gaming: An engineering team reports story-point velocity each sprint. After the team learns that their velocity is being compared to other teams, velocity increases 40% in three weeks, but stakeholders report that fewer valuable features are being delivered.

Scenario B — Deployment frequency: A DevOps transformation measures success by number of deployments per week. The team starts deploying trivial documentation and configuration changes to meet the target. Change failure rate increases.

Scenario C — Incident response: A support team is measured on "time to ticket closure." Tickets are now closed prematurely, then re-opened when the customer calls back. The team's SLA compliance looks excellent; customer satisfaction scores fall.`,
      questions: [
        {
          id: 'q1',
          prompt: 'Which statement best describes the common pattern across all three scenarios?',
          options: [
            { id: 'a', label: 'Teams are acting unethically and should be penalised.' },
            { id: 'b', label: "Goodhart's Law: when a measure becomes a target, it ceases to be a good measure. Teams optimise for the observable proxy rather than the underlying outcome." },
            { id: 'c', label: 'The metrics chosen are technically correct and the problem is that teams do not have the skills to meet the targets.' },
            { id: 'd', label: 'These problems would be resolved if the targets were set higher.' },
          ],
        },
      ],
    },
    rubric: [
      {
        id: 'q1-correct', description: "Identify Goodhart's Law as the underlying pattern",
        weight: 100, grading: 'deterministic', evaluator: 'singleAnswerCorrect',
        params: { questionId: 'q1', correctId: 'b' },
        rationale: "Goodhart's Law precisely describes what happens in all three scenarios: the metric is correctly identified but once it becomes a target, teams optimise for the number rather than the outcome.",
      },
      {
        id: 'diagnosis', description: 'For each scenario: identify which metric is being gamed and explain why it diverges from the intended outcome',
        weight: 40, grading: 'self-reflection',
        rationale: 'The gap between the proxy metric and the intended outcome is the analytical step — naming the game is different from explaining the mechanism.',
      },
      {
        id: 'alternatives', description: 'Suggest a better outcome-based measure for each scenario that is harder to game without improving real outcomes',
        weight: 40, grading: 'self-reflection',
        rationale: 'A good alternative measure is: (a) closer to the actual outcome, (b) harder to game without genuine improvement, and (c) appropriately lagged so teams have time to act.',
      },
    ],
    hints: [
      { level: 1, text: "Goodhart's Law: once a proxy measure becomes a target, it loses its validity as a proxy. The solution is to use multiple measures, including lagging outcome indicators that are harder to game." },
      { level: 2, text: 'For Scenario A (velocity): what do stakeholders actually want — more story points, or more customer value delivered? For Scenario B (deployments): the DORA metric is deployment frequency of changes to production, not any change — what distinguishes a meaningful deployment? For Scenario C (ticket closure): the outcome is resolved problems, not closed tickets.' },
    ],
    expectedConceptIds: ['okr', 'dora-metrics', 'lean-thinking'],
    sources: [{ title: "Measure What Matters", authorOrOrganization: 'Doerr, J.', year: 2018, sourceType: 'book' }, DORA_SOURCE],
    modelAnswer: "Pattern: Goodhart's Law — all three teams optimised the measurable proxy rather than the underlying outcome (Q1). Scenario A: velocity is gamed by inflating estimates; better measure = number of user stories that pass acceptance criteria AND are used by customers within 30 days. Scenario B: deployment frequency is gamed by trivial deploys; better measure = deployment frequency of changes to user-facing functionality + change failure rate together (DORA four key metrics). Scenario C: closure time is gamed by premature closure; better measure = time to resolution confirmed by customer (first-contact resolution rate + customer satisfaction). The principle: use paired measures — the proxy metric + a harder-to-game outcome indicator. Multiple independent measures are harder to game simultaneously without genuinely improving the underlying performance.",
    timeTargetMinutes: 25,
  },

  // ── C21 ─ Advanced ────────────────────────────────────────────────────────────
  {
    id: 'c21-platform-autonomy',
    code: 'C21',
    title: 'Balance platform autonomy, security control, and product-team flow',
    version: 1,
    type: 'graph-edit',
    difficulty: 'advanced',
    tags: ['platform engineering', 'Team Topologies', 'security', 'X-as-a-Service'],
    summary: 'A platform team manually gates every deploy, blocking product teams. Redesign to enable self-service while keeping PCI controls in place.',
    instructions: [
      'Open the model in Studio — Team Topologies view. The Platform team currently has open-ended collaborations with all three product teams for every deployment.',
      'Replace collaborations with X-as-a-Service relations for non-PCI deploys. The Payments team may keep one collaboration for the PCI security scan — but bound it by date.',
      'Use the Diagnostics tab to verify congruence and check for open collaborations.',
    ],
    initialDocumentId: 'c21-starter',
    referenceDocumentId: 'c21-reference',
    rubric: [
      {
        id: 'bounded', description: 'No open-ended collaborations remain',
        weight: 30, grading: 'deterministic', evaluator: 'collaborationsTimeBounded',
        rationale: 'Manual deploy gates expressed as open-ended collaborations are the root problem. If a collaboration must remain (PCI), it needs a defined end date.',
      },
      {
        id: 'xaas-contracts', description: 'X-as-a-Service relations have described contracts',
        weight: 30, grading: 'deterministic', evaluator: 'xaasHasContract',
        rationale: 'Product teams can only self-serve if the platform documents what it offers and how.',
      },
      {
        id: 'congruence', description: 'All cross-team service dependencies remain supported',
        weight: 40, grading: 'deterministic', evaluator: 'congruenceAtLeast',
        params: { min: 0.9 },
        rationale: 'Removing collaborations must not leave service dependencies without coordination.',
      },
      {
        id: 'security-reasoning', description: 'Explain why the PCI security scan must remain a gate, and what the platform team must build before removing manual approval for non-PCI deploys',
        weight: 15, grading: 'self-reflection',
        rationale: 'A label change without real self-service capability (documentation, golden paths, automated checks) only shifts the bottleneck.',
      },
    ],
    hints: [
      { level: 1, text: 'The Payments team\'s deploy touches PCI-scoped card-handling code and must pass the Security Scan Gate — this is a real compliance requirement, not a process inefficiency. The other two teams\' deploys do not touch PCI scope.' },
      { level: 2, text: 'X-as-a-Service needs: (1) a documented interface (what the platform provides), (2) a golden path (the standard way to use it), and (3) an agreed SLO. None of these exist yet — note that your model change signals intent, not completion.' },
    ],
    expectedConceptIds: ['platform-engineering', 'team-topologies', 'devops'],
    sources: [TT_SOURCE, DORA_SOURCE],
    modelAnswer: 'Replace the three open-ended collaborations with X-as-a-Service relations for Search and Accounts (non-PCI). For Payments, replace the general collaboration with an X-as-a-Service relation for non-PCI deploys and keep one time-bounded collaboration for defining automated security-scan acceptance criteria. Each X-as-a-Service relation needs a documented contract. Main risks: the platform has to build a golden path and documentation before the product teams can actually self-serve; switching the diagram label without this just moves the bottleneck from a formal gate to ad-hoc requests for help.',
    timeTargetMinutes: 30,
  },

  // ── C22 ─ Advanced ────────────────────────────────────────────────────────────
  {
    id: 'c22-university-it-case',
    code: 'C22',
    title: 'Design a university IT service organisation for modern delivery',
    version: 1,
    type: 'essay',
    difficulty: 'advanced',
    tags: ['org design', 'Team Topologies', 'case study', 'higher education IT'],
    summary: 'A 55-person university IT service organisation is structured around technology silos. Propose a redesign for improved student and staff service delivery.',
    instructions: [
      'Open the existing Mediflow model (used for C08) as a comparable reference in Studio.',
      'Read the scenario description below and write your proposed redesign in the reflection box.',
      'Apply at least two frameworks (e.g. Team Topologies + one other) and explain their complementary roles.',
      'Identify at least one design risk and how you would monitor it.',
    ],
    exerciseData: {
      kind: 'quiz',
      context: `CampusIT (fictional) supports 20,000 students and 3,000 staff at a mid-sized university.
Current structure: 7 teams organised by technology — Networks, Servers, Applications, Service Desk (Tier 1), Service Desk (Tier 2), Security, and Projects. A student who needs help with a failing laptop that has both a software and a VPN issue must be passed between three teams. The university's digital transformation strategy requires delivering a new student digital experience within 18 months.`,
      questions: [
        {
          id: 'q1',
          prompt: 'Which structural problem most directly impedes student service experience in the current model?',
          options: [
            { id: 'a', label: 'Too many technology teams — they should all be merged into one.' },
            { id: 'b', label: 'Services are owned by technology capability, not by student/staff journeys — so a cross-technology problem requires multiple hand-offs.' },
            { id: 'c', label: 'The Service Desk is split into Tier 1 and Tier 2, which is always a mistake.' },
            { id: 'd', label: 'The university has too few staff to reorganise.' },
          ],
        },
      ],
    },
    rubric: [
      {
        id: 'q1-correct', description: 'Identify technology-silo ownership as the root structural problem',
        weight: 100, grading: 'deterministic', evaluator: 'singleAnswerCorrect',
        params: { questionId: 'q1', correctId: 'b' },
        rationale: 'Technology-silo ownership creates hand-offs on any cross-capability student journey — the key insight before proposing a redesign.',
      },
      {
        id: 'redesign', description: 'Propose a concrete redesign applying Team Topologies or another framework',
        weight: 50, grading: 'self-reflection',
        rationale: 'The design must name the teams, their types (if using TT), their owned services/journeys, and how they interact.',
      },
      {
        id: 'multi-framework', description: 'Explain how a second framework (e.g. Org Topologies, Cynefin, VSM) complements the first',
        weight: 20, grading: 'self-reflection',
        rationale: 'Real org design requires more than one lens — what does the second framework reveal that the first misses?',
      },
      {
        id: 'risk-monitoring', description: 'Identify one design risk and describe a monitoring mechanism',
        weight: 15, grading: 'self-reflection',
        rationale: 'All designs have risks; naming and monitoring them is part of responsible decision-making.',
      },
    ],
    hints: [
      { level: 1, text: 'Consider: what are the primary student and staff "journeys" through IT services? A student laptop issue, a staff account problem, an LMS access failure. Can a single team own each journey end to end, or does scarce specialist knowledge (e.g. network security) require a different pattern?' },
      { level: 2, text: 'Team Topologies might suggest: stream-aligned teams for each major journey (Student IT, Staff IT, Research IT), a Platform team for infrastructure/authentication, and an enabling team for cyber-security capability building. Org Topologies could then map each team\'s current vs target skills and work mandate to identify transition experiments.' },
    ],
    expectedConceptIds: ['team-topologies', 'conways-law', 'administrative-principles-fayol'],
    sources: [TT_SOURCE],
    modelAnswer: 'The root problem is technology-silo ownership (Q1). A Team Topologies design might create three stream-aligned teams (Student Digital, Staff IT, Research & Teaching Technology) that each own the end-to-end experience for their user group; a Platform team for shared infrastructure, authentication, and observability; and a Cyber Security enabling team that builds security capability across stream teams without permanently gating every change. Org Topologies can map the current mandate profile (most teams are probably in TASKS-1 or TASKS-2 — functional specialisation with low work mandate) and design a transition path toward higher work mandate. Main risk: the stream teams lack deep network/server expertise initially — monitor via skills matrix and provide an enabling team or structured mentoring for the transition period.',
    timeTargetMinutes: 35,
  },

  // ── C23 ─ Advanced ────────────────────────────────────────────────────────────
  {
    id: 'c23-spotify-copy-wrong',
    code: 'C23',
    title: "Why a direct 'Spotify model' copy is not contextually justified",
    version: 1,
    type: 'essay',
    difficulty: 'advanced',
    tags: ['Spotify model', 'contingency', 'org design', 'critical thinking'],
    summary: "Apply contingency theory and critical reading to explain why copying Spotify's organisational model without contextual analysis is likely to fail.",
    instructions: [
      'Read the scenario and write your analysis in the reflection box.',
      'Your analysis should: (1) identify at least three contextual factors the company differs on, (2) explain what the Spotify model actually was and its known issues, (3) recommend an evidence-based alternative approach.',
    ],
    exerciseData: {
      kind: 'quiz',
      context: `A 300-person financial services company has read about "the Spotify model" — squads, tribes, chapters, and guilds. Leadership wants to reorganise immediately to "be like Spotify."

Context about the company: it processes regulated financial transactions; its technology team is a cost centre, not a product organisation; most teams have stable, predictable workloads with low ambiguity; the team skills are highly specialised (securities pricing, risk models, regulatory reporting); and the company has a formal change management framework required by its regulator.`,
      questions: [
        {
          id: 'q1',
          prompt: 'Which statement best reflects an evidence-based assessment of this proposal?',
          options: [
            { id: 'a', label: 'The Spotify model is proven and should be copied exactly; the company is just resisting change.' },
            { id: 'b', label: 'The Spotify model was an internal blog post describing one company\'s approach at one point in time — it was not a universally validated model, and Spotify itself changed its organisation significantly afterwards.' },
            { id: 'c', label: 'Squads, tribes and guilds are official frameworks like Team Topologies and should always be implemented together.' },
            { id: 'd', label: 'The company should copy the Spotify model but call it something else to avoid pushback.' },
          ],
        },
      ],
    },
    rubric: [
      {
        id: 'q1-correct', description: 'Correctly characterise the provenance and limitations of the Spotify model',
        weight: 100, grading: 'deterministic', evaluator: 'singleAnswerCorrect',
        params: { questionId: 'q1', correctId: 'b' },
        rationale: "The 'Spotify model' was two blog posts by Henrik Kniberg and Anders Ivarsson describing Spotify circa 2012-2013. Spotify itself described it as aspirational, not as what they actually had. It is not a peer-reviewed framework.",
      },
      {
        id: 'contextual-factors', description: 'Identify at least three contextual factors that make the Spotify model a poor fit for this company',
        weight: 40, grading: 'self-reflection',
        rationale: 'The contextual analysis is the core of contingency-theory application: what makes the environments different?',
      },
      {
        id: 'evidence-based-alternative', description: 'Recommend a specific, evidence-based approach that addresses the company\'s actual problems rather than copying a model',
        weight: 40, grading: 'self-reflection',
        rationale: "A good alternative is: grounded in the company's actual context, references frameworks with clearer provenance, and includes a diagnostic step before a redesign step.",
      },
    ],
    hints: [
      { level: 1, text: 'What are the environmental conditions in the scenario? Stable demand, regulated, cost-centre IT, specialised skills. What were Spotify\'s conditions when the blog posts were written? Fast-growing consumer tech, product company, competitive talent market, high ambiguity. Are these similar?' },
      { level: 2, text: 'The Spotify blog posts were explicitly labelled as describing "how we work today" (aspirational), not a how-to guide. Joakim Sundén (former Spotify engineer) later wrote that "the Spotify model is basically fake." Consider what a responsible evidence base looks like versus "we read a blog post."' },
    ],
    expectedConceptIds: ['contingency-theory', 'team-topologies', 'administrative-principles-fayol'],
    sources: [{ title: 'Scaling Agile @ Spotify', authorOrOrganization: 'Kniberg, H. & Ivarsson, A.', year: 2012, sourceType: 'paper', note: 'Internal Spotify blog post — aspirational description, not a validated framework' }],
    modelAnswer: "The Spotify model provenance: two internal blog posts from 2012-2013, explicitly described as aspirational; Spotify changed its organisation substantially after publication (Q1). Contextual mismatch factors: (1) Spotify was a product company with high ambiguity and competitive market; this company is a regulated cost-centre with stable, predictable work; (2) Spotify's regulated context (music licensing) differs fundamentally from financial services compliance that governs team structures and change controls; (3) Spotify's squad model assumes teams can own end-to-end delivery — specialised financial models (risk, pricing) may require complicated-subsystem patterns, not autonomous squads; (4) Spotify's tribe/squad structure had reported coordination problems at scale — these were not resolved by the model. Evidence-based alternative: (1) diagnose the actual problems (lead time, quality, coordination overhead); (2) use Team Topologies as a more formally articulated framework to map current team types; (3) use Org Topologies to assess skills and work mandates and design targeted experiments toward higher-value team mandates where the regulatory environment permits; (4) start with one value-stream improvement rather than a company-wide reorganisation.",
    timeTargetMinutes: 30,
  },

  // ── C24 ─ Advanced ────────────────────────────────────────────────────────────
  {
    id: 'c24-compare-frameworks',
    code: 'C24',
    title: 'Deliver a change memo comparing hierarchy, Team Topologies and Org Topologies',
    version: 1,
    type: 'essay',
    difficulty: 'advanced',
    tags: ['Team Topologies', 'Org Topologies', 'classical hierarchy', 'multi-framework'],
    summary: 'Apply three organisational frameworks to the same scenario and write a recommendation memo explaining the trade-offs.',
    instructions: [
      'Read the scenario. Write a change memo in the reflection box covering: (1) how each framework analyses the current state, (2) what each framework would recommend, (3) which approach (or hybrid) you recommend and why, (4) the main risk of your recommendation.',
    ],
    exerciseData: {
      kind: 'quiz',
      context: `A 120-person software product company has a traditional functional hierarchy: Engineering (Frontend, Backend, QA, DevOps), Product Management, and UX Design. Each feature requires sign-off from three VPs before shipping, resulting in 3-month average lead time. The company faces a fast-moving competitor with 2-week release cycles.

You have been asked to recommend a structural change.`,
      questions: [
        {
          id: 'q1',
          prompt: 'Which statement most accurately describes how the three frameworks differ in their unit of analysis?',
          options: [
            { id: 'a', label: 'All three frameworks have the same unit of analysis — they just use different terminology.' },
            { id: 'b', label: 'Classical hierarchy analyses reporting lines and formal authority; Team Topologies analyses team purpose and interaction patterns; Org Topologies analyses skills and work mandates on a 2D matrix.' },
            { id: 'c', label: 'Team Topologies and Org Topologies are the same framework under different brand names.' },
            { id: 'd', label: 'Classical hierarchy is obsolete and should never be applied alongside modern frameworks.' },
          ],
        },
      ],
    },
    rubric: [
      {
        id: 'q1-correct', description: 'Distinguish the unit of analysis of the three frameworks',
        weight: 100, grading: 'deterministic', evaluator: 'singleAnswerCorrect',
        params: { questionId: 'q1', correctId: 'b' },
        rationale: 'The three frameworks are complementary lenses, not competing alternatives. Each reveals different aspects of the organisation.',
      },
      {
        id: 'three-analyses', description: 'Apply each of the three frameworks to the current-state diagnosis',
        weight: 35, grading: 'self-reflection',
        rationale: 'Each framework must produce a substantively different diagnosis — if two produce identical diagnoses, one was not genuinely applied.',
      },
      {
        id: 'recommendation', description: 'State a specific, defensible recommendation with explicit trade-offs',
        weight: 35, grading: 'self-reflection',
        rationale: 'A recommendation without trade-offs is not defensible — the memo must acknowledge what is given up.',
      },
      {
        id: 'risk', description: 'Name the main risk of the recommendation and how it would be monitored',
        weight: 15, grading: 'self-reflection',
        rationale: 'All structural changes have risks. Naming them is part of responsible decision-making and demonstrates critical analysis beyond framework application.',
      },
    ],
    hints: [
      { level: 1, text: 'Classical hierarchy analysis: count reporting layers, identify decision rights, assess where the three-VP sign-off creates a bottleneck. What Fayol principle does three sign-offs potentially violate? Team Topologies analysis: are current teams stream-aligned (owning an end-to-end journey) or component teams (owning a technology layer)? Org Topologies analysis: map each team\'s current skills mandate (functional=1; multi-skill=2; end-to-end=3; expanding=4) and work mandate (tasks=1; capabilities=2; partial solution=3; whole solution=4).' },
      { level: 2, text: 'A valid recommendation might combine elements: use Org Topologies to design the target mandate profile (e.g. move from TASKS-1 to CAPS-3 for the product teams over 18 months), Team Topologies to define team types and interaction modes for the transition, and classical hierarchy analysis to identify which formal authority changes are needed (e.g. which VP decisions can be delegated). A hybrid analysis is stronger than choosing only one framework.' },
    ],
    expectedConceptIds: ['team-topologies', 'administrative-principles-fayol', 'contingency-theory'],
    sources: [TT_SOURCE, { title: '10X ORG', authorOrOrganization: 'Krivitsky, A., Larman, C. & Flemm, R.', year: 2026, sourceType: 'book' }],
    modelAnswer: "Unit of analysis differences (Q1): Classical hierarchy = reporting lines and formal authority. Team Topologies = team purpose/type and interaction mode. Org Topologies = skills mandate × work mandate on a 4×4 grid. Three-framework current-state analysis: Classical hierarchy — three-VP sign-off creates a 3-month approval bottleneck; teams lack decision authority (Fayol: authority and responsibility mismatch). Team Topologies — teams are component teams (Frontend/Backend/QA), not stream-aligned; component teams share ownership of every feature, creating Conway mismatches and high hand-off counts. Org Topologies — most teams are likely TASKS-1 (functional skills, task-level work mandate); the company needs to move toward CAPS-3 or PART-3 for product teams. Recommendation: (1) form 2-3 cross-functional, stream-aligned product teams with delegated authority to ship (resolves VP bottleneck and Conway mismatch); (2) keep a Platform team for DevOps; (3) use Org Topologies MADE to design the mandate transition and track it. Trade-offs: stream teams initially lack depth in all specialisms (risk: quality regression in early months); VP authority reduction may create political resistance. Monitoring: track mean lead time per value stream; monitor escaped defects; quarterly MADE reassessment.",
    timeTargetMinutes: 40,
  },

  // ── C-TT — flagship case ──────────────────────────────────────────────────────
  {
    id: 'tt-checkout-redesign',
    code: 'C-TT',
    title: 'Redesign checkout for flow without losing security specialism',
    version: 1,
    type: 'graph-edit',
    difficulty: 'advanced',
    tags: ['Team Topologies', 'Conway', 'flagship case'],
    summary: 'Component teams spread a checkout change across many hand-offs. Restructure ownership and interactions for faster flow while keeping payment security credible.',
    instructions: [
      "Read the case brief (document description) and inspect the 'Saved checkout address' and 'Pay by card' flows in the Analysis tab.",
      'Create or rename teams, move service ownership (`owns` relations), remove blocking hand-offs and define interactions.',
      'Keep card tokenization with a team focused on payment security.',
      'Record your key assumptions as notes, then use "Check design". Several different designs can score fully.',
    ],
    initialDocumentId: 'ecommerce-initial',
    referenceDocumentId: 'ecommerce-target',
    rubric: [
      { id: 'saved-address', description: '"Saved checkout address" needs at most 2 hand-offs', weight: 25, grading: 'deterministic', evaluator: 'valueStreamHandoffsAtMost', params: { valueStreamId: 'vs-saved-address', max: 2 }, rationale: 'Fewer teams on the path means fewer queues for a typical change.' },
      { id: 'pay-by-card', description: '"Pay by card" needs at most 3 hand-offs', weight: 15, grading: 'deterministic', evaluator: 'valueStreamHandoffsAtMost', params: { valueStreamId: 'vs-pay-by-card', max: 3 }, rationale: 'Payments legitimately involve a specialist, so the target is looser.' },
      { id: 'owned', description: 'Every service has an owner', weight: 15, grading: 'deterministic', evaluator: 'allServicesOwned', rationale: 'Redesigns often orphan services that nobody chose to own.' },
      { id: 'specialist', description: 'Card tokenization stays with a payment-security-focused team', weight: 20, grading: 'deterministic', evaluator: 'specialistOwnsOnlyDomain', params: { serviceId: 's-tokenization', domain: 'payment-security' }, rationale: 'PCI DSS scope and scarce expertise justify a specialist boundary.' },
      { id: 'congruence', description: 'At least 90% of cross-team dependencies are backed by an interaction', weight: 15, grading: 'deterministic', evaluator: 'congruenceAtLeast', params: { min: 0.9 }, rationale: 'Where teams must coordinate, the organisation should say how.' },
      { id: 'collab', description: 'Collaborations are time-bounded', weight: 10, grading: 'deterministic', evaluator: 'collaborationsTimeBounded', rationale: 'Permanent collaboration usually signals a boundary in the wrong place.' },
      { id: 'assumptions', description: 'State your assumptions and the main risk of the transition', weight: 0, grading: 'self-reflection', rationale: 'The model counts hand-offs; it cannot tell whether people have the skills, or whether the release controls still satisfy the payment provider.' },
    ],
    hints: [
      { level: 1, text: 'Hand-offs come from two sources: services on the path owned by different teams, and team → team "depends-on" relations (testing, releases, reviews).' },
      { level: 2, text: 'A platform team offering self-service X-as-a-Service is not counted as a hand-off; a release team that must approve each release is.' },
      { level: 3, text: 'Try a stream-aligned team that owns checkout web, checkout API, payment adapter and order data, consuming tokenization as a service.' },
    ],
    expectedConceptIds: ['team-topologies', 'conways-law', 'platform-engineering', 'sociotechnical-systems'],
    sources: [TT_SOURCE],
    modelAnswer: 'The reference redesign forms Checkout & Payments, Customer Account and Browse & Cart stream-aligned teams; Operations and Release become a Delivery Platform offering self-service pipelines with automated release controls; Payment Security remains a complicated-subsystem team offering tokenization X-as-a-Service plus a time-bound collaboration for a migration; former QA and security reviewers form an enabling team. Main risks: stream teams lack testing and database skills at first, and the payment provider must accept automated release controls.',
    timeTargetMinutes: 40,
  },
];

export const CHALLENGE_BY_ID = new Map(CHALLENGES.map(c => [c.id, c]));
