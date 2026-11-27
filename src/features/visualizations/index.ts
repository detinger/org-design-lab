import type React from 'react';
import { ScheinIceberg } from './ScheinIceberg';
import { CvfQuadrant } from './CvfQuadrant';
import { WestrumComparison } from './WestrumComparison';
import { SpanOfControl } from './SpanOfControl';
import { OrgStructureGallery } from './OrgStructureGallery';
import { BottleneckExplorer } from './BottleneckExplorer';
import { HandoffPath } from './diagrams/HandoffPath';
import { TtInteractions } from './diagrams/TtInteractions';
import type { FigureId } from './ids';

export { FIGURE_IDS, type FigureId } from './ids';

/** Figure views by id; rendered inside a FigureCard on /viz/:vizId and in lesson `interactive` blocks. */
export const VIZ_COMPONENTS: Record<string, React.ComponentType> = {
  'schein-iceberg': ScheinIceberg,
  'cvf-quadrant': CvfQuadrant,
  'westrum-comparison': WestrumComparison,
  'span-of-control': SpanOfControl,
  'org-structure-gallery': OrgStructureGallery,
  'bottleneck-explorer': BottleneckExplorer,
  'handoff-path': HandoffPath,
  'tt-interactions': TtInteractions,
} satisfies Record<FigureId, React.ComponentType>;
