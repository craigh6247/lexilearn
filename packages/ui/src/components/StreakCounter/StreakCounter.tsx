import type { ReactNode } from 'react';

export interface StreakCounterProps {
  readonly streak: number;
  readonly score?: number;
}

export const StreakCounter = ({ streak, score }: StreakCounterProps): ReactNode => (
  <div
    style={{
      display: 'flex',
      gap: 'var(--space-lg)',
      padding: 'var(--space-md) var(--space-lg)',
      backgroundColor: 'var(--color-bg-elevated)',
      borderRadius: 'var(--radius-pill)',
      border: '2px solid var(--color-streak)',
    }}
  >
    <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <span
        style={{
          fontSize: 'var(--text-display)',
          fontWeight: 700,
          lineHeight: 1,
          color: 'var(--color-streak)',
        }}
      >
        {streak}
      </span>
      <span style={{ fontSize: 'var(--text-caption)', color: 'var(--color-text-secondary)' }}>
        Streak
      </span>
    </span>
    {score !== undefined ? (
      <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <span
          style={{
            fontSize: 'var(--text-display)',
            fontWeight: 700,
            lineHeight: 1,
            color: 'var(--color-text-primary)',
          }}
        >
          {score}
        </span>
        <span style={{ fontSize: 'var(--text-caption)', color: 'var(--color-text-secondary)' }}>
          Score
        </span>
      </span>
    ) : null}
  </div>
);
