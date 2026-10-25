import React from 'react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Callout } from '@/components/ui/Callout';

const CASES_PREVIEW = [
  { id: 'campus-it', title: 'Campus IT Service Desk', scale: '20–35 staff', status: 'planned' },
  { id: 'ecommerce-platform', title: 'E-commerce Platform', scale: '80–120 staff', status: 'available' },
  { id: 'nimbus-frameworks', title: 'Nimbus Multi-Framework SaaS', scale: '46 modeled units', status: 'available' },
  { id: 'saas-startup-scaling', title: 'SaaS Startup Scaling', scale: '12 → 90 staff', status: 'planned' },
  { id: 'ai-augmented-division', title: 'AI-Augmented Product Division', scale: '60–100 staff', status: 'planned' },
  { id: 'platform-team-overload', title: 'Platform Team Overload', scale: '45–100 staff', status: 'planned' },
];

export default function CasesPage() {
  return (
    <div>
      <h1 style={{ marginBottom: 8 }}>Case Studies</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 24, maxWidth: '66ch' }}>
        Fictional IT organizations to diagnose, redesign, and analyse. Each case has a guided and an unguided mode,
        initial/target organization snapshots, and A/B simulation support.
      </p>

      <Callout variant="info" title="Case library in progress">
        The E-commerce redesign and Nimbus multi-framework cases are available. The other cases are planned for Phase 8.
      </Callout>

      <div style={{ marginTop: 20, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
        {CASES_PREVIEW.map(c => (
          <Link key={c.id} to={`/cases/${c.id}`} style={{ textDecoration: 'none' }}>
            <Card style={{ cursor: 'pointer', transition: 'border-color 0.12s, box-shadow 0.12s' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                <span style={{ fontSize: 15, fontWeight: 650, color: 'var(--text)' }}>{c.title}</span>
                <Badge variant={c.status === 'available' ? 'success' : 'info'}>{c.status}</Badge>
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0 }}>{c.scale}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
