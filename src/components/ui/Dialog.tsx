import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import styles from './Dialog.module.css';

interface DialogProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function Dialog({ open, title, onClose, children, footer }: DialogProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    return () => { prev?.focus(); };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div ref={panelRef} className={styles.panel} tabIndex={-1}>
        <div className={styles.header}>
          <h2 className={styles.title} id="dialog-title">{title}</h2>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close dialog">
            <X size={16} />
          </button>
        </div>
        <div className={styles.body}>{children}</div>
        {footer && <div className={styles.footer}>{footer}</div>}
      </div>
    </div>
  );
}

interface FieldProps {
  label: string;
  optional?: boolean;
  error?: string;
  children: React.ReactNode;
}

export function Field({ label, optional, error, children }: FieldProps) {
  return (
    // Wrapping the control in the <label> associates the two for assistive technology
    <label className={styles.field}>
      <span className={styles.label}>
        {label}
        {optional && <span className={styles.labelOptional}>(optional)</span>}
      </span>
      {children}
      {error && <span className={styles.error} role="alert">{error}</span>}
    </label>
  );
}

export { styles as dialogStyles };
