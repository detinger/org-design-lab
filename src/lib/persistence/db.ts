import { openDB, type IDBPDatabase } from 'idb';
import type { OrganizationDocument } from '@/domain/organization/schema';

const DB_NAME = 'org-design-lab';
const DB_VERSION = 1;

interface OrgLabDB {
  documents: {
    key: string;
    value: Omit<OrganizationDocument, 'snapshots'> & { snapshots: Array<{ id: string; name: string; createdAt: string }> };
    indexes: { by_updated: string };
  };
  snapshots: {
    key: string; // `${docId}:${snapshotId}`
    value: { docId: string; snapshotId: string; name: string; createdAt: string; document: OrganizationDocument };
  };
}

let dbPromise: Promise<IDBPDatabase<OrgLabDB>> | null = null;

function getDb(): Promise<IDBPDatabase<OrgLabDB>> {
  if (!dbPromise) {
    dbPromise = openDB<OrgLabDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const docStore = db.createObjectStore('documents', { keyPath: 'id' });
        docStore.createIndex('by_updated', 'updatedAt');
        db.createObjectStore('snapshots', { keyPath: ['docId', 'snapshotId'] as unknown as string });
      },
    });
  }
  return dbPromise;
}

export async function saveDocument(doc: OrganizationDocument): Promise<void> {
  const db = await getDb();
  await db.put('documents', doc);
}

export async function loadDocument(id: string): Promise<OrganizationDocument | undefined> {
  const db = await getDb();
  return db.get('documents', id);
}

export async function listDocuments(): Promise<OrganizationDocument[]> {
  const db = await getDb();
  const all = await db.getAllFromIndex('documents', 'by_updated');
  return all.reverse();
}

export async function deleteDocument(id: string): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(['documents', 'snapshots'], 'readwrite');
  await tx.objectStore('documents').delete(id);
  const snapKeys = await tx.objectStore('snapshots').getAllKeys();
  for (const key of snapKeys) {
    if (Array.isArray(key) && key[0] === id) {
      await tx.objectStore('snapshots').delete(key);
    }
  }
  await tx.done;
}

export async function saveSnapshot(docId: string, snapshotId: string, name: string, createdAt: string, document: OrganizationDocument): Promise<void> {
  const db = await getDb();
  await db.put('snapshots', { docId, snapshotId, name, createdAt, document });
}

export async function loadSnapshot(docId: string, snapshotId: string): Promise<OrganizationDocument | undefined> {
  const db = await getDb();
  const entry = await db.get('snapshots', [docId, snapshotId] as unknown as string);
  return entry?.document;
}

export async function getLastDocumentId(): Promise<string | null> {
  return localStorage.getItem('org-design-lab:last-doc');
}

export async function setLastDocumentId(id: string): Promise<void> {
  localStorage.setItem('org-design-lab:last-doc', id);
}
