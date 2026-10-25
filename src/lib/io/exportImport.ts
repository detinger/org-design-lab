import type { OrganizationDocument } from '@/domain/organization/schema';
import { parseOrganizationDocument, validateDocumentRefs } from '@/domain/organization/validation';
import { generateId } from '@/lib/id';

export function exportDocumentAsJson(doc: OrganizationDocument): void {
  const json = JSON.stringify(doc, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${doc.name.replace(/[^a-z0-9]/gi, '-').toLowerCase()}-${doc.id.slice(0, 6)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export interface ImportResult {
  doc?: OrganizationDocument;
  errors: string[];
  warnings: string[];
}

const MAX_IMPORT_BYTES = 10 * 1024 * 1024; // 10 MB

export async function importDocumentFromFile(file: File): Promise<ImportResult> {
  if (file.size > MAX_IMPORT_BYTES) {
    return { errors: [`File too large (${(file.size / 1024 / 1024).toFixed(1)} MB > 10 MB limit)`], warnings: [] };
  }

  let raw: unknown;
  try {
    const text = await file.text();
    raw = JSON.parse(text);
  } catch {
    return { errors: ['File is not valid JSON'], warnings: [] };
  }

  let doc: OrganizationDocument;
  try {
    doc = parseOrganizationDocument(raw);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return { errors: [`Schema validation failed: ${msg.slice(0, 300)}`], warnings: [] };
  }

  const refErrors = validateDocumentRefs(doc);
  if (refErrors.length > 0) {
    return { errors: refErrors, warnings: [] };
  }

  // Re-stamp as a new doc so it doesn't overwrite the original
  const now = new Date().toISOString();
  const imported: OrganizationDocument = {
    ...doc,
    id: generateId(),
    createdAt: now,
    updatedAt: now,
    snapshots: [],
  };

  return { doc: imported, errors: [], warnings: [] };
}
