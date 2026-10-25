import { describe, expect, it } from 'vitest';
import { CASE_LIBRARY, CASE_DOCUMENTS } from '@/data/cases';
import { ARTICLE_BY_ID } from '@/data/encyclopedia';
import { OrganizationDocumentSchema, validateDocumentRefs } from '@/domain/organization/validation';

describe('Phase 8 case library', () => {
  it('meets the catalogue, mode, and paired-snapshot gates', () => {
    expect(CASE_LIBRARY.length).toBeGreaterThanOrEqual(10);
    expect(CASE_LIBRARY.filter(caseStudy => caseStudy.modes.includes('guided') && caseStudy.modes.includes('unguided')).length).toBeGreaterThanOrEqual(4);
    expect(CASE_LIBRARY.filter(caseStudy => caseStudy.targetDocumentId).length).toBeGreaterThanOrEqual(2);
  });

  it('references valid documents and concepts', () => {
    for (const caseStudy of CASE_LIBRARY) {
      const documentIds = [caseStudy.initialDocumentId, caseStudy.targetDocumentId].filter((id): id is string => Boolean(id));
      for (const id of documentIds) {
        const document = CASE_DOCUMENTS[id];
        expect(document, `${caseStudy.id} document ${id}`).toBeDefined();
        expect(OrganizationDocumentSchema.safeParse(document).success).toBe(true);
        expect(validateDocumentRefs(document!)).toEqual([]);
      }
      for (const id of caseStudy.conceptIds) expect(ARTICLE_BY_ID.has(id), `${caseStudy.id} concept ${id}`).toBe(true);
    }
  });
});
