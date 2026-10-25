import type { OrganizationDocument, OrgUnit, ValueStream } from '@/domain/organization/schema';
import { caseDocument, rel, reportingLines, service, unit } from './builders';

/**
 * Flagship case (PLAN §9.1) — fictional e-commerce company "Shoply".
 * Initial state: component teams; target: one reference redesign (not the only valid one).
 */

const services: OrgUnit[] = [
  service('s-storefront', 'Storefront Web', 'browse', 'Product listing and search pages'),
  service('s-cart-api', 'Cart API', 'browse'),
  service('s-checkout-web', 'Checkout Web', 'checkout', 'Checkout pages, including the saved-address step'),
  service('s-checkout-api', 'Checkout API', 'checkout'),
  service('s-address-api', 'Address Book API', 'customer'),
  service('s-customer-db', 'Customer DB', 'customer'),
  service('s-order-db', 'Order DB', 'checkout'),
  service('s-payment-adapter', 'Payment Adapter', 'payments', 'Integrates the external payment provider'),
  service('s-tokenization', 'Card Tokenization', 'payment-security', 'Handles card data in the PCI DSS scope; requires specialist knowledge'),
  service('s-pipeline', 'CI/CD Pipeline', 'delivery-platform'),
  service('s-observability', 'Observability Stack', 'delivery-platform'),
];

const serviceDependencies = [
  rel('depends-on', 's-storefront', 's-cart-api'),
  rel('depends-on', 's-checkout-web', 's-checkout-api'),
  rel('depends-on', 's-checkout-web', 's-address-api'),
  rel('depends-on', 's-checkout-api', 's-order-db'),
  rel('depends-on', 's-checkout-api', 's-payment-adapter'),
  rel('depends-on', 's-address-api', 's-customer-db'),
  rel('depends-on', 's-payment-adapter', 's-tokenization'),
];

const valueStreams: ValueStream[] = [
  { id: 'vs-saved-address', name: 'Saved checkout address', stageIds: [], serviceIds: ['s-checkout-web', 's-address-api', 's-customer-db'] },
  { id: 'vs-pay-by-card', name: 'Pay by card', stageIds: [], serviceIds: ['s-checkout-web', 's-checkout-api', 's-payment-adapter', 's-tokenization', 's-order-db'] },
  { id: 'vs-browse-cart', name: 'Browse and add to cart', stageIds: [], serviceIds: ['s-storefront', 's-cart-api'] },
];

const context =
  'Shoply (fictional) sells home goods online. 120 people work in technology. Product leadership wants a shorter lead time for customer-facing checkout features with the existing headcount. Card data falls under PCI DSS, so payment security expertise must remain credible.';

const designIntent = {
  strategicGoal: 'Shorten lead time for customer-facing checkout changes without increasing headcount.',
  targetOutcomes: ['Fewer teams involved in a typical checkout change', 'Clear end-to-end ownership of each customer journey'],
  constraints: [
    'Existing headcount (≈120)',
    'Card data is handled only by the tokenization service, owned by payment-security specialists',
    'Release and operations controls required by the payment provider remain in place in some form',
  ],
};

// ─── Initial: component teams ────────────────────────────────────────────────

const initialUnits: OrgUnit[] = [
  unit('ec-org', 'organization', 'Shoply Technology', { headcount: 120 }),
  unit('ec-eng', 'department', 'Engineering', { parentId: 'ec-org', headcount: 48 }),
  unit('ec-delivery', 'department', 'Delivery & Operations', { parentId: 'ec-org', headcount: 33 }),
  unit('ec-product', 'department', 'Product & UX', { parentId: 'ec-org', headcount: 14 }),
  unit('t-web', 'team', 'Web Frontend', { parentId: 'ec-eng', headcount: 12, mission: 'Build all web pages' }),
  unit('t-api', 'team', 'Backend API', { parentId: 'ec-eng', headcount: 14, mission: 'Build and maintain all backend APIs' }),
  unit('t-db', 'team', 'Database', { parentId: 'ec-eng', headcount: 6, mission: 'Own all schemas and database changes' }),
  unit('t-qa', 'team', 'QA', { parentId: 'ec-eng', headcount: 10, mission: 'Test every release candidate' }),
  unit('t-ux', 'team', 'UX Design', { parentId: 'ec-product', headcount: 6, mission: 'Design all customer-facing flows' }),
  unit('t-release', 'team', 'Release Management', { parentId: 'ec-delivery', headcount: 5, mission: 'Run the fortnightly release train' }),
  unit('t-ops', 'team', 'Operations', { parentId: 'ec-delivery', headcount: 12, mission: 'Run production, pipelines and monitoring' }),
  unit('t-sec', 'team', 'Security', { parentId: 'ec-delivery', headcount: 6, mission: 'Security reviews and PCI DSS compliance' }),
  ...services,
];

