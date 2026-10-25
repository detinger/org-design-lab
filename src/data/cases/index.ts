import type { OrganizationDocument } from '@/domain/organization/schema';
import { phase5Saas } from './phase5-saas';
import { ecommerceInitial, ecommerceTarget } from './ecommerce-checkout';
import { functionalItSample } from './functional-it-sample';
import { c12Reference, c12Starter, c13Reference, c13Starter } from './team-topologies-starters';
import { c08Reference, c08Starter, c21Reference, c21Starter } from './challenge-starters';
import { c14Reference, c14Starter, c15Reference, c15Starter, c16Reference, c16Starter, c17Reference, c17Starter } from './phase5-challenges';
import { CASE_LIBRARY_DOCUMENTS } from './library';

export { CASE_LIBRARY, CASE_BY_ID } from './library';

/** Built-in documents that can be opened in Studio via `/studio?sample=<id>`. */
export const CASE_DOCUMENTS: Record<string, OrganizationDocument> = {
  ...CASE_LIBRARY_DOCUMENTS,
  [phase5Saas.id]: phase5Saas,
  'functional-it': functionalItSample,
  'ecommerce-initial': ecommerceInitial,
  'ecommerce-target': ecommerceTarget,
  'c08-starter': c08Starter,
  'c08-reference': c08Reference,
  'c12-starter': c12Starter,
  'c12-reference': c12Reference,
  'c13-starter': c13Starter,
  'c13-reference': c13Reference,
  'c14-starter': c14Starter,
  'c14-reference': c14Reference,
  'c15-starter': c15Starter,
  'c15-reference': c15Reference,
  'c16-starter': c16Starter,
  'c16-reference': c16Reference,
  'c17-starter': c17Starter,
  'c17-reference': c17Reference,
  'c21-starter': c21Starter,
  'c21-reference': c21Reference,
};
