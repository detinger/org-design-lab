import React from 'react';
import { Inbox } from 'lucide-react';
import styles from './EmptyState.module.css';

interface EmptyStateProps {
  icon?: React.ComponentType<{ size?: number; className?: string }>;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}

export function EmptyState({ icon: Icon = Inbox, title, description, actions }: EmptyStateProps) {
  return (
    <div className={styles.emptyState}>
      <Icon size={40} className={styles.icon} aria-hidden="true" />
      <div className={styles.title}>{title}</div>
      {description && <div className={styles.description}>{description}</div>}
      {actions && <div className={styles.actions}>{actions}</div>}
    </div>
  );
}
