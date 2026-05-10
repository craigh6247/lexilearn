'use client';

import { Button, Card } from '@lexilearn/ui';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { FlashcardSession } from '../../../components/practice/FlashcardSession.tsx';
import { type LocalItem, localItemsStore } from '../../../lib/items-store.ts';
import { usePack } from '../../providers/PackProvider.tsx';

const shuffle = <T,>(input: readonly T[]): T[] => {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j] as T, arr[i] as T];
  }
  return arr;
};

const GrindPage = () => {
  const { pack, packId } = usePack();
  const [items, setItems] = useState<readonly LocalItem[]>([]);
  const [topicTag, setTopicTag] = useState<string>('');
  const [running, setRunning] = useState(false);

  useEffect(() => {
    setItems(localItemsStore.list(packId));
  }, [packId]);

  const filtered = topicTag ? items.filter((i) => i.topicTag === topicTag) : items;
  const queue = running ? shuffle(filtered) : [];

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
          Grind Mode
        </h1>
        <p
          style={{
            marginTop: 'var(--space-sm)',
            marginBottom: 0,
            fontSize: 'var(--text-body)',
            color: 'var(--color-text-secondary)',
          }}
        >
          Drill a set back-to-back. Score and streak track your run; SRS schedule is not affected.
        </p>
      </header>

      {!running ? (
        <Card>
          {items.length === 0 ? (
            <>
              <p style={{ margin: 0, color: 'var(--color-text-secondary)' }}>
                You don't have any items yet. Add some first.
              </p>
              <div style={{ marginTop: 'var(--space-md)' }}>
                <Link href="/tutor" style={{ textDecoration: 'none' }}>
                  <Button variant="primary">Talk to the tutor</Button>
                </Link>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                <span style={{ fontSize: 'var(--text-caption)', fontWeight: 700 }}>
                  Restrict to topic (optional)
                </span>
                <select
                  aria-label="Restrict to topic"
                  value={topicTag}
                  onChange={(e) => setTopicTag(e.target.value)}
                  style={{
                    minHeight: 48,
                    padding: 'var(--space-xs) var(--space-md)',
                    borderRadius: 'var(--radius-md)',
                    border: '2px solid var(--color-border-subtle)',
                    backgroundColor: 'var(--color-bg-surface)',
                    fontFamily: 'var(--font-default)',
                    fontSize: 'var(--text-body)',
                  }}
                >
                  <option value="">All topics ({items.length} items)</option>
                  {pack.topicPacks.map((t) => {
                    const count = items.filter((i) => i.topicTag === t.id).length;
                    return (
                      <option key={t.id} value={t.id}>
                        {t.displayName} ({count})
                      </option>
                    );
                  })}
                </select>
              </label>
              <Button
                variant="primary"
                onClick={() => setRunning(true)}
                disabled={filtered.length === 0}
              >
                Start grind ({filtered.length} item{filtered.length === 1 ? '' : 's'})
              </Button>
            </div>
          )}
        </Card>
      ) : (
        <FlashcardSession
          queue={queue}
          pack={pack}
          showScore
          onRate={() => {
            // Grind Mode does NOT update SRS schedule — purely a drilling session.
          }}
          onComplete={() => setRunning(false)}
        />
      )}
    </main>
  );
};

export default GrindPage;
