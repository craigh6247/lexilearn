import type { ReactNode } from 'react';

export interface ItemRowProps {
  readonly term: string;
  readonly definition: string;
  readonly exampleUsage?: string;
  readonly topicTag?: string;
  readonly level?: string;
  readonly source?: 'auto' | 'manual';
  readonly status?: 'due-now' | 'due-today' | 'due-later' | 'mastered' | 'unscheduled';
  readonly onRemove?: () => void;
}

const STATUS_LABEL: Record<NonNullable<ItemRowProps['status']>, string> = {
  'due-now': 'Due now',
  'due-today': 'Due today',
  'due-later': 'Due later',
  mastered: 'Mastered',
  unscheduled: 'New',
};

const STATUS_BG: Record<NonNullable<ItemRowProps['status']>, string> = {
  'due-now': 'rgba(183, 121, 31, 0.15)',
  'due-today': 'rgba(43, 108, 176, 0.15)',
  'due-later': 'var(--color-bg-elevated)',
  mastered: 'rgba(47, 133, 90, 0.15)',
  unscheduled: 'var(--color-bg-elevated)',
};

export const ItemRow = ({
  term,
  definition,
  exampleUsage,
  topicTag,
  level,
  source,
  status = 'unscheduled',
  onRemove,
}: ItemRowProps): ReactNode => (
  <article
    style={{
      display: 'grid',
      gridTemplateColumns: '1fr auto',
      gap: 'var(--space-md)',
      padding: 'var(--space-md) var(--space-lg)',
      backgroundColor: 'var(--color-bg-surface)',
      borderBottom: '1px solid var(--color-border-subtle)',
    }}
  >
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          gap: 'var(--space-md)',
          flexWrap: 'wrap',
        }}
      >
        <span style={{ fontSize: 'var(--text-body-lg)', fontWeight: 700 }}>{term}</span>
        <span style={{ fontSize: 'var(--text-body)', color: 'var(--color-text-secondary)' }}>
          {definition}
        </span>
      </div>
      {exampleUsage ? (
        <p
          style={{
            margin: 0,
            fontSize: 'var(--text-body)',
            color: 'var(--color-text-secondary)',
            fontStyle: 'normal',
          }}
        >
          {exampleUsage}
        </p>
      ) : null}
      <div
        style={{
          display: 'flex',
          gap: 'var(--space-sm)',
          fontSize: 'var(--text-caption)',
          color: 'var(--color-text-muted)',
        }}
      >
        {topicTag ? <span>#{topicTag}</span> : null}
        {level ? <span>{level}</span> : null}
        {source ? <span>{source === 'auto' ? 'Extracted' : 'Manual'}</span> : null}
      </div>
    </div>
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: 'var(--space-xs)',
      }}
    >
      <span
        style={{
          padding: 'var(--space-2xs) var(--space-sm)',
          borderRadius: 'var(--radius-pill)',
          fontSize: 'var(--text-caption)',
          fontWeight: 700,
          backgroundColor: STATUS_BG[status],
          color: 'var(--color-text-primary)',
        }}
      >
        {STATUS_LABEL[status]}
      </span>
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          style={{
            backgroundColor: 'transparent',
            color: 'var(--color-danger)',
            border: 'none',
            cursor: 'pointer',
            fontSize: 'var(--text-caption)',
            padding: 'var(--space-2xs) var(--space-xs)',
            minHeight: 32,
          }}
        >
          Remove
        </button>
      ) : null}
    </div>
  </article>
);
