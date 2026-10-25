import type { OrganizationDocument } from '@/domain/organization/schema';
import { ecommerceInitial, ecommerceTarget } from './ecommerce-checkout';
import { functionalItSample } from './functional-it-sample';
import { c12Reference, c12Starter, c13Reference, c13Starter } from './team-topologies-starters';
import { c08Reference, c08Starter, c21Reference, c21Starter } from './challenge-starters';

/** Built-in documents that can be opened in Studio via `/studio?sample=<id>`. */
export const CASE_DOCUMENTS: Record<string, OrganizationDocument> = {
  'functional-it': functionalItSample,
  'ecommerce-initial': ecommerceInitial,
  'ecommerce-target': ecommerceTarget,
  'c08-starter': c08Starter,
  'c08-reference': c08Reference,
  'c12-starter': c12Starter,
  'c12-reference': c12Reference,
  'c13-starter': c13Starter,
  'c13-reference': c13Reference,
  'c21-starter': c21Starter,
  'c21-reference': c21Reference,
};
