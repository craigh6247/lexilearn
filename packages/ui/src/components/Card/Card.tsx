import type { ReactNode } from 'react';

export interface CardProps {
  readonly children: ReactNode;
  readonly elevated?: boolean;
}

export const Card = ({ children, elevated }: CardProps): ReactNode => (
  <div
    style={{
      backgroundColor: 'var(--color-bg-surface)',
      border: '1px solid var(--color-border-subtle)',
      borderRadius: 'var(--radius-lg)',
      padding: 'var(--space-lg)',
      boxShadow: elevated ? 'var(--elev-2)' : 'var(--elev-1)',
    }}
  >
    {children}
  </div>
);
