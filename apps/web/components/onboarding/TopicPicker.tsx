'use client';

import type { ContentPack } from '@lexilearn/content';
import type { ReactNode } from 'react';

export interface TopicPickerProps {
  readonly pack: ContentPack;
  readonly selected: readonly string[];
  readonly onChange: (selected: readonly string[]) => void;
}

export const TopicPicker = ({ pack, selected, onChange }: TopicPickerProps): ReactNode => {
  const toggle = (id: string): void => {
    onChange(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]);
  };
  return (
    <fieldset
      style={{
        border: 'none',
        padding: 0,
        margin: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-md)',
      }}
    >
      <legend
        style={{
          fontSize: 'var(--text-h3)',
          lineHeight: 'var(--line-heading)',
          letterSpacing: 'var(--tracking-heading)',
          marginBottom: 'var(--space-sm)',
          fontWeight: 700,
        }}
      >
        Pick the topics you care about
      </legend>
      <p
        style={{
          margin: 0,
          marginBottom: 'var(--space-md)',
          fontSize: 'var(--text-body)',
          color: 'var(--color-text-secondary)',
        }}
      >
        Choose at least one. Lessons will use these as their context — pick what genuinely interests
        you.
      </p>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 'var(--space-sm)',
        }}
      >
        {pack.topicPacks.map((topic) => {
          const isSelected = selected.includes(topic.id);
          return (
            <label
              key={topic.id}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: 'var(--space-xs)',
                padding: 'var(--space-md)',
                backgroundColor: isSelected
                  ? 'var(--color-primary-soft)'
                  : 'var(--color-bg-surface)',
                color: 'var(--color-text-primary)',
                border: `2px solid ${
                  isSelected ? 'var(--color-primary)' : 'var(--color-border-subtle)'
                }`,
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                transition:
                  'background-color var(--duration-fast) var(--easing-standard), border-color var(--duration-fast) var(--easing-standard)',
              }}
            >
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => toggle(topic.id)}
                style={{ position: 'absolute', left: -9999 }}
              />
              <span style={{ fontSize: 'var(--text-body-lg)', fontWeight: 700 }}>
                {topic.displayName}
              </span>
              <span
                style={{ fontSize: 'var(--text-caption)', color: 'var(--color-text-secondary)' }}
              >
                {topic.description}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
};
