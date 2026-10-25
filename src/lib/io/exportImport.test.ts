import { describe, expect, it } from 'vitest';
import type { OrganizationDocument } from '@/domain/organization/schema';
import { importDocumentFromFile } from './exportImport';

const document: OrganizationDocument = {
  schemaVersion: 1,
  id: 'import-test',
  name: '<img src=x onerror=alert(1)>',
  createdAt: '2026-10-25T00:00:00.000Z',
  updatedAt: '2026-10-25T00:00:00.000Z',
  units: [], relations: [], products: [], productAreas: [], valueStreams: [],
  stageDefinitions: [], capabilities: [], designIntent: {}, annotations: [],
  viewStates: {}, snapshots: [],
};

describe('importDocumentFromFile', () => {
  it('accepts schema-valid JSON while keeping markup-looking names as inert data', async () => {
    const file = new File([JSON.stringify(document)], 'organization.json', { type: 'application/json' });
    const result = await importDocumentFromFile(file);
    expect(result.errors).toEqual([]);
    expect(result.doc?.name).toBe(document.name);
  });

  it('rejects non-JSON file names and media types', async () => {
    const file = new File([JSON.stringify(document)], 'organization.html', { type: 'text/html' });
    await expect(importDocumentFromFile(file)).resolves.toEqual({
      errors: ['Only JSON document files are accepted'], warnings: [],
    });
  });

  it('rejects invalid JSON and null bytes', async () => {
    const malformed = new File(['{broken'], 'broken.json', { type: 'application/json' });
    expect((await importDocumentFromFile(malformed)).errors).toContain('File is not valid JSON');
    const nul = new File(['{}\0'], 'nul.json', { type: 'application/json' });
    expect((await importDocumentFromFile(nul)).errors).toContain('File contains invalid null bytes');
  });

  it('enforces the 10 MB import ceiling before parsing', async () => {
    const oversized = new File([new Uint8Array(10 * 1024 * 1024 + 1)], 'large.json', { type: 'application/json' });
    expect((await importDocumentFromFile(oversized)).errors[0]).toMatch(/File too large/);
  });
});
