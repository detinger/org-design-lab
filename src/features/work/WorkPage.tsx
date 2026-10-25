import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, FolderOpen, Download, Trash2, Upload } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Dialog } from '@/components/ui/Dialog';

import { useOrgStore } from '@/hooks/useOrgStore';
import {
  listDocuments,
  deleteDocument,
  saveDocument,
} from '@/lib/persistence/db';
import { exportDocumentAsJson, importDocumentFromFile } from '@/lib/io/exportImport';
import { functionalItSample } from '@/data/cases/functional-it-sample';
import { phase5Saas } from '@/data/cases/phase5-saas';
import type { OrganizationDocument } from '@/domain/organization/schema';

import styles from './Work.module.css';

export default function WorkPage() {
  const navigate   = useNavigate();
  const { newDocument, loadDocument } = useOrgStore();

  const [docs, setDocs]             = useState<OrganizationDocument[]>([]);
  const [loading, setLoading]       = useState(true);
  const [newDialogOpen, setNewDialogOpen] = useState(false);
  const [newName, setNewName]       = useState('');
  const [newNameError, setNewNameError] = useState('');

  async function refresh() {
    setLoading(true);
    const all = await listDocuments();
    setDocs(all);
    setLoading(false);
  }

  useEffect(() => { void refresh(); }, []);

  const openDoc = useCallback((doc: OrganizationDocument) => {
    loadDocument(doc);
    navigate(`/studio/${doc.id}`);
  }, [loadDocument, navigate]);

  const handleCreate = useCallback(async () => {
    const trimmed = newName.trim();
    if (!trimmed) { setNewNameError('Name is required'); return; }
    const doc = newDocument(trimmed);
    await saveDocument(doc);
    setNewDialogOpen(false);
    setNewName('');
    navigate(`/studio/${doc.id}`);
  }, [newName, newDocument, navigate]);

  const handleLoadSample = useCallback(async () => {
    await saveDocument(functionalItSample);
    loadDocument(functionalItSample);
    navigate(`/studio/${functionalItSample.id}`);
  }, [loadDocument, navigate]);

  const handleLoadFrameworkSample = useCallback(async () => {
    await saveDocument(phase5Saas);
    loadDocument(phase5Saas);
    navigate(`/studio/${phase5Saas.id}?view=compare`);
  }, [loadDocument, navigate]);

  const handleDelete = useCallback(async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    await deleteDocument(id);
    await refresh();
  }, []);

  const handleImport = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      const result = await importDocumentFromFile(file);
      if (result.errors.length > 0) {
        alert(`Import failed:\n${result.errors.join('\n')}`);
        return;
      }
      if (result.doc) {
        await saveDocument(result.doc);
        loadDocument(result.doc);
        navigate(`/studio/${result.doc.id}`);
      }
    };
    input.click();
  }, [loadDocument, navigate]);

  return (
    <div>
      <div className={styles.header}>
        <div>
          <h1 style={{ marginBottom: 4 }}>My Work</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: 14, maxWidth: '64ch' }}>
            Org design documents stored locally in your browser. No account needed — export as JSON to back up or share.
          </p>
        </div>
        <div className={styles.headerActions}>
          <Button variant="ghost" size="sm" onClick={handleImport}>
            <Upload size={14} style={{ marginRight: 4 }} />
            Import JSON
          </Button>
          <Button variant="ghost" size="sm" onClick={handleLoadSample}>
            <FolderOpen size={14} style={{ marginRight: 4 }} />
            Load Sample
          </Button>
          <Button variant="ghost" size="sm" onClick={handleLoadFrameworkSample}>
            <FolderOpen size={14} style={{ marginRight: 4 }} />
            Load Framework Sample
          </Button>
          <Button variant="primary" onClick={() => { setNewName(''); setNewNameError(''); setNewDialogOpen(true); }}>
            <Plus size={14} style={{ marginRight: 4 }} />
            New Design
          </Button>
        </div>
      </div>

      {loading && <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading…</p>}

      {!loading && docs.length === 0 && (
        <EmptyState
          title="No designs yet"
          description="Create a new org design, load the built-in sample, or import a JSON file."
          actions={
            <>
              <Button variant="primary" onClick={() => { setNewName(''); setNewNameError(''); setNewDialogOpen(true); }}>
                <Plus size={14} style={{ marginRight: 4 }} />
                New Design
              </Button>
              <Button variant="default" onClick={handleLoadSample}>
                Load Sample
              </Button>
            </>
          }
        />
      )}

      {!loading && docs.length > 0 && (
        <div className={styles.grid}>
          {docs.map(doc => (
            <DocCard
              key={doc.id}
              doc={doc}
              onOpen={() => openDoc(doc)}
              onExport={() => exportDocumentAsJson(doc)}
              onDelete={() => handleDelete(doc.id, doc.name)}
            />
          ))}
        </div>
      )}

      {/* New design dialog */}
      <Dialog
        open={newDialogOpen}
        title="New Design"
        onClose={() => setNewDialogOpen(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setNewDialogOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleCreate}>Create</Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          <label htmlFor="new-design-name" style={{ fontSize: 13, fontWeight: 500 }}>Design name</label>
          <input
            id="new-design-name"
            style={{
              fontSize: 14, fontFamily: 'var(--font-sans)',
              color: 'var(--text)', background: 'var(--bg-subtle)',
              border: `1px solid ${newNameError ? 'var(--error)' : 'var(--border)'}`,
              borderRadius: 'var(--radius-sm)', padding: '7px 10px', outline: 'none', width: '100%', boxSizing: 'border-box',
            }}
            value={newName}
            onChange={e => { setNewName(e.target.value); setNewNameError(''); }}
            placeholder="e.g. ACME IT Org — Stream-aligned model"
            aria-describedby={newNameError ? 'new-design-name-error' : undefined}
            aria-invalid={newNameError ? true : undefined}
            autoFocus
            onKeyDown={e => { if (e.key === 'Enter') void handleCreate(); }}
          />
          {newNameError && <span id="new-design-name-error" role="alert" style={{ fontSize: 12, color: 'var(--error)' }}>{newNameError}</span>}
        </div>
      </Dialog>
    </div>
  );
}

function DocCard({ doc, onOpen, onExport, onDelete }: {
  doc: OrganizationDocument;
  onOpen: () => void;
  onExport: () => void;
  onDelete: () => void;
}) {
  const updated = new Date(doc.updatedAt).toLocaleDateString(undefined, {
    month: 'short', day: 'numeric', year: 'numeric',
  });
  return (
    <Card className={styles.docCard}>
      <div className={styles.docCardBody} onClick={onOpen} role="button" tabIndex={0} onKeyDown={e => e.key === 'Enter' && onOpen()}>
        <div className={styles.docCardTitle}>{doc.name}</div>
        {doc.description && (
          <div className={styles.docCardDesc}>{doc.description}</div>
        )}
        <div className={styles.docCardMeta}>
          <Badge variant="default">{doc.units.length} units</Badge>
          <span className={styles.docCardDate}>Updated {updated}</span>
        </div>
      </div>
      <div className={styles.docCardActions}>
        <Button size="sm" variant="default" onClick={onOpen}>Open</Button>
        <Button size="sm" variant="ghost" onClick={onExport} aria-label="Export as JSON">
          <Download size={13} />
        </Button>
        <Button size="sm" variant="ghost" onClick={onDelete} aria-label="Delete">
          <Trash2 size={13} />
        </Button>
      </div>
    </Card>
  );
}