export const ecommerceInitial: OrganizationDocument = caseDocument({
  id: 'case-ecommerce-initial-v1',
  name: 'E-commerce checkout — initial (component teams)',
  description: context,
  scenario: { id: 'ecommerce-checkout', version: '1', context },
  designIntent,
  valueStreams,
  units: initialUnits,
  relations: [
    ...reportingLines(initialUnits),
    rel('owns', 't-web', 's-storefront'),
    rel('owns', 't-web', 's-checkout-web'),
    rel('owns', 't-api', 's-cart-api'),
    rel('owns', 't-api', 's-checkout-api'),
    rel('owns', 't-api', 's-address-api'),
    rel('owns', 't-api', 's-payment-adapter'),
    rel('owns', 't-db', 's-customer-db'),
    rel('owns', 't-db', 's-order-db'),
    rel('owns', 't-sec', 's-tokenization'),
    rel('owns', 't-ops', 's-pipeline'),
    rel('owns', 't-ops', 's-observability'),
    ...serviceDependencies,
    // Blocking hand-offs in delivery
    rel('depends-on', 't-web', 't-ux', { label: 'designs' }),
    rel('depends-on', 't-web', 't-qa', { label: 'testing' }),
    rel('depends-on', 't-api', 't-qa', { label: 'testing' }),
    rel('depends-on', 't-db', 't-qa', { label: 'testing' }),
    rel('depends-on', 't-api', 't-sec', { label: 'security review' }),
    rel('depends-on', 't-qa', 't-release', { label: 'release train' }),
    rel('depends-on', 't-release', 't-ops', { label: 'deployment' }),
    // Team interactions (permanent collaboration, no end date)
    rel('collaborates-with', 't-web', 't-api', { context: 'Shared stand-up for all feature work' }),
    rel('collaborates-with', 't-api', 't-db', { context: 'Every schema change is negotiated jointly' }),
    rel('provides-service', 't-ops', 't-web', { context: 'Pipeline and monitoring via tickets' }),
    rel('provides-service', 't-ops', 't-api', { context: 'Pipeline and monitoring via tickets' }),
  ],
});

// ─── Reference redesign: stream-aligned with platform and specialist teams ───

const targetUnits: OrgUnit[] = [
  unit('ec-org', 'organization', 'Shoply Technology', { headcount: 120 }),
  unit('ec-eng', 'department', 'Product Engineering', { parentId: 'ec-org' }),
  unit('ec-platform', 'department', 'Platform & Security', { parentId: 'ec-org' }),
  unit('t-checkout', 'team', 'Checkout & Payments', {
    parentId: 'ec-eng', headcount: 14, mission: 'Own the checkout journey end to end, including testing and release',
    teamTopologies: { type: 'stream-aligned', justification: 'Aligned to the checkout value stream; includes designers and testers.' },
  }),
  unit('t-customer', 'team', 'Customer Account', {
    parentId: 'ec-eng', headcount: 9, mission: 'Own customer profiles and the address book',
    teamTopologies: { type: 'stream-aligned', justification: 'Aligned to the customer-account journey; offers the address API to other teams.' },
  }),
  unit('t-browse', 'team', 'Browse & Cart', {
    parentId: 'ec-eng', headcount: 12, mission: 'Own discovery and cart',
    teamTopologies: { type: 'stream-aligned' },
  }),
  unit('t-platform', 'team', 'Delivery Platform', {
    parentId: 'ec-platform', headcount: 14, mission: 'Self-service pipeline, environments and observability',
    teamTopologies: { type: 'platform', justification: 'Former Operations and Release staff; releases are self-service with automated controls.' },
  }),
  unit('t-paysec', 'team', 'Payment Security', {
    parentId: 'ec-platform', headcount: 6, mission: 'Own card tokenization and PCI DSS scope',
    teamTopologies: { type: 'complicated-subsystem', justification: 'Specialist knowledge that stream teams cannot reasonably absorb.' },
  }),
  unit('t-enable', 'team', 'Quality & Security Enablement', {
    parentId: 'ec-platform', headcount: 6, mission: 'Help stream teams build test automation and secure-coding practice',
    teamTopologies: { type: 'enabling', justification: 'Former QA and Security reviewers; time-bound engagements.' },
  }),
  ...services,
];

export const ecommerceTarget: OrganizationDocument = caseDocument({
  id: 'case-ecommerce-target-v1',
  name: 'E-commerce checkout — reference redesign',
  description: `${context} This is one defensible redesign, not the only valid answer.`,
  scenario: { id: 'ecommerce-checkout', version: '1', context },
  designIntent,
  valueStreams,
  units: targetUnits,
  relations: [
    ...reportingLines(targetUnits),
    rel('owns', 't-browse', 's-storefront'),
    rel('owns', 't-browse', 's-cart-api'),
    rel('owns', 't-checkout', 's-checkout-web'),
    rel('owns', 't-checkout', 's-checkout-api'),
    rel('owns', 't-checkout', 's-payment-adapter'),
    rel('owns', 't-checkout', 's-order-db'),
    rel('owns', 't-customer', 's-address-api'),
    rel('owns', 't-customer', 's-customer-db'),
    rel('owns', 't-paysec', 's-tokenization'),
    rel('owns', 't-platform', 's-pipeline'),
    rel('owns', 't-platform', 's-observability'),
    ...serviceDependencies,
    rel('provides-service', 't-platform', 't-checkout', { context: 'Self-service pipeline with automated PCI release controls' }),
    rel('provides-service', 't-platform', 't-customer', { context: 'Self-service pipeline' }),
    rel('provides-service', 't-platform', 't-browse', { context: 'Self-service pipeline' }),
    rel('provides-service', 't-paysec', 't-checkout', { context: 'Tokenization API v2 with documented SLA' }),
    rel('provides-service', 't-customer', 't-checkout', { context: 'Address API, versioned' }),
    rel('collaborates-with', 't-checkout', 't-paysec', { context: '3-D Secure migration', activeUntil: '2027-03-31' }),
    rel('facilitates', 't-enable', 't-checkout', { context: 'Test automation coaching', activeUntil: '2027-06-30' }),
    rel('facilitates', 't-enable', 't-browse', { context: 'Secure-coding practice', activeUntil: '2027-06-30' }),
  ],
});
