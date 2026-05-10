import type { ReactNode } from 'react';

type Variant = 'info' | 'warning' | 'danger';

const VARIANT_BG: Record<Variant, string> = {
  info: 'rgba(43, 108, 176, 0.12)',
  warning: 'rgba(183, 121, 31, 0.12)',
  danger: 'rgba(197, 48, 48, 0.12)',
};

const VARIANT_BORDER: Record<Variant, string> = {
  info: 'var(--color-info)',
  warning: 'var(--color-warning)',
  danger: 'var(--color-danger)',
};

interface BannerProps {
  readonly variant?: Variant;
  readonly children: ReactNode;
}

export const Banner = ({ variant = 'info', children }: BannerProps) => (
  <output
    style={{
      display: 'block',
      backgroundColor: VARIANT_BG[variant],
      borderBottom: `2px solid ${VARIANT_BORDER[variant]}`,
      padding: 'var(--space-sm) var(--space-lg)',
      color: 'var(--color-text-primary)',
      fontSize: 'var(--text-body)',
      lineHeight: 'var(--line-body)',
      letterSpacing: 'var(--tracking-body)',
    }}
  >
    {children}
  </output>
);
