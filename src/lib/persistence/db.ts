import { openDB, type IDBPDatabase } from 'idb';
import type { OrganizationDocument } from '@/domain/organization/schema';
import type { ChallengeAttempt } from '@/domain/challenges/schema';

const DB_NAME = 'org-design-lab';
const DB_VERSION = 2;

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
  challengeAttempts: {
    key: string;
    value: ChallengeAttempt;
    indexes: { by_challenge: string; by_submitted: string };
  };
}

let dbPromise: Promise<IDBPDatabase<OrgLabDB>> | null = null;

function getDb(): Promise<IDBPDatabase<OrgLabDB>> {
  if (!dbPromise) {
    dbPromise = openDB<OrgLabDB>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion) {
        if (oldVersion < 1) {
          const docStore = db.createObjectStore('documents', { keyPath: 'id' });
          docStore.createIndex('by_updated', 'updatedAt');
          db.createObjectStore('snapshots', { keyPath: ['docId', 'snapshotId'] as unknown as string });
        }
        if (oldVersion < 2) {
          const attemptStore = db.createObjectStore('challengeAttempts', { keyPath: 'id' });
          attemptStore.createIndex('by_challenge', 'challengeId');
          attemptStore.createIndex('by_submitted', 'submittedAt');
        }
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

export async function saveChallengeAttempt(attempt: ChallengeAttempt): Promise<void> {
  const db = await getDb();
  await db.put('challengeAttempts', attempt);
}

export async function listChallengeAttempts(challengeId?: string): Promise<ChallengeAttempt[]> {
  const db = await getDb();
  const attempts = challengeId
    ? await db.getAllFromIndex('challengeAttempts', 'by_challenge', challengeId)
    : await db.getAllFromIndex('challengeAttempts', 'by_submitted');
  return attempts.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
}

export async function deleteChallengeAttempts(challengeId: string): Promise<void> {
  const db = await getDb();
  const tx = db.transaction('challengeAttempts', 'readwrite');
  const store = tx.objectStore('challengeAttempts');
  const keys = await store.index('by_challenge').getAllKeys(challengeId);
  await Promise.all(keys.map(key => store.delete(key)));
  await tx.done;
}

export async function getLastDocumentId(): Promise<string | null> {
  return localStorage.getItem('org-design-lab:last-doc');
}

export async function setLastDocumentId(id: string): Promise<void> {
  localStorage.setItem('org-design-lab:last-doc', id);
}
