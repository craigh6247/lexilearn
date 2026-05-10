'use client';

import { Button, Card } from '@lexilearn/ui';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { localItemsStore } from '../../lib/items-store.ts';
import { usePack } from '../providers/PackProvider.tsx';

const DashboardPage = () => {
  const { pack, packId } = usePack();
  const [dueCount, setDueCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    setDueCount(localItemsStore.due(packId).length);
    setTotalCount(localItemsStore.list(packId).length);
  }, [packId]);

  const zeroState = totalCount === 0;
  const allCaughtUp = totalCount > 0 && dueCount === 0;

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
          Welcome back
        </h1>
        <p
          style={{
            marginTop: 'var(--space-sm)',
            marginBottom: 0,
            fontSize: 'var(--text-body)',
            color: 'var(--color-text-secondary)',
          }}
        >
          Active pack: <strong>{pack.displayName}</strong>
        </p>
      </header>

      <Card elevated>
        <h2 style={{ margin: 0, marginBottom: 'var(--space-md)', fontSize: 'var(--text-h2)' }}>
          {zeroState
            ? 'Get started'
            : allCaughtUp
              ? "You're all caught up — well done"
              : `${dueCount} item${dueCount === 1 ? '' : 's'} due today`}
        </h2>
        {!zeroState ? (
          <p
            style={{
              margin: 0,
              marginBottom: 'var(--space-lg)',
              fontSize: 'var(--text-body-lg)',
              color: 'var(--color-text-secondary)',
            }}
          >
            {allCaughtUp
              ? 'Come back later or pick up a new conversation. Grind Mode is here whenever you want extra practice.'
              : 'A short review now keeps these solid in long-term memory.'}
          </p>
        ) : null}
        <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
          {zeroState ? (
            <Link href="/onboarding" style={{ textDecoration: 'none' }}>
              <Button variant="primary">Pick a level and topics</Button>
            </Link>
          ) : (
            <>
              <Link href="/practice/srs" style={{ textDecoration: 'none' }}>
                <Button variant="primary" disabled={dueCount === 0}>
                  {dueCount > 0 ? 'Start daily review' : 'No reviews due'}
                </Button>
              </Link>
              <Link href="/practice/grind" style={{ textDecoration: 'none' }}>
                <Button variant="secondary">Open Grind Mode</Button>
              </Link>
              <Link href="/tutor" style={{ textDecoration: 'none' }}>
                <Button variant="ghost">Talk to the tutor</Button>
              </Link>
            </>
          )}
        </div>
      </Card>
    </main>
  );
};

export default DashboardPage;
