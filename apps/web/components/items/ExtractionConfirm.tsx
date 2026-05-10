'use client';

import type { KnowledgeItemCandidate } from '@lexilearn/content';
import { Button } from '@lexilearn/ui';
import { type ReactNode, useState } from 'react';

export interface ExtractionConfirmProps {
  readonly candidates: readonly KnowledgeItemCandidate[];
  readonly onConfirm: (selected: readonly KnowledgeItemCandidate[]) => void;
  readonly onDismiss: () => void;
}

export const ExtractionConfirm = ({
  candidates,
  onConfirm,
  onDismiss,
}: ExtractionConfirmProps): ReactNode => {
  const [selected, setSelected] = useState<readonly boolean[]>(() => candidates.map(() => true));
  const [edited, setEdited] = useState<readonly KnowledgeItemCandidate[]>(candidates);

  const update = (index: number, patch: Partial<KnowledgeItemCandidate>): void => {
    setEdited((prev) =>
      prev.map((item, i) =>
        i === index ? ({ ...item, ...patch } as KnowledgeItemCandidate) : item,
      ),
    );
  };

  const toggle = (index: number): void => {
    setSelected((prev) => prev.map((v, i) => (i === index ? !v : v)));
  };

  const submit = (): void => {
    const chosen = edited.filter((_, i) => selected[i]);
    onConfirm(chosen);
  };

  if (candidates.length === 0) {
    return (
      <div
        style={{
          padding: 'var(--space-lg)',
          backgroundColor: 'var(--color-bg-elevated)',
          borderRadius: 'var(--radius-lg)',
          textAlign: 'center',
          color: 'var(--color-text-secondary)',
        }}
      >
        No new items detected from this session.{' '}
        <button
          type="button"
          onClick={onDismiss}
          style={{
            backgroundColor: 'transparent',
            color: 'var(--color-primary)',
            border: 'none',
            cursor: 'pointer',
            textDecoration: 'underline',
          }}
        >
          Close
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-md)',
        padding: 'var(--space-lg)',
        backgroundColor: 'var(--color-bg-surface)',
        border: '1px solid var(--color-border-subtle)',
        borderRadius: 'var(--radius-lg)',
      }}
    >
      <h3
        style={{
          margin: 0,
          fontSize: 'var(--text-h3)',
          lineHeight: 'var(--line-heading)',
        }}
      >
        Add to your list?
      </h3>
      <p
        style={{
          margin: 0,
          fontSize: 'var(--text-body)',
          color: 'var(--color-text-secondary)',
        }}
      >
        Edit anything that needs fixing, untick what you don't want, then save.
      </p>
      <ul
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-sm)',
          listStyle: 'none',
          padding: 0,
          margin: 0,
        }}
      >
        {edited.map((item, i) => (
          <li
            // biome-ignore lint/suspicious/noArrayIndexKey: candidates are stable within this render
            key={i}
            style={{
              display: 'grid',
              gridTemplateColumns: 'auto 1fr',
              gap: 'var(--space-sm)',
              padding: 'var(--space-md)',
              backgroundColor: selected[i] ? 'var(--color-bg-elevated)' : 'var(--color-bg-sunken)',
              borderRadius: 'var(--radius-md)',
              opacity: selected[i] ? 1 : 0.6,
            }}
          >
            <input
              type="checkbox"
              aria-label={`Include ${item.term}`}
              checked={selected[i] ?? false}
              onChange={() => toggle(i)}
              style={{ marginTop: 4 }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
              <input
                type="text"
                aria-label="Term"
                value={item.term}
                onChange={(e) => update(i, { term: e.currentTarget.value })}
                style={{
                  fontSize: 'var(--text-body-lg)',
                  fontWeight: 700,
                  border: '1px solid var(--color-border-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  padding: 'var(--space-2xs) var(--space-xs)',
                  fontFamily: 'var(--font-default)',
                  backgroundColor: 'var(--color-bg-surface)',
                }}
              />
              <input
                type="text"
                aria-label="Definition"
                value={item.definition}
                onChange={(e) => update(i, { definition: e.currentTarget.value })}
                style={{
                  fontSize: 'var(--text-body)',
                  border: '1px solid var(--color-border-subtle)',
                  borderRadius: 'var(--radius-sm)',
                  padding: 'var(--space-2xs) var(--space-xs)',
                  fontFamily: 'var(--font-default)',
                  backgroundColor: 'var(--color-bg-surface)',
                }}
              />
              <span style={{ fontSize: 'var(--text-caption)', color: 'var(--color-text-muted)' }}>
                {item.exampleUsage}
              </span>
            </div>
          </li>
        ))}
      </ul>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-sm)' }}>
        <Button variant="ghost" onClick={onDismiss}>
          Discard
        </Button>
        <Button variant="primary" onClick={submit}>
          Add {selected.filter(Boolean).length} item
          {selected.filter(Boolean).length === 1 ? '' : 's'}
        </Button>
      </div>
    </div>
  );
};
