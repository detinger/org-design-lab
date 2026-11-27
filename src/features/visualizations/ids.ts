/**
 * Ids of every figure that has a view component. Plain data (no React) so content checks running in Node
 * can verify that registry entries and lesson `interactive` blocks point at a real view.
 */
export const FIGURE_IDS = [
  'schein-iceberg',
  'cvf-quadrant',
  'westrum-comparison',
  'span-of-control',
  'org-structure-gallery',
  'bottleneck-explorer',
  'handoff-path',
  'tt-interactions',
] as const;

export type FigureId = (typeof FIGURE_IDS)[number];
