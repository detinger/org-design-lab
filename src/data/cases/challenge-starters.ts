import type { OrganizationDocument, OrgUnit } from '@/domain/organization/schema';
import { caseDocument, rel, reportingLines, service, unit } from './builders';

// ─── C08: resolve unowned end-to-end customer journey ─────────────────────────

const c08Units: OrgUnit[] = [
  unit('c08-org', 'organization', 'Mediflow IT (fictional)', { headcount: 55 }),
  unit('c08-web', 'team', 'Web Team', {
    parentId: 'c08-org', headcount: 8,
    mission: 'Builds and maintains the patient-facing web portal.',
  }),
  unit('c08-backend', 'team', 'Backend Team', {
    parentId: 'c08-org', headcount: 10,
    mission: 'Builds all backend APIs and handles data persistence.',
  }),
  unit('c08-platform', 'team', 'Platform Team', {
    parentId: 'c08-org', headcount: 6,
    mission: 'Provides infrastructure, CI/CD pipelines, and observability.',
  }),
  service('c08-s-portal', 'Patient Portal', 'patient-facing'),
  service('c08-s-appt', 'Appointment Service', 'appointments'),
  service('c08-s-notify', 'Notification Service', 'notifications'),
  service('c08-s-billing', 'Billing Service', 'billing'),
  service('c08-s-pipeline', 'CI/CD Pipeline', 'delivery-platform'),
];

export const c08Starter: OrganizationDocument = caseDocument({
  id: 'challenge-c08-starter-v1',
  name: 'C08 — Unowned customer journey',
  description:
    'Mediflow provides a patient portal for booking, notifications, and billing. A "Book appointment" user journey flows through four services (PatientPortal → AppointmentService → NotificationService → BillingService). Currently only the Patient Portal and CI/CD pipeline are owned. The remaining services are shared and informally maintained by whoever has time.',
  units: c08Units,
  relations: [
    ...reportingLines(c08Units),
    rel('owns', 'c08-web', 'c08-s-portal'),
    rel('owns', 'c08-platform', 'c08-s-pipeline'),
    rel('depends-on', 'c08-s-portal', 'c08-s-appt'),
    rel('depends-on', 'c08-s-appt', 'c08-s-notify'),
    rel('depends-on', 'c08-s-appt', 'c08-s-billing'),
  ],
  valueStreams: [
    {
      id: 'vs-book-appointment',
      name: 'Book appointment',
      stageIds: [],
      serviceIds: ['c08-s-portal', 'c08-s-appt', 'c08-s-notify', 'c08-s-billing'],
    },
  ],
});

export const c08Reference: OrganizationDocument = {
  ...c08Starter,
  id: 'challenge-c08-reference-v1',
  name: 'C08 — reference answer',
  units: c08Starter.units.map(u => {
    if (u.id === 'c08-backend') {
      return { ...u, mission: 'Owns and maintains appointment, notification, and billing services end to end.' };
    }
    return u;
  }),
  relations: [
    ...c08Starter.relations,
    rel('owns', 'c08-backend', 'c08-s-appt'),
    rel('owns', 'c08-backend', 'c08-s-notify'),
    rel('owns', 'c08-backend', 'c08-s-billing'),
    rel('provides-service', 'c08-backend', 'c08-web', {
      context: 'Appointment, Notification, and Billing REST APIs consumed by the Web Team as X-as-a-Service.',
    }),
  ],
};

// ─── C21: platform autonomy balance ────────────────────────────────────────────

const c21Units: OrgUnit[] = [
  unit('c21-org', 'organization', 'Cloudware (fictional)', { headcount: 70 }),
  unit('c21-platform', 'team', 'Central Platform', {
    parentId: 'c21-org', headcount: 9,
    mission: 'Owns all deployment tooling and all production deployments. Every deploy requires a platform engineer approval.',
    teamTopologies: { type: 'platform' },
  }),
  unit('c21-search', 'team', 'Search', {
    parentId: 'c21-org', headcount: 8,
    mission: 'Owns and delivers the search experience end to end.',
    teamTopologies: { type: 'stream-aligned' },
  }),
  unit('c21-accounts', 'team', 'Accounts', {
    parentId: 'c21-org', headcount: 9,
    mission: 'Owns user registration, login, and billing.',
    teamTopologies: { type: 'stream-aligned' },
  }),
  unit('c21-payments', 'team', 'Payments', {
    parentId: 'c21-org', headcount: 7,
    mission: 'Owns the payment flow including PCI-scoped card handling.',
    teamTopologies: { type: 'stream-aligned' },
  }),
  service('c21-s-deploy', 'Deploy Pipeline', 'delivery-platform'),
  service('c21-s-security-scan', 'Security Scan Gate', 'security'),
  service('c21-s-search-api', 'Search API', 'search'),
  service('c21-s-accounts-api', 'Accounts API', 'accounts'),
  service('c21-s-payments-api', 'Payments API', 'payments'),
];

export const c21Starter: OrganizationDocument = caseDocument({
  id: 'challenge-c21-starter-v1',
  name: 'C21 — Platform autonomy vs security control',
  description:
    'Cloudware\'s Central Platform team manually approves every deployment across all three product teams (a "gate"). Product teams wait an average of 2 days per release. A Security Scan Gate must still run for PCI-scoped payments changes. Product teams want more autonomy. The platform team is near capacity.',
  units: c21Units,
  relations: [
    ...reportingLines(c21Units),
    rel('owns', 'c21-platform', 'c21-s-deploy'),
    rel('owns', 'c21-platform', 'c21-s-security-scan'),
    rel('owns', 'c21-search', 'c21-s-search-api'),
    rel('owns', 'c21-accounts', 'c21-s-accounts-api'),
    rel('owns', 'c21-payments', 'c21-s-payments-api'),
    rel('depends-on', 'c21-s-search-api', 'c21-s-deploy'),
    rel('depends-on', 'c21-s-accounts-api', 'c21-s-deploy'),
    rel('depends-on', 'c21-s-payments-api', 'c21-s-deploy'),
    rel('depends-on', 'c21-s-payments-api', 'c21-s-security-scan'),
    rel('collaborates-with', 'c21-platform', 'c21-search'),
    rel('collaborates-with', 'c21-platform', 'c21-accounts'),
    rel('collaborates-with', 'c21-platform', 'c21-payments'),
  ],
});

export const c21Reference: OrganizationDocument = {
  ...c21Starter,
  id: 'challenge-c21-reference-v1',
  name: 'C21 — reference answer',
  relations: [
    ...c21Starter.relations.filter(r => r.kind !== 'collaborates-with'),
    rel('provides-service', 'c21-platform', 'c21-search', {
      context: 'Self-service deploy pipeline; automated tests required; no manual approval',
    }),
    rel('provides-service', 'c21-platform', 'c21-accounts', {
      context: 'Self-service deploy pipeline; automated tests required; no manual approval',
    }),
    rel('provides-service', 'c21-platform', 'c21-payments', {
      context: 'Self-service deploy for non-PCI changes; security-scan gate remains for PCI scope',
    }),
    rel('collaborates-with', 'c21-platform', 'c21-payments', {
      context: 'Define automated security-scan acceptance criteria',
      activeUntil: '2027-03-31',
    }),
  ],
};
