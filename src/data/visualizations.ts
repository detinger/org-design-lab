/**
 * Registry of visualizations that actually run in the app. Article `visualizations`
 * entries must reference an id here (enforced by contentChecks).
 */
export interface VisualizationRecipe {
  id: string;
  title: string;
  description: string;
  /** Route that opens the working visualization. */
  to: string;
}

export const VISUALIZATIONS: VisualizationRecipe[] = [
  {
    id: 'org-chart',
    title: 'Org chart of a functional IT department',
    description: 'Open the 20-unit sample organization in Org Studio: inspect reporting lines and span of control, then edit it.',
    to: '/studio?sample=functional-it',
  },
  {
    id: 'team-topologies-view',
    title: 'Team Topologies view of an e-commerce company',
    description: 'See component teams, blocking hand-offs and interaction modes; change team types and interactions and watch the analysis update.',
    to: '/studio?sample=ecommerce-initial&view=team-topologies',
  },
  {
    id: 'architecture-alignment',
    title: 'Architecture vs. team boundaries (Conway mismatch explorer)',
    description: 'Services grouped by owning team; dependencies that cross team boundaries without an agreed interaction are flagged.',
    to: '/studio?sample=ecommerce-initial&view=architecture',
  },
  {
    id: 'org-topologies-map',
    title: 'Org Topologies 2×2 and 4×4 mandate map',
    description: 'Inspect all 16 current cell codes, toggle current and target state, and edit rationale, evidence, and strategic fit.',
    to: '/studio?sample=phase5-nimbus&view=org-topologies',
  },
  {
    id: 'made-workspace',
    title: 'MADE change-experiment workspace',
    description: 'Compare current and target mandates, then inspect or edit measurable safe-to-try change experiments.',
    to: '/studio?sample=phase5-nimbus&view=made',
  },
  {
    id: 'unfix-view',
    title: 'unFIX Base, Crew, Forum, and roles graph',
    description: 'Explore three compound Bases with typed Crews, Forums, Governance Crews, and explicit role relationships.',
    to: '/studio?sample=phase5-nimbus&view=unfix',
  },
  {
    id: 'less-view',
    title: 'LeSS product and Requirement Area view',
    description: 'Inspect one shared Product Backlog, Product Owner, common Sprint, feature teams, and LeSS Huge Requirement Areas.',
    to: '/studio?sample=phase5-nimbus&view=less',
  },
  {
    id: 'framework-compare',
    title: 'Same-project framework comparison',
    description: 'Compare Team Topologies, Org Topologies, unFIX, and LeSS mappings without manufacturing equivalence where data is missing.',
    to: '/studio?sample=phase5-nimbus&view=compare',
  },
  {
    id: 'timeline',
    title: 'Historical timeline',
    description: 'See where this idea sits among overlapping schools of management thought.',
    to: '/explore?tab=timeline',
  },
  {
    id: 'schein-iceberg',
    title: "Schein's Culture Iceberg (interactive)",
    description: "Click each layer of the iceberg — artifacts, espoused values, basic assumptions — to see IT examples and change notes.",
    to: '/viz/schein-iceberg',
  },
  {
    id: 'cvf-quadrant',
    title: 'CVF Quadrant Explorer (interactive)',
    description: 'Click each CVF quadrant (Clan, Adhocracy, Hierarchy, Market) to see IT scenarios, strengths, and risks.',
    to: '/viz/cvf-quadrant',
  },
  {
    id: 'westrum-comparison',
    title: 'Westrum Culture Comparison Table',
    description: 'Compare Pathological, Bureaucratic, and Generative cultures across 7 dimensions including DORA/DevOps outcomes.',
    to: '/viz/westrum-comparison',
  },
  {
    id: 'span-of-control',
    title: 'Span of Control Explorer (interactive)',
    description: 'Adjust the manager span and hierarchy layers to see how the org tree changes and what the trade-offs are.',
    to: '/viz/span-of-control',
  },
  {
    id: 'org-structure-gallery',
    title: 'Org Structure Gallery (functional, divisional, matrix, network)',
    description: 'Compare the four core organisational structure patterns with diagrams, advantages, disadvantages, and IT examples.',
    to: '/viz/org-structure-gallery',
  },
];

export const VISUALIZATION_BY_ID = new Map(VISUALIZATIONS.map(v => [v.id, v]));
