/**
 * Registry of interactive visualizations (each also embeddable in lessons). Article `visualizations`
 * entries must reference an id here (enforced by contentChecks).
 */
export interface VisualizationRecipe {
  id: string;
  title: string;
  /** Link text used where the figure is offered (concept "Try it" lists). */
  description: string;
  /** One sentence shown next to the title in the figure card. */
  caption: string;
  /** Plain-text equivalent: one list item per line, readable without the picture. Empty only for link-only entries. */
  asText: string[];
  /** 'figure' renders in a FigureCard (page and lessons); 'link' only points somewhere else (e.g. the timeline tab). */
  kind: 'figure' | 'link';
  /** Route that opens the working visualization. */
  to: string;
  /** Authorship plus the sourced concepts whose models the original UI implements. */
  provenance: {
    kind: 'original-implementation';
    sourceConceptIds: string[];
  };
}

export const VISUALIZATIONS: VisualizationRecipe[] = [
  {
    id: 'timeline',
    kind: 'link',
    title: 'Historical timeline',
    description: 'See where this idea sits among overlapping schools of management thought.',
    caption: 'Where this idea sits among overlapping schools of management thought.',
    asText: [],
    to: '/encyclopedia?tab=timeline',
    provenance: { kind: 'original-implementation', sourceConceptIds: ['scientific-management'] },
  },
  {
    id: 'schein-iceberg',
    kind: 'figure',
    title: "Schein's culture iceberg",
    description: 'Open each layer of the iceberg — artifacts, espoused values, basic assumptions — to see IT examples and what it takes to change them.',
    caption: 'Click a layer: the deeper it is, the harder it is to observe — and the more it drives actual behaviour.',
    asText: [
      'Level 1, artifacts (above the waterline): what you can see — office layout, post-mortem templates, meeting rituals, org charts. Easy to change, but changing only this level produces compliance without culture shift.',
      'Level 2, espoused values (at the waterline): what people say they believe — handbook statements such as "we learn from failure", mission statements, engineering principles, OKRs.',
      'Level 3, basic underlying assumptions (deep below): what people take for granted without noticing — "outages reflect individual competence", "good engineers don\'t ask for help".',
      'A gap between levels 2 and 3 is the usual sign of cultural tension: the handbook says blameless, the assumption says blame.',
      'Real culture change happens at level 3 and needs leadership modelling, aligned rewards and years of consistent behaviour.',
    ],
    to: '/viz/schein-iceberg',
    provenance: { kind: 'original-implementation', sourceConceptIds: ['schein-culture'] },
  },
  {
    id: 'cvf-quadrant',
    kind: 'figure',
    title: 'Competing Values Framework',
    description: 'Click each CVF quadrant (Clan, Adhocracy, Hierarchy, Market) to see IT scenarios, strengths and risks.',
    caption: 'Culture mapped on two axes — internal or external focus, flexibility or stability. Click a quadrant for its IT scenario, strengths and risks.',
    asText: [
      'Horizontal axis: internal focus (left) versus external focus (right). Vertical axis: flexibility (top) versus stability (bottom).',
      'Clan (internal, flexible): collaboration and mentoring — e.g. a team whose stand-ups start with personal check-ins and whose mistakes are shared openly.',
      'Adhocracy (external, flexible): experimentation and speed — e.g. hackathons, daily deployable experiments, failed experiments treated as learning.',
      'Hierarchy (internal, stable): control and consistency — e.g. ITIL change management with impact assessments, rollback plans and approvals.',
      'Market (external, stable): results and competition — e.g. bonuses tied to features shipped, which can push speed over quality.',
      'Each quadrant has strengths and risks; most IT organisations combine several, and opposite quadrants pull against each other.',
    ],
    to: '/viz/cvf-quadrant',
    provenance: { kind: 'original-implementation', sourceConceptIds: ['cvf-culture'] },
  },
  {
    id: 'westrum-comparison',
    kind: 'figure',
    title: 'Westrum culture comparison',
    description: 'Compare Pathological, Bureaucratic and Generative cultures across seven dimensions, including DORA / DevOps outcomes.',
    caption: 'How three types of organisation handle information — the cultural factor DORA research found most predictive of delivery performance.',
    asText: [
      'Three types: pathological (power-oriented), bureaucratic (rule-oriented) and generative (performance-oriented).',
      'Information flow: withheld for political reasons / may arrive but gets diluted through layers / actively sought and shared.',
      'Failures and incidents: hidden, messengers punished / investigated for rule compliance / treated as learning, with the system — not the person — in focus.',
      'Collaboration, new ideas and responses to bad news follow the same pattern: discouraged, tolerated, or actively sought.',
      'DORA / DevOps research links the generative type with higher software delivery performance and better organisational outcomes.',
      'Choose a type in the figure to highlight its column across all seven dimensions.',
    ],
    to: '/viz/westrum-comparison',
    provenance: { kind: 'original-implementation', sourceConceptIds: ['westrum-culture'] },
  },
  {
    id: 'span-of-control',
    kind: 'figure',
    title: 'Span of control',
    description: 'Adjust the manager span and hierarchy layers to see how the org tree changes and what the trade-offs are.',
    caption: 'Change how many people each manager leads and how many layers there are, and watch the shape of the organisation change.',
    asText: [
      'Two controls: span of control (direct reports per manager) and the number of hierarchy layers. The tree and the head count below it update together.',
      'Span 2: very narrow, a tall hierarchy that allows close supervision of high-stakes or novel work, at a high cost in managers.',
      'Span 4: narrow, common in traditional and regulated organisations; decisions travel up several levels.',
      'Span 6–7: moderate, typical in knowledge work; managers coordinate and coach rather than supervise.',
      'Span 8–10+: wide and flat; managers must delegate, which works with experienced, self-directed teams and fails when people need close support.',
      'Example: with span 8 and three layers, 64 people work at the bottom of the tree.',
    ],
    to: '/viz/span-of-control',
    provenance: { kind: 'original-implementation', sourceConceptIds: ['span-and-layers'] },
  },
  {
    id: 'org-structure-gallery',
    kind: 'figure',
    title: 'Organisation structure gallery',
    description: 'Compare the four core structural patterns — functional, divisional, matrix and network — with diagrams, trade-offs and IT examples.',
    caption: 'Four common IT structures, each with different trade-offs for delivery speed, specialisation and coordination cost.',
    asText: [
      'Functional (silo): teams grouped by specialty — Frontend, Backend, QA, DevOps, Security. Deep skills, but every cross-cutting feature traverses all the silos.',
      'Divisional (product): teams grouped by product, market or customer segment, each with its own functions. Fast within a division, with duplication across divisions.',
      'Matrix: engineers report to a functional manager (skills, career) and a product lead (delivery). Shares expertise, at the cost of dual reporting and conflicting priorities.',
      'Network / platform: a platform team offers shared services as X-as-a-Service to several stream-aligned teams. Reduces load on the stream teams if the platform is run as a product.',
      'Select a pattern in the figure to see its diagram, advantages, disadvantages and an IT example.',
    ],
    to: '/viz/org-structure-gallery',
    provenance: { kind: 'original-implementation', sourceConceptIds: ['functional-structure', 'divisional-structure', 'matrix-structure', 'network-organization'] },
  },
  {
    id: 'bottleneck-explorer',
    kind: 'figure',
    title: 'Bottleneck explorer',
    description: 'Change stage capacities and arrivals in a four-stage delivery pipeline; see the constraint, utilisation and queue growth — and what happens when AI speeds up development.',
    caption: 'Four stages in series: change how much each can finish per day and how much work arrives. Steady-state and deterministic — a teaching simplification, not a forecast.',
    asText: [
      'Stages in order: Analysis, Development, Testing, Release. Defaults: 4 items arrive per day; capacities 6, 5, 3 and 8 per day.',
      'Throughput equals the capacity of the slowest stage (or the arrival rate, if every stage keeps up). With the defaults, Testing is the constraint: throughput is 3 per day and Testing\'s queue grows by 1 item a day.',
      'Adding capacity anywhere except the constraint leaves throughput unchanged.',
      'The "AI doubles development speed" switch doubles Development capacity. With the defaults nothing reaches customers sooner, because Testing is still the constraint.',
      'If Development is set below Testing, doubling it helps — until the constraint moves to Testing.',
      'Real flow is variable, so queues form well before a stage reaches 100% busy (see Little\'s Law and queueing theory).',
    ],
    to: '/viz/bottleneck-explorer',
    provenance: { kind: 'original-implementation', sourceConceptIds: ['toc-bottleneck', 'littles-law'] },
  },
  {
    id: 'handoff-path',
    kind: 'figure',
    title: 'How a change travels',
    description: 'Follow one checkout change through component teams and through a stream-aligned team; count the hand-offs and the days spent waiting.',
    caption: 'One saved-address change at a fictional online shop, through component teams or a stream-aligned team. The numbers are illustrative.',
    asText: [
      'Component teams: Request → UX Design → Web Frontend → Backend API → Database → QA → Release → Live. Six hand-offs between teams.',
      'Each component team works on the change for half a day to a day, but the change waits in each queue first: 2 days for UX, 1 for Web, 2 for the API, 2 for the database, 1 for QA and 4 for the fortnightly release train.',
      'Result: 4 days of work take 16 days, 12 of them waiting.',
      'Stream-aligned team: Request → Checkout team → Live. One hand-off. The team designs, builds, tests and releases the change itself.',
      'The Delivery Platform (self-service pipeline, automated release checks) and Payment Security (tokenisation) are consumed as services — no queue, no hand-off — so specialist expertise is kept.',
      'Result: the same 4 days of work take 5 days. Conway\'s Law in action: the path of a change follows the team boundaries.',
    ],
    to: '/viz/handoff-path',
    provenance: { kind: 'original-implementation', sourceConceptIds: ['conways-law', 'team-topologies', 'toc-bottleneck'] },
  },
  {
    id: 'tt-interactions',
    kind: 'figure',
    title: 'Team types and interaction modes',
    description: 'Build up the four Team Topologies team types and three interaction modes one idea at a time.',
    caption: 'The four team types and three interaction modes, built up one idea at a time.',
    asText: [
      'Stream-aligned teams (Checkout, Account) each own a customer journey end to end. They are the default team type.',
      'The Platform team offers internal services to both stream-aligned teams as X-as-a-Service: they consume them without asking.',
      'The Enabling team facilitates the Checkout team: it coaches a new capability for a few weeks, then moves on.',
      'The Complicated-subsystem team (e.g. pricing models) collaborates with the Account team while their interface is new — for a set period.',
      'Interaction modes are expected to change: collaboration usually settles into X-as-a-Service once the interface is understood.',
    ],
    to: '/viz/tt-interactions',
    provenance: { kind: 'original-implementation', sourceConceptIds: ['team-topologies'] },
  },
];

export const VISUALIZATION_BY_ID = new Map(VISUALIZATIONS.map(v => [v.id, v]));
