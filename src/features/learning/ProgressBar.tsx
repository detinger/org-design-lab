import React from 'react';

/** Determinate progress bar (ModSimCompass `.progress`); colour follows the surrounding tone. */
export function ProgressBar({ fraction, label, className }: { fraction: number; label: string; className?: string }) {
  const pct = Math.round(Math.min(1, Math.max(0, fraction)) * 100);
  return (
    <span
      className={`progress${className ? ` ${className}` : ''}`}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-label={label}
      style={{ display: 'block' }}
    >
      <span style={{ width: `${pct}%` }} />
    </span>
  );
}
