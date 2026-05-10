'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

const LINKS: readonly {
  href: '/dashboard' | '/tutor' | '/items' | '/practice' | '/settings';
  label: string;
}[] = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/tutor', label: 'Tutor' },
  { href: '/items', label: 'Items' },
  { href: '/practice', label: 'Practice' },
  { href: '/settings', label: 'Settings' },
];

export const AppNav = (): ReactNode => {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Primary"
      style={{
        display: 'flex',
        gap: 'var(--space-md)',
        padding: 'var(--space-sm) var(--space-lg)',
        backgroundColor: 'var(--color-bg-surface)',
        borderBottom: '1px solid var(--color-border-subtle)',
        flexWrap: 'wrap',
      }}
    >
      <Link
        href="/"
        style={{
          fontSize: 'var(--text-body-lg)',
          fontWeight: 700,
          color: 'var(--color-text-primary)',
          textDecoration: 'none',
          letterSpacing: 'var(--tracking-body)',
        }}
      >
        LexiLearn
      </Link>
      <div style={{ flex: 1 }} />
      {LINKS.map((link) => {
        const active = pathname?.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            style={{
              padding: 'var(--space-xs) var(--space-md)',
              fontSize: 'var(--text-body)',
              fontWeight: 700,
              color: active ? 'var(--color-text-on-primary)' : 'var(--color-text-primary)',
              backgroundColor: active ? 'var(--color-primary)' : 'transparent',
              borderRadius: 'var(--radius-md)',
              textDecoration: 'none',
              minHeight: 48,
              display: 'inline-flex',
              alignItems: 'center',
            }}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
};
