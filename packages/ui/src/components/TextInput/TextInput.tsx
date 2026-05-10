'use client';

import type { InputHTMLAttributes, ReactNode } from 'react';

export interface TextInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  readonly label: string;
  /** Whether the visible label should be hidden (use only with another visible association). */
  readonly labelHidden?: boolean;
  readonly id: string;
}

export const TextInput = ({
  label,
  labelHidden,
  id,
  style,
  ...rest
}: TextInputProps): ReactNode => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)', width: '100%' }}>
    <label
      htmlFor={id}
      style={
        labelHidden
          ? { position: 'absolute', left: -9999, top: -9999 }
          : {
              fontSize: 'var(--text-caption)',
              color: 'var(--color-text-secondary)',
              fontWeight: 700,
            }
      }
    >
      {label}
    </label>
    <input
      id={id}
      style={{
        minHeight: 48,
        padding: 'var(--space-sm) var(--space-md)',
        backgroundColor: 'var(--color-bg-sunken)',
        border: '2px solid var(--color-border-subtle)',
        borderRadius: 'var(--radius-md)',
        fontFamily: 'var(--font-default)',
        fontSize: 'var(--text-body-lg)',
        color: 'var(--color-text-primary)',
        letterSpacing: 'var(--tracking-body)',
        ...style,
      }}
      {...rest}
    />
  </div>
);
