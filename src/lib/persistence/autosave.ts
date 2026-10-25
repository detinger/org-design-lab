import { useEffect, useRef } from 'react';
import { useOrgStore } from '@/hooks/useOrgStore';
import { saveDocument, setLastDocumentId } from './db';

const DEBOUNCE_MS = 600;

export function useAutosave() {
  const doc = useOrgStore(s => s.doc);
  const dirty = useOrgStore(s => s.dirty);
  const setSaveStatus = useOrgStore(s => s.setSaveStatus);
  const markClean = useOrgStore(s => s.markClean);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!doc || !dirty) return;

    setSaveStatus('saving');
    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(async () => {
      try {
        await saveDocument(doc);
        await setLastDocumentId(doc.id);
        markClean();
      } catch {
        setSaveStatus('error');
      }
    }, DEBOUNCE_MS);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [doc, dirty, setSaveStatus, markClean]);
}
