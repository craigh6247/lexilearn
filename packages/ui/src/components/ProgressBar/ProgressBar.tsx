import type { ReactNode } from 'react';

export interface ProgressBarProps {
  /** 0 to 1. Clamped on render. */
  readonly value: number;
  readonly label?: string;
}

export const ProgressBar = ({ value, label }: ProgressBarProps): ReactNode => {
  const pct = Math.max(0, Math.min(100, Math.round(value * 100)));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
      {label ? (
        <p style={{ margin: 0, fontSize: 'var(--text-body)', color: 'var(--color-text-primary)' }}>
          {label}
        </p>
      ) : null}
      <progress
        value={pct}
        max={100}
        style={{
          width: '100%',
          height: 12,
          accentColor: 'var(--color-primary)',
        }}
      />
      <span
        aria-hidden="true"
        style={{
          fontSize: 'var(--text-caption)',
          color: 'var(--color-text-secondary)',
        }}
      >
        {pct}%
      </span>
    </div>
  );
};
