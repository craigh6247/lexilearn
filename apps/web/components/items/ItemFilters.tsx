'use client';

import type { ContentPack } from '@lexilearn/content';
import type { ReactNode } from 'react';

export interface ItemFiltersValue {
  readonly topicTag?: string;
  readonly level?: string;
}

export interface ItemFiltersProps {
  readonly pack: ContentPack;
  readonly value: ItemFiltersValue;
  readonly onChange: (next: ItemFiltersValue) => void;
}

const updateFilter = <K extends keyof ItemFiltersValue>(
  current: ItemFiltersValue,
  key: K,
  raw: string,
): ItemFiltersValue => {
  if (raw) return { ...current, [key]: raw };
  const { [key]: _drop, ...rest } = current;
  return rest;
};

export const ItemFilters = ({ pack, value, onChange }: ItemFiltersProps): ReactNode => (
  <form
    aria-label="Filter knowledge items"
    style={{
      display: 'flex',
      flexWrap: 'wrap',
      gap: 'var(--space-md)',
      padding: 'var(--space-md)',
      backgroundColor: 'var(--color-bg-elevated)',
      borderRadius: 'var(--radius-md)',
    }}
  >
    <label style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
      <span style={{ fontSize: 'var(--text-caption)', fontWeight: 700 }}>Filter by topic</span>
      <select
        aria-label="Filter by topic"
        value={value.topicTag ?? ''}
        onChange={(e) => onChange(updateFilter(value, 'topicTag', e.target.value))}
        style={{
          minHeight: 48,
          padding: 'var(--space-xs) var(--space-md)',
          borderRadius: 'var(--radius-md)',
          border: '2px solid var(--color-border-subtle)',
          fontFamily: 'var(--font-default)',
          fontSize: 'var(--text-body)',
          backgroundColor: 'var(--color-bg-surface)',
        }}
      >
        <option value="">All topics</option>
        {pack.topicPacks.map((t) => (
          <option key={t.id} value={t.id}>
            {t.displayName}
          </option>
        ))}
      </select>
    </label>
    <label style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
      <span style={{ fontSize: 'var(--text-caption)', fontWeight: 700 }}>Filter by level</span>
      <select
        aria-label="Filter by level"
        value={value.level ?? ''}
        onChange={(e) => onChange(updateFilter(value, 'level', e.target.value))}
        style={{
          minHeight: 48,
          padding: 'var(--space-xs) var(--space-md)',
          borderRadius: 'var(--radius-md)',
          border: '2px solid var(--color-border-subtle)',
          fontFamily: 'var(--font-default)',
          fontSize: 'var(--text-body)',
          backgroundColor: 'var(--color-bg-surface)',
        }}
      >
        <option value="">All levels</option>
        {pack.levelScale.labels.map((l) => (
          <option key={l} value={l}>
            {l}
          </option>
        ))}
      </select>
    </label>
  </form>
);
