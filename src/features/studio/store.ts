import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { cloneScenario, type Scenario, type StudioDoc } from '@/domain/studio/model';

/**
 * Studio designs, saved in this browser. Undo/redo history is kept per design in memory only
 * (it resets on reload, like most editors), and every edit goes through `edit` so it is undoable.
 */

const HISTORY = 60;

interface History { past: StudioDoc[]; future: StudioDoc[] }

interface StudioState {
  docs: Record<string, StudioDoc>;
  history: Record<string, History>;

  put: (doc: StudioDoc) => void;
  remove: (id: string) => void;
  rename: (id: string, name: string) => void;
  /** Applies a pure edit to one scenario. Edits that return the same scenario are ignored (no empty undo steps). */
  edit: (docId: string, scenarioId: string, fn: (s: Scenario) => Scenario) => void;
  addScenario: (docId: string, fromScenarioId: string, name: string) => string | null;
  renameScenario: (docId: string, scenarioId: string, name: string) => void;
  removeScenario: (docId: string, scenarioId: string) => void;
  undo: (docId: string) => void;
  redo: (docId: string) => void;
}

export const useStudio = create<StudioState>()(
  persist(
    (set, get) => {
      /** Replace a doc, recording the previous version for undo. */
      const commit = (next: StudioDoc) => {
        const prev = get().docs[next.id];
        if (!prev) return;
        const h = get().history[next.id] ?? { past: [], future: [] };
        set(state => ({
          docs: { ...state.docs, [next.id]: { ...next, updatedAt: new Date().toISOString() } },
          history: { ...state.history, [next.id]: { past: [...h.past.slice(-HISTORY), prev], future: [] } },
        }));
      };

      return {
        docs: {},
        history: {},

        put(doc) {
          set(state => ({ docs: { ...state.docs, [doc.id]: doc } }));
        },

        remove(id) {
          set(state => {
            const docs = { ...state.docs };
            const history = { ...state.history };
            delete docs[id];
            delete history[id];
            return { docs, history };
          });
        },

        rename(id, name) {
          const doc = get().docs[id];
          if (doc && name.trim() && name !== doc.name) commit({ ...doc, name: name.trim() });
        },

        edit(docId, scenarioId, fn) {
          const doc = get().docs[docId];
          const current = doc?.scenarios.find(s => s.id === scenarioId);
          if (!doc || !current) return;
          const next = fn(current);
          if (next === current) return;
          commit({ ...doc, scenarios: doc.scenarios.map(s => (s.id === scenarioId ? next : s)) });
        },

        addScenario(docId, fromScenarioId, name) {
          const doc = get().docs[docId];
          const from = doc?.scenarios.find(s => s.id === fromScenarioId);
          if (!doc || !from) return null;
          const copy = cloneScenario(from, name);
          commit({ ...doc, scenarios: [...doc.scenarios, copy] });
          return copy.id;
        },

        renameScenario(docId, scenarioId, name) {
          const doc = get().docs[docId];
          if (!doc || !name.trim()) return;
          commit({ ...doc, scenarios: doc.scenarios.map(s => (s.id === scenarioId ? { ...s, name: name.trim() } : s)) });
        },

        removeScenario(docId, scenarioId) {
          const doc = get().docs[docId];
          // The current organisation (first scenario) stays; a design always has it.
          if (!doc || doc.scenarios[0]?.id === scenarioId) return;
          commit({ ...doc, scenarios: doc.scenarios.filter(s => s.id !== scenarioId) });
        },

        undo(docId) {
          const h = get().history[docId];
          const doc = get().docs[docId];
          if (!h?.past.length || !doc) return;
          const prev = h.past[h.past.length - 1]!;
          set(state => ({
            docs: { ...state.docs, [docId]: prev },
            history: { ...state.history, [docId]: { past: h.past.slice(0, -1), future: [doc, ...h.future] } },
          }));
        },

        redo(docId) {
          const h = get().history[docId];
          const doc = get().docs[docId];
          if (!h?.future.length || !doc) return;
          const next = h.future[0]!;
          set(state => ({
            docs: { ...state.docs, [docId]: next },
            history: { ...state.history, [docId]: { past: [...h.past, doc], future: h.future.slice(1) } },
          }));
        },
      };
    },
    {
      name: 'org-design-lab:studio',
      version: 1,
      // History is not persisted.
      partialize: state => ({ docs: state.docs }),
      storage: createJSONStorage(() => {
        try { return localStorage; } catch { return { getItem: () => null, setItem: () => {}, removeItem: () => {} }; }
      }),
    },
  ),
);
