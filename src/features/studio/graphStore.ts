import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { GraphDoc, Lens, OrgGraph } from '@/domain/studio/graph';

/**
 * Studio designs (free node+edge graphs), saved in this browser. Undo/redo history is kept per design
 * in memory only (it resets on reload, like most editors). Every edit goes through `change`, which clones
 * the graph, lets a recipe mutate it, and records the previous version — unless the change is a no-op, or
 * it coalesces with the last one under the same `tag` (so a drag or a burst of typing is a single undo step).
 */

const HISTORY = 80;

interface History { past: OrgGraph[]; future: OrgGraph[]; tag?: string }

interface GraphState {
  docs: Record<string, GraphDoc>;
  history: Record<string, History>;

  put: (doc: GraphDoc) => void;
  remove: (id: string) => void;
  rename: (id: string, name: string) => void;
  /** Sets the methodology lens (which primitives the palette shows). Not an undoable graph edit. */
  setLens: (id: string, lens: Lens) => void;
  /** Mutates a clone of the graph. Returns true if anything changed. `tag` coalesces consecutive edits. */
  change: (docId: string, recipe: (g: OrgGraph) => void, tag?: string) => boolean;
  undo: (docId: string) => void;
  redo: (docId: string) => void;
}

export const useGraphStudio = create<GraphState>()(
  persist(
    (set, get) => ({
      docs: {},
      history: {},

      put(doc) {
        set(state => ({ docs: { ...state.docs, [doc.id]: doc } }));
      },

      remove(id) {
        set(state => {
          const docs = { ...state.docs }, history = { ...state.history };
          delete docs[id]; delete history[id];
          return { docs, history };
        });
      },

      rename(id, name) {
        const doc = get().docs[id];
        if (!doc || !name.trim() || name === doc.name) return;
        set(state => ({ docs: { ...state.docs, [id]: { ...doc, name: name.trim(), updatedAt: new Date().toISOString() } } }));
      },

      setLens(id, lens) {
        const doc = get().docs[id];
        if (!doc || doc.lens === lens) return;
        set(state => ({ docs: { ...state.docs, [id]: { ...doc, lens, updatedAt: new Date().toISOString() } } }));
      },

      change(docId, recipe, tag) {
        const doc = get().docs[docId];
        if (!doc) return false;
        const draft: OrgGraph = structuredClone(doc.graph);
        recipe(draft);
        if (JSON.stringify(draft) === JSON.stringify(doc.graph)) return false;
        const h = get().history[docId] ?? { past: [], future: [] };
        const coalesce = tag !== undefined && tag === h.tag && h.past.length > 0;
        set(state => ({
          docs: { ...state.docs, [docId]: { ...doc, graph: draft, updatedAt: new Date().toISOString() } },
          history: {
            ...state.history,
            [docId]: coalesce
              ? { ...h, tag }
              : { past: [...h.past.slice(-HISTORY), doc.graph], future: [], tag },
          },
        }));
        return true;
      },

      undo(docId) {
        const h = get().history[docId], doc = get().docs[docId];
        if (!h?.past.length || !doc) return;
        const prev = h.past[h.past.length - 1]!;
        set(state => ({
          docs: { ...state.docs, [docId]: { ...doc, graph: prev, updatedAt: new Date().toISOString() } },
          history: { ...state.history, [docId]: { past: h.past.slice(0, -1), future: [doc.graph, ...h.future], tag: undefined } },
        }));
      },

      redo(docId) {
        const h = get().history[docId], doc = get().docs[docId];
        if (!h?.future.length || !doc) return;
        const next = h.future[0]!;
        set(state => ({
          docs: { ...state.docs, [docId]: { ...doc, graph: next, updatedAt: new Date().toISOString() } },
          history: { ...state.history, [docId]: { past: [...h.past, doc.graph], future: h.future.slice(1), tag: undefined } },
        }));
      },
    }),
    {
      name: 'org-design-lab:studio-graph',
      version: 1,
      partialize: state => ({ docs: state.docs }),
      storage: createJSONStorage(() => {
        try { return localStorage; } catch { return { getItem: () => null, setItem: () => {}, removeItem: () => {} }; }
      }),
    },
  ),
);
