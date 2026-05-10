'use client';

import { Button, Card } from '@lexilearn/ui';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { localItemsStore } from '../../lib/items-store.ts';
import { usePack } from '../providers/PackProvider.tsx';

const PracticePage = () => {
  const { pack, packId } = usePack();
  const [dueCount, setDueCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    setDueCount(localItemsStore.due(packId).length);
    setTotalCount(localItemsStore.list(packId).length);
  }, [packId]);

  return (
    <main
      style={{
        maxWidth: 'var(--max-width-app)',
        margin: '0 auto',
        padding: 'var(--space-xl) var(--space-lg)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-xl)',
      }}
    >
      <header>
        <h1
          style={{
            margin: 0,
            fontSize: 'var(--text-h1)',
            lineHeight: 'var(--line-heading)',
            letterSpacing: 'var(--tracking-heading)',
          }}
        >
          Practice
        </h1>
        <p
          style={{
            marginTop: 'var(--space-sm)',
            marginBottom: 0,
            fontSize: 'var(--text-body)',
            color: 'var(--color-text-secondary)',
          }}
        >
          {pack.displayName} · {totalCount} item{totalCount === 1 ? '' : 's'} total
        </p>
      </header>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 'var(--space-lg)',
        }}
      >
        <Card>
          <h2 style={{ margin: 0, marginBottom: 'var(--space-sm)', fontSize: 'var(--text-h3)' }}>
            Daily review
          </h2>
          <p
            style={{
              margin: 0,
              marginBottom: 'var(--space-md)',
              color: 'var(--color-text-secondary)',
            }}
          >
            Spaced repetition surfaces what you're at risk of forgetting. We pick the cards; you
            rate them.
          </p>
          <p
            style={{
              margin: 0,
              marginBottom: 'var(--space-md)',
              fontSize: 'var(--text-display)',
              fontWeight: 700,
            }}
          >
            {dueCount}
          </p>
          <p
            style={{
              margin: 0,
              marginBottom: 'var(--space-md)',
              color: 'var(--color-text-secondary)',
              fontSize: 'var(--text-caption)',
            }}
          >
            {dueCount === 0 ? 'caught up — nice' : 'due now'}
          </p>
          <Link href="/practice/srs" style={{ textDecoration: 'none' }}>
            <Button variant="primary" disabled={dueCount === 0}>
              Start daily review
            </Button>
          </Link>
        </Card>

        <Card>
          <h2 style={{ margin: 0, marginBottom: 'var(--space-sm)', fontSize: 'var(--text-h3)' }}>
            Grind Mode
          </h2>
          <p
            style={{
              margin: 0,
              marginBottom: 'var(--space-md)',
              color: 'var(--color-text-secondary)',
            }}
          >
            Drill any subset of your items intensively. SRS schedule untouched — pure repetition for
            cramming.
          </p>
          <Link href="/practice/grind" style={{ textDecoration: 'none' }}>
            <Button variant="secondary" disabled={totalCount === 0}>
              Set up grind →
            </Button>
          </Link>
        </Card>
      </div>
    </main>
  );
};

export default PracticePage;
