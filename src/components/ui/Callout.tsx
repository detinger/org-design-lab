import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle, Info, Lightbulb, type LucideProps } from 'lucide-react';
import styles from './Callout.module.css';

type CalloutVariant = 'recommendation' | 'warning' | 'error' | 'success' | 'info';

const ICONS: Record<CalloutVariant, React.ComponentType<LucideProps>> = {
  recommendation: Lightbulb,
  warning: AlertTriangle,
  error: AlertCircle,
  success: CheckCircle,
  info: Info,
};

interface CalloutProps {
  variant?: CalloutVariant;
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export function Callout({ variant = 'info', title, children, className = '' }: CalloutProps) {
  const Icon = ICONS[variant];
  return (
    <div className={`${styles.callout} ${styles[variant]} ${className}`} role="note">
      <Icon size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 1, width: 18, height: 18 }} />
      <div className={styles.body}>
        {title && <div className={styles.title}>{title}</div>}
        <div className={styles.content}>{children}</div>
      </div>
    </div>
  );
}
