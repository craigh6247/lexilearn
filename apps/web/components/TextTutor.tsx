'use client';

import type { ContentPack, Exchange, KnowledgeItemCandidate } from '@lexilearn/content';
import { Button } from '@lexilearn/ui';
import { chunkResponse } from '@lexilearn/workers';
import { type FormEvent, useCallback, useState } from 'react';
import { useLlm } from '../app/providers/LlmProvider.tsx';
import { usePack } from '../app/providers/PackProvider.tsx';
import { localItemsStore } from '../lib/items-store.ts';
import { ExtractionConfirm } from './items/ExtractionConfirm.tsx';

interface DisplayChunk {
  readonly id: string;
  readonly speaker: 'tutor' | 'learner';
  readonly chunks: readonly string[];
}

const NEW_ITEMS_PER_TURN = 5;

export const TextTutor = () => {
  const { pack, packId } = usePack();
  const { adapter, status } = useLlm();
  const [topicTag] = useState<string>(pack.topicPacks[0]?.id ?? 'general');
  const [level] = useState<string>(pack.levelScale.labels[0] ?? 'A1');
  const [transcript, setTranscript] = useState<readonly DisplayChunk[]>([]);
  const [streamingText, setStreamingText] = useState<string>('');
  const [input, setInput] = useState<string>('');
  const [busy, setBusy] = useState<boolean>(false);
  const [pendingCandidates, setPendingCandidates] = useState<
    readonly KnowledgeItemCandidate[] | null
  >(null);
  const [extracting, setExtracting] = useState<boolean>(false);
  const [savedCount, setSavedCount] = useState<number | null>(null);

  const onEndSession = useCallback(async () => {
    if (!adapter || extracting || transcript.length === 0) return;
    setExtracting(true);
    const transcriptStr = transcript
      .flatMap((d) => d.chunks.map((c) => `${d.speaker === 'tutor' ? 'Tutor' : 'You'}: ${c}`))
      .join('\n');
    try {
      const items = await adapter.extractItems(pack as ContentPack, transcriptStr, level, topicTag);
      setPendingCandidates(items);
    } catch {
      // Extraction is best-effort; show empty list so the user can dismiss cleanly.
      setPendingCandidates([]);
    } finally {
      setExtracting(false);
    }
  }, [adapter, extracting, level, pack, topicTag, transcript]);

  const onConfirmCandidates = useCallback(
    (chosen: readonly KnowledgeItemCandidate[]) => {
      const created = localItemsStore.addMany(packId, chosen, 'auto');
      setSavedCount(created.length);
      setPendingCandidates(null);
    },
    [packId],
  );

  const onSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const trimmed = input.trim();
      if (!trimmed || !adapter || busy) return;
      setBusy(true);
      const learnerEntry: DisplayChunk = {
        id: `l-${Date.now()}`,
        speaker: 'learner',
        chunks: [trimmed],
      };
      setTranscript((prev) => [...prev, learnerEntry]);
      setInput('');
      const recentExchanges: readonly Exchange[] = [
        ...transcript.flatMap<Exchange>((d) =>
          d.chunks.map((c) => ({ speaker: d.speaker, text: c })),
        ),
        { speaker: 'learner', text: trimmed },
      ];
      try {
        let buffer = '';
        await adapter.generateTutorResponse(
          pack as ContentPack,
          {
            level,
            topicTag,
            nativeLanguage: 'English',
            recentExchanges,
            newItemsRemaining: NEW_ITEMS_PER_TURN,
          },
          trimmed,
          (delta: string) => {
            buffer += delta;
            setStreamingText(buffer);
          },
        );
        const tutorEntry: DisplayChunk = {
          id: `t-${Date.now()}`,
          speaker: 'tutor',
          chunks: chunkResponse(buffer),
        };
        setTranscript((prev) => [...prev, tutorEntry]);
        setStreamingText('');
      } finally {
        setBusy(false);
      }
    },
    [adapter, busy, input, level, pack, topicTag, transcript],
  );

  if (status !== 'ready') return null;

  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)', width: '100%' }}
    >
      <div
        aria-live="polite"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-md)',
          maxWidth: 'var(--max-width-prose)',
        }}
      >
        {transcript.map((entry) => (
          <TranscriptBlock key={entry.id} speaker={entry.speaker} chunks={entry.chunks} />
        ))}
        {streamingText ? (
          <TranscriptBlock speaker="tutor" chunks={chunkResponse(streamingText)} streaming />
        ) : null}
      </div>
      {pendingCandidates ? (
        <ExtractionConfirm
          candidates={pendingCandidates}
          onConfirm={onConfirmCandidates}
          onDismiss={() => setPendingCandidates(null)}
        />
      ) : null}

      {savedCount !== null && savedCount > 0 ? (
        <p
          style={{
            margin: 0,
            padding: 'var(--space-md)',
            backgroundColor: 'rgba(47, 133, 90, 0.12)',
            borderLeft: '4px solid var(--color-success)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--color-text-primary)',
            fontSize: 'var(--text-body)',
          }}
        >
          Saved {savedCount} item{savedCount === 1 ? '' : 's'} to your list.
        </p>
      ) : null}

      <form
        onSubmit={onSubmit}
        style={{ display: 'flex', gap: 'var(--space-sm)', maxWidth: 'var(--max-width-prose)' }}
      >
        <label htmlFor="tutor-input" style={{ position: 'absolute', left: -9999 }}>
          Your message to the tutor
        </label>
        <input
          id="tutor-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message…"
          disabled={busy}
          style={{
            flex: 1,
            minHeight: 48,
            padding: 'var(--space-sm) var(--space-md)',
            backgroundColor: 'var(--color-bg-sunken)',
            border: '2px solid var(--color-border-subtle)',
            borderRadius: 'var(--radius-md)',
            fontFamily: 'var(--font-default)',
            fontSize: 'var(--text-body-lg)',
            color: 'var(--color-text-primary)',
            letterSpacing: 'var(--tracking-body)',
          }}
        />
        <button
          type="submit"
          disabled={busy || input.trim().length === 0}
          style={{
            minHeight: 48,
            padding: 'var(--space-sm) var(--space-lg)',
            backgroundColor: 'var(--color-primary)',
            color: 'var(--color-text-on-primary)',
            border: 'none',
            borderRadius: 'var(--radius-md)',
            fontFamily: 'var(--font-default)',
            fontSize: 'var(--text-body)',
            fontWeight: 700,
            cursor: busy ? 'not-allowed' : 'pointer',
            opacity: busy || input.trim().length === 0 ? 0.5 : 1,
            transition: 'background-color var(--duration-fast) var(--easing-standard)',
          }}
        >
          Send
        </button>
      </form>
      {transcript.length > 0 && !pendingCandidates ? (
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="secondary" onClick={onEndSession} disabled={extracting}>
            {extracting ? 'Reviewing transcript…' : 'End session and review vocabulary'}
          </Button>
        </div>
      ) : null}
    </div>
  );
};

