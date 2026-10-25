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
    id: 'timeline',
    title: 'Historical timeline',
    description: 'See where this idea sits among overlapping schools of management thought.',
    to: '/explore?tab=timeline',
  },
];

export const VISUALIZATION_BY_ID = new Map(VISUALIZATIONS.map(v => [v.id, v]));
