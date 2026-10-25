import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Callout } from '@/components/ui/Callout';
import { ScheinIceberg } from './ScheinIceberg';
import { CvfQuadrant } from './CvfQuadrant';
import { WestrumComparison } from './WestrumComparison';
import { SpanOfControl } from './SpanOfControl';
import { OrgStructureGallery } from './OrgStructureGallery';

const COMPONENTS: Record<string, React.ComponentType> = {
  'schein-iceberg': ScheinIceberg,
  'cvf-quadrant': CvfQuadrant,
  'westrum-comparison': WestrumComparison,
  'span-of-control': SpanOfControl,
  'org-structure-gallery': OrgStructureGallery,
};

export default function VizPage() {
  const { vizId } = useParams<{ vizId: string }>();
  const Component = vizId ? COMPONENTS[vizId] : undefined;

  if (!Component) {
    return (
      <div style={{ maxWidth: 820 }}>
        <Link to="/encyclopedia" style={{ fontSize: 13, color: 'var(--text-muted)', textDecoration: 'none' }}>← Encyclopedia</Link>
        <div style={{ marginTop: 16 }}>
          <Callout variant="warning" title="Visualization not found">
            No interactive visualization with id <code>{vizId}</code>.
          </Callout>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 900, padding: '0 0 48px' }}>
      <Component />
    </div>
  );
}
