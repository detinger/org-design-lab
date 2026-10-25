import React, { useRef } from 'react';
import styles from './TabList.module.css';

export interface TabDef {
  id: string;
  label: string;
  icon?: React.ComponentType<{ size?: number }>;
}

interface TabListProps {
  tabs: TabDef[];
  activeTab: string;
  onTabChange: (id: string) => void;
  dense?: boolean;
  'aria-label'?: string;
}

export function TabList({ tabs, activeTab, onTabChange, dense = false, 'aria-label': ariaLabel }: TabListProps) {
  const listRef = useRef<HTMLDivElement>(null);

  function handleKeyDown(e: React.KeyboardEvent, index: number) {
    let next = index;
    if (e.key === 'ArrowRight') next = (index + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    else return;
    e.preventDefault();
    const tab = tabs[next];
    if (tab) {
      onTabChange(tab.id);
      const btn = listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next];
      btn?.focus();
    }
  }

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`${styles.tabList} ${dense ? styles.dense : ''}`}
    >
      {tabs.map((tab, i) => {
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={tab.id === activeTab}
            className={styles.tab}
            onClick={() => onTabChange(tab.id)}
            onKeyDown={e => handleKeyDown(e, i)}
            tabIndex={tab.id === activeTab ? 0 : -1}
          >
            {Icon && <Icon size={16} aria-hidden="true" />}
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
