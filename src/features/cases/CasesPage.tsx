import React from 'react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Callout } from '@/components/ui/Callout';
import { CASE_LIBRARY } from '@/data/cases';

export default function CasesPage() {
  const paired = CASE_LIBRARY.filter(caseStudy => caseStudy.targetDocumentId).length;
  const dualMode = CASE_LIBRARY.filter(caseStudy => caseStudy.modes.length === 2).length;
  return (
    <div>
      <h1 style={{ marginBottom: 8 }}>Case Studies</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 20, maxWidth: '70ch' }}>
        {CASE_LIBRARY.length} fictional IT organizations to diagnose, redesign, and discuss. Each evidence pack states its
        assumptions; reference designs are defensible alternatives, not universal answers.
      </p>
      <Callout variant="info" title="Complete case library">
        {dualMode} cases include guided and unguided study modes. {paired} include complete current/reference A/B
        snapshots that can be inspected in Org Studio.
      </Callout>
      <div style={{ marginTop: 20, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: 12 }}>
        {CASE_LIBRARY.map(caseStudy => (
          <Link key={caseStudy.id} to={`/cases/${caseStudy.id}`} style={{ textDecoration: 'none' }}>
            <Card style={{ cursor: 'pointer', transition: 'border-color 0.12s, box-shadow 0.12s', height: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8, gap: 8 }}>
                <span style={{ fontSize: 15, fontWeight: 650, color: 'var(--text)' }}>{caseStudy.title}</span>
                <Badge variant="success">available</Badge>
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '0 0 10px', lineHeight: 1.5 }}>{caseStudy.summary}</p>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <Badge variant="info">{caseStudy.scale}</Badge>
                {caseStudy.modes.length === 2 && <Badge variant="primary">guided + unguided</Badge>}
                {caseStudy.targetDocumentId && <Badge variant="accent">A/B snapshots</Badge>}
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
