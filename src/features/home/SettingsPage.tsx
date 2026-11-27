import React, { useState } from 'react';
import { Database, Info, Monitor, Moon, Palette, Sun } from 'lucide-react';
import { useTheme, type ThemePreference } from '@/app/theme';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { deleteAllChallengeAttempts } from '@/lib/persistence/db';
import { useProgress } from '@/lib/persistence/progress';
import '@/styles/learn-pages.css';

const THEME_OPTIONS: Array<{ value: ThemePreference; label: string; Icon: React.ComponentType<{ size?: number }> }> = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
];

export default function SettingsPage() {
  const { preference, setPreference } = useTheme();
  const resetAll = useProgress(s => s.resetAll);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  async function deleteAll() {
    await deleteAllChallengeAttempts().catch(() => undefined);
    resetAll();
    try {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith('org-design-lab:') && key !== 'org-design-lab:theme') localStorage.removeItem(key);
      }
    } catch { /* storage unavailable */ }
    setConfirmOpen(false);
    setStatus('Progress, exercise attempts and reflections deleted.');
  }

  return (
    <div className="page">
      <header className="page-head">
        <h1>Settings</h1>
        <p>Appearance and the data this app keeps in your browser.</p>
      </header>

      <div className="settings-cards">
        <section className="setting-card tone-primary" aria-labelledby="set-look">
          <header><span className="tile-icon" aria-hidden="true"><Palette size={20} /></span><h2 id="set-look">Appearance</h2></header>
          <p>Light, dark, or follow your system.</p>
          <div className="theme-choice" role="group" aria-label="Theme preference">
            {THEME_OPTIONS.map(opt => (
              <button key={opt.value} type="button" aria-pressed={preference === opt.value} onClick={() => setPreference(opt.value)}>
                <opt.Icon size={14} aria-hidden="true" /> {opt.label}
              </button>
            ))}
          </div>
        </section>

        <section className="setting-card tone-orange" aria-labelledby="set-data">
          <header><span className="tile-icon" aria-hidden="true"><Database size={20} /></span><h2 id="set-data">Your data</h2></header>
          <p>Lesson and case progress, Studio designs, exercise attempts and reflections are stored only in this browser. Nothing is sent to a server.</p>
          <Button size="sm" variant="danger" onClick={() => setConfirmOpen(true)}>Delete all local data</Button>
          {status && <p role="status" style={{ marginTop: 10 }}>{status}</p>}
        </section>

        <section className="setting-card tone-teal" aria-labelledby="set-about">
          <header><span className="tile-icon" aria-hidden="true"><Info size={20} /></span><h2 id="set-about">About</h2></header>
          <p>
            Org Design Lab is a teaching application for IT management courses. All cases are fictional. Reference entries cite
            primary sources and state their limits; interactive models are illustrative, never predictions.
          </p>
        </section>
      </div>

      <Dialog
        open={confirmOpen}
        title="Delete all local data?"
        onClose={() => setConfirmOpen(false)}
        footer={<><Button variant="ghost" onClick={() => setConfirmOpen(false)}>Cancel</Button><Button variant="danger" onClick={() => void deleteAll()}>Delete everything</Button></>}
      >
        <p style={{ margin: 0, fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.5 }}>
          This removes lesson and case progress, exercise attempts and reflections from this browser.
        </p>
      </Dialog>
    </div>
  );
}
