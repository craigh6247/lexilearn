'use client';

import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  readonly variant?: ButtonVariant;
  readonly type?: 'button' | 'submit' | 'reset';
  readonly children: ReactNode;
}

const styleFor = (variant: ButtonVariant): React.CSSProperties => {
  switch (variant) {
    case 'primary':
      return {
        backgroundColor: 'var(--color-primary)',
        color: 'var(--color-text-on-primary)',
        border: 'none',
      };
    case 'secondary':
      return {
        backgroundColor: 'var(--color-bg-surface)',
        color: 'var(--color-text-primary)',
        border: '2px solid var(--color-border-strong)',
      };
    case 'ghost':
      return { backgroundColor: 'transparent', color: 'var(--color-text-primary)', border: 'none' };
    case 'destructive':
      return {
        backgroundColor: 'var(--color-danger)',
        color: 'var(--color-text-on-primary)',
        border: 'none',
      };
  }
};

export const Button = ({
  variant = 'primary',
  type = 'button',
  disabled,
  children,
  style,
  ...rest
}: ButtonProps): ReactNode => (
  <button
    type={type}
    disabled={disabled}
    style={{
      ...styleFor(variant),
      minHeight: 48,
      padding: 'var(--space-sm) var(--space-lg)',
      borderRadius: 'var(--radius-md)',
      fontFamily: 'var(--font-default)',
      fontSize: 'var(--text-body)',
      fontWeight: 700,
      letterSpacing: 'var(--tracking-body)',
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.5 : 1,
      transition:
        'background-color var(--duration-fast) var(--easing-standard), transform var(--duration-fast) var(--easing-standard)',
      ...style,
    }}
    {...rest}
  >
    {children}
  </button>
);