interface TranscriptBlockProps {
  readonly speaker: 'tutor' | 'learner';
  readonly chunks: readonly string[];
  readonly streaming?: boolean;
}

const TranscriptBlock = ({ speaker, chunks, streaming }: TranscriptBlockProps) => (
  <div
    style={{
      backgroundColor: 'var(--color-bg-surface)',
      border: '1px solid var(--color-border-subtle)',
      borderRadius: 'var(--radius-md)',
      padding: 'var(--space-md)',
      boxShadow: 'var(--elev-1)',
      opacity: streaming ? 0.85 : 1,
    }}
  >
    <p
      style={{
        margin: 0,
        marginBottom: 'var(--space-xs)',
        fontSize: 'var(--text-caption)',
        color: 'var(--color-text-secondary)',
        textTransform: 'uppercase',
        letterSpacing: '0.1em',
      }}
    >
      {speaker === 'tutor' ? 'Tutor' : 'You'}
    </p>
    {chunks.map((chunk, i) => (
      <p
        // biome-ignore lint/suspicious/noArrayIndexKey: chunk index is stable within a render
        key={i}
        style={{
          margin: 0,
          marginTop: i > 0 ? 'var(--space-md)' : 0,
          fontSize: 'var(--text-body-lg)',
          lineHeight: 'var(--line-body)',
          letterSpacing: 'var(--tracking-body)',
          color: 'var(--color-text-primary)',
        }}
      >
        {chunk}
      </p>
    ))}
  </div>
);
