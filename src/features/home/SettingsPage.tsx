import React from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme, type ThemePreference } from '@/app/theme';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

const THEME_OPTIONS: Array<{ value: ThemePreference; label: string; Icon: React.ComponentType<{ size?: number }> }> = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
];

export default function SettingsPage() {
  const { preference, setPreference } = useTheme();

  return (
    <div style={{ maxWidth: 640 }}>
      <h1 style={{ marginBottom: 24 }}>Settings</h1>

      <Card>
        <h2 style={{ fontSize: 16, marginBottom: 16 }}>Appearance</h2>
        <div style={{ marginBottom: 12, fontSize: 13, color: 'var(--text-muted)' }}>Theme preference</div>
        <div style={{ display: 'flex', gap: 8 }}>
          {THEME_OPTIONS.map(opt => {
            const Icon = opt.Icon;
            return (
              <Button
                key={opt.value}
                variant={preference === opt.value ? 'selected' : 'default'}
                onClick={() => setPreference(opt.value)}
                style={{ gap: 6 }}
              >
                <Icon size={14} aria-hidden="true" />
                {opt.label}
              </Button>
            );
          })}
        </div>
      </Card>

      <div style={{ marginTop: 24 }}>
        <Card>
          <h2 style={{ fontSize: 16, marginBottom: 12 }}>Data and privacy</h2>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>
            All your work is stored locally in your browser (IndexedDB). No data is sent to any server.
            You can export and delete your local data below.
          </p>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button size="sm" disabled title="Export coming in Phase 2">Export all data</Button>
            <Button size="sm" variant="danger" disabled title="Delete coming in Phase 2">Delete all local data</Button>
          </div>
        </Card>
      </div>

      <div style={{ marginTop: 24 }}>
        <Card>
          <h2 style={{ fontSize: 16, marginBottom: 12 }}>About</h2>
          <table style={{ fontSize: 13, borderCollapse: 'collapse', width: '100%' }}>
            <tbody>
              {[
                ['Application', 'Org Design Lab'],
                ['Version', '0.1.0 (Phase 1)'],
                ['Build', String((import.meta as { env?: { MODE?: string } }).env?.MODE ?? 'unknown')],
                ['License', 'Educational use'],
              ].map(([k, v]) => (
                <tr key={k} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '8px 0', color: 'var(--text-muted)', width: 160 }}>{k}</td>
                  <td style={{ padding: '8px 0', color: 'var(--text)', fontFamily: 'var(--font-mono)', fontSize: 12 }}>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  );
}
