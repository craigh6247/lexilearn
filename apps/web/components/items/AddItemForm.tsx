'use client';

import type { ContentPack } from '@lexilearn/content';
import { Button, TextInput } from '@lexilearn/ui';
import { type FormEvent, type ReactNode, useState } from 'react';

export interface AddItemFormProps {
  readonly pack: ContentPack;
  readonly onAdd: (item: {
    term: string;
    definition: string;
    exampleUsage: string;
    topicTag: string;
    level: string;
  }) => void;
}

export const AddItemForm = ({ pack, onAdd }: AddItemFormProps): ReactNode => {
  const [term, setTerm] = useState('');
  const [definition, setDefinition] = useState('');
  const [exampleUsage, setExampleUsage] = useState('');
  const [topicTag, setTopicTag] = useState(pack.topicPacks[0]?.id ?? 'general');
  const [level, setLevel] = useState(pack.levelScale.labels[0] ?? '');

  const submit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    if (!term.trim() || !definition.trim()) return;
    onAdd({
      term: term.trim(),
      definition: definition.trim(),
      exampleUsage: exampleUsage.trim(),
      topicTag,
      level,
    });
    setTerm('');
    setDefinition('');
    setExampleUsage('');
  };

  return (
    <form
      onSubmit={submit}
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
        Add an item manually
      </h3>
      <TextInput
        id="item-term"
        label="Term"
        value={term}
        onChange={(e) => setTerm(e.currentTarget.value)}
        required
      />
      <TextInput
        id="item-definition"
        label="Definition"
        value={definition}
        onChange={(e) => setDefinition(e.currentTarget.value)}
        required
      />
      <TextInput
        id="item-example"
        label="Example sentence (optional)"
        value={exampleUsage}
        onChange={(e) => setExampleUsage(e.currentTarget.value)}
      />
      <div style={{ display: 'flex', gap: 'var(--space-md)', flexWrap: 'wrap' }}>
        <label
          style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)', flex: 1 }}
        >
          <span style={{ fontSize: 'var(--text-caption)', fontWeight: 700 }}>Topic</span>
          <select
            aria-label="New item topic"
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
            {pack.topicPacks.map((t) => (
              <option key={t.id} value={t.id}>
                {t.displayName}
              </option>
            ))}
          </select>
        </label>
        <label
          style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)', flex: 1 }}
        >
          <span style={{ fontSize: 'var(--text-caption)', fontWeight: 700 }}>Level</span>
          <select
            aria-label="New item level"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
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
            {pack.levelScale.labels.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button variant="primary" type="submit">
          Add to list
        </Button>
      </div>
    </form>
  );
};
