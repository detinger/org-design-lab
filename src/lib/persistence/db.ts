import { openDB, type IDBPDatabase } from 'idb';
import type { ChallengeAttempt } from '@/domain/challenges/schema';

const DB_NAME = 'org-design-lab';
const DB_VERSION = 3;

interface OrgLabDB {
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
        if (oldVersion < 2) {
          const attemptStore = db.createObjectStore('challengeAttempts', { keyPath: 'id' });
          attemptStore.createIndex('by_challenge', 'challengeId');
          attemptStore.createIndex('by_submitted', 'submittedAt');
        }
        // v3: the organisation editor was removed; drop its stores from older databases.
        const legacy = db as unknown as IDBPDatabase;
        for (const store of ['documents', 'snapshots']) {
          if (legacy.objectStoreNames.contains(store)) legacy.deleteObjectStore(store);
        }
      },
    });
  }
  return dbPromise;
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

export async function deleteAllChallengeAttempts(): Promise<void> {
  const db = await getDb();
  await db.clear('challengeAttempts');
}
