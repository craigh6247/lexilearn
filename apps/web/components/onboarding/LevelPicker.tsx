'use client';

import type { ContentPack } from '@lexilearn/content';
import type { ReactNode } from 'react';

export interface LevelPickerProps {
  readonly pack: ContentPack;
  readonly value: string | undefined;
  readonly onChange: (level: string) => void;
}

export const LevelPicker = ({ pack, value, onChange }: LevelPickerProps): ReactNode => (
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
        marginBottom: 'var(--space-md)',
        fontWeight: 700,
      }}
    >
      Choose your level
    </legend>
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: 'var(--space-sm)',
      }}
    >
      {pack.levelScale.labels.map((label) => {
        const selected = value === label;
        return (
          <label
            key={label}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 64,
              padding: 'var(--space-sm) var(--space-md)',
              backgroundColor: selected ? 'var(--color-primary)' : 'var(--color-bg-surface)',
              color: selected ? 'var(--color-text-on-primary)' : 'var(--color-text-primary)',
              border: `2px solid ${selected ? 'var(--color-primary)' : 'var(--color-border-strong)'}`,
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              fontSize: 'var(--text-body-lg)',
              fontWeight: 700,
              letterSpacing: 'var(--tracking-body)',
              transition:
                'background-color var(--duration-fast) var(--easing-standard), border-color var(--duration-fast) var(--easing-standard)',
            }}
          >
            <input
              type="radio"
              name="level"
              value={label}
              checked={selected}
              onChange={() => onChange(label)}
              style={{ position: 'absolute', left: -9999 }}
            />
            {label}
          </label>
        );
      })}
    </div>
  </fieldset>
);
