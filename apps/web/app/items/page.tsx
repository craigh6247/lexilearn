'use client';

import { Banner, Card } from '@lexilearn/ui';
import { useEffect, useMemo, useState } from 'react';
import { AddItemForm } from '../../components/items/AddItemForm.tsx';
import { ItemFilters, type ItemFiltersValue } from '../../components/items/ItemFilters.tsx';
import { ItemRow } from '../../components/items/ItemRow.tsx';
import { type LocalItem, localItemsStore } from '../../lib/items-store.ts';
import { isConvexLive } from '../providers/ConvexProvider.tsx';
import { usePack } from '../providers/PackProvider.tsx';

const ItemsPage = () => {
  const { pack, packId } = usePack();
  const [items, setItems] = useState<readonly LocalItem[]>([]);
  const [filters, setFilters] = useState<ItemFiltersValue>({});
  const live = isConvexLive();

  useEffect(() => {
    setItems(localItemsStore.list(packId));
  }, [packId]);

  const filtered = useMemo(() => {
    return items.filter((i) => {
      if (filters.topicTag && i.topicTag !== filters.topicTag) return false;
      if (filters.level && i.level !== filters.level) return false;
      return true;
    });
  }, [items, filters]);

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
      {!live ? (
        <Banner variant="info">
          Convex is not configured — items are stored locally in your browser. Run{' '}
          <code>bunx convex dev</code> and set <code>NEXT_PUBLIC_CONVEX_URL</code> to enable
          real-time sync, multi-device, and the SRS dashboard.
        </Banner>
      ) : null}
      <header>
        <h1
          style={{
            margin: 0,
            fontSize: 'var(--text-h1)',
            lineHeight: 'var(--line-heading)',
            letterSpacing: 'var(--tracking-heading)',
          }}
        >
          Your {pack.itemType === 'vocabulary' ? 'vocabulary' : 'concepts'}
        </h1>
        <p
          style={{
            marginTop: 'var(--space-sm)',
            marginBottom: 0,
            fontSize: 'var(--text-body)',
            color: 'var(--color-text-secondary)',
            maxWidth: 'var(--max-width-prose)',
          }}
        >
          {filtered.length} item{filtered.length === 1 ? '' : 's'} · pack{' '}
          <strong>{pack.displayName}</strong>
        </p>
      </header>

      <ItemFilters pack={pack} value={filters} onChange={setFilters} />

      <AddItemForm
        pack={pack}
        onAdd={(item) => {
          const created = localItemsStore.add(packId, item, 'manual');
          setItems((prev) => [created, ...prev]);
        }}
      />

      <Card>
        {filtered.length === 0 ? (
          <p style={{ margin: 0, color: 'var(--color-text-secondary)' }}>
            No items yet — talk to the tutor to extract vocabulary, or add one manually above.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {filtered.map((item) => (
              <ItemRow
                key={item.id}
                term={item.term}
                definition={item.definition}
                exampleUsage={item.exampleUsage}
                topicTag={item.topicTag}
                level={item.level}
                source={item.source}
                onRemove={() => {
                  localItemsStore.remove(item.id);
                  setItems((prev) => prev.filter((i) => i.id !== item.id));
                }}
              />
            ))}
          </div>
        )}
      </Card>
    </main>
  );
};

export default ItemsPage;
