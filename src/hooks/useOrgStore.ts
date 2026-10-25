import { create } from 'zustand';
import { applyCommand, runDiagnostics, type StudioCommand } from '@/domain/organization/commands';
import type { OrganizationDocument, Diagnostic } from '@/domain/organization/schema';
import { generateId } from '@/lib/id';

const MAX_UNDO = 50;

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

interface OrgStore {
  doc: OrganizationDocument | null;
  undoStack: OrganizationDocument[];
  redoStack: OrganizationDocument[];
  dirty: boolean;
  saveStatus: SaveStatus;
  selectedId: string | null;
  diagnostics: Diagnostic[];

  /* document lifecycle */
  loadDocument: (doc: OrganizationDocument) => void;
  newDocument: (name: string) => OrganizationDocument;
  closeDocument: () => void;

  /* commands */
  dispatch: (cmd: StudioCommand) => Diagnostic[];
  /** Layout-only change (node positions): saved with the document but not added to undo history */
  setViewPositions: (view: string, positions: Record<string, { x: number; y: number }> | null) => void;

  /* undo / redo */
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;

  /* selection */
  setSelected: (id: string | null) => void;

  /* save status */
  setSaveStatus: (s: SaveStatus) => void;
  markClean: () => void;
}

export const useOrgStore = create<OrgStore>((set, get) => ({
  doc: null,
  undoStack: [],
  redoStack: [],
  dirty: false,
  saveStatus: 'idle',
  selectedId: null,
  diagnostics: [],

  loadDocument(doc) {
    set({ doc, undoStack: [], redoStack: [], dirty: false, saveStatus: 'saved', selectedId: null, diagnostics: runDiagnostics(doc) });
  },

  newDocument(name) {
    const now = new Date().toISOString();
    const doc: OrganizationDocument = {
      schemaVersion: 1,
      id: generateId(),
      name,
      createdAt: now,
      updatedAt: now,
      units: [],
      relations: [],
      products: [],
      productAreas: [],
      valueStreams: [],
      stageDefinitions: [],
      capabilities: [],
      designIntent: {},
      annotations: [],
      viewStates: {},
      snapshots: [],
    };
    set({ doc, undoStack: [], redoStack: [], dirty: true, saveStatus: 'idle', selectedId: null, diagnostics: [] });
    return doc;
  },

  closeDocument() {
    set({ doc: null, undoStack: [], redoStack: [], dirty: false, saveStatus: 'idle', selectedId: null, diagnostics: [] });
  },

  dispatch(cmd) {
    const { doc, undoStack } = get();
    if (!doc) return [];

    const result = applyCommand(doc, cmd);

    set({
      doc: result.next,
      undoStack: [...undoStack.slice(-MAX_UNDO), doc],
      redoStack: [],
      dirty: true,
      diagnostics: result.warnings,
    });

    return result.warnings;
  },

  setViewPositions(view, positions) {
    const { doc } = get();
    if (!doc) return;
    set({ doc: applyCommand(doc, { type: 'view.positions', view, positions }).next, dirty: true });
  },

  undo() {
    const { doc, undoStack, redoStack } = get();
    if (!doc || undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1]!;
    set({
      doc: prev,
      undoStack: undoStack.slice(0, -1),
      redoStack: [...redoStack, doc],
      dirty: true,
      diagnostics: runDiagnostics(prev),
    });
  },

  redo() {
    const { doc, undoStack, redoStack } = get();
    if (!doc || redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1]!;
    set({
      doc: next,
      undoStack: [...undoStack, doc],
      redoStack: redoStack.slice(0, -1),
      dirty: true,
      diagnostics: runDiagnostics(next),
    });
  },

  canUndo() { return get().undoStack.length > 0; },
  canRedo() { return get().redoStack.length > 0; },

  setSelected(id) { set({ selectedId: id }); },

  setSaveStatus(s) { set({ saveStatus: s }); },

  markClean() { set({ dirty: false, saveStatus: 'saved' }); },
}));
