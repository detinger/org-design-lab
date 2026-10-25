import React from 'react';
import { Callout } from './Callout';

interface ComingSoonProps {
  title: string;
  description: string;
  phase: string;
  children?: React.ReactNode;
}

export function ComingSoon({ title, description, phase, children }: ComingSoonProps) {
  return (
    <div>
      <h1 style={{ marginBottom: 8 }}>{title}</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 24, maxWidth: '66ch' }}>{description}</p>
      <Callout variant="info" title={`Coming in ${phase}`}>
        This section is planned and architected. The canonical data model, schema, and routing are in place.
        See <code>docs/IMPLEMENTATION_STATUS.md</code> for the full roadmap and phase exit gates.
      </Callout>
      {children}
    </div>
  );
}
