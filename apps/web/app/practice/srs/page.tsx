'use client';

import { Button, Card } from '@lexilearn/ui';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { FlashcardSession } from '../../../components/practice/FlashcardSession.tsx';
import { type LocalItem, localItemsStore } from '../../../lib/items-store.ts';
import { usePack } from '../../providers/PackProvider.tsx';

const SrsPracticePage = () => {
  const { pack, packId } = usePack();
  const [queue, setQueue] = useState<readonly LocalItem[] | null>(null);

  useEffect(() => {
    setQueue(localItemsStore.due(packId));
  }, [packId]);

  if (queue === null) {
    return (
      <main style={{ padding: 'var(--space-xl) var(--space-lg)' }}>
        <p style={{ color: 'var(--color-text-secondary)' }}>Loading…</p>
      </main>
    );
  }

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
          {queue.length} item{queue.length === 1 ? '' : 's'} due in{' '}
          <strong>{pack.displayName}</strong>.
        </p>
      </header>

      {queue.length === 0 ? (
        <Card>
          <p style={{ margin: 0, color: 'var(--color-text-secondary)' }}>
            Nothing due — you're all caught up. Add more items from the tutor or via the manual
            form.
          </p>
          <div style={{ marginTop: 'var(--space-md)', display: 'flex', gap: 'var(--space-sm)' }}>
            <Link href="/tutor" style={{ textDecoration: 'none' }}>
              <Button variant="primary">Talk to the tutor</Button>
            </Link>
            <Link href="/items" style={{ textDecoration: 'none' }}>
              <Button variant="secondary">Manage items</Button>
            </Link>
          </div>
        </Card>
      ) : (
        <FlashcardSession
          queue={queue}
          pack={pack}
          onRate={(item, rating) => {
            localItemsStore.recordReview(item.id, rating);
          }}
        />
      )}
    </main>
  );
};

export default SrsPracticePage;
