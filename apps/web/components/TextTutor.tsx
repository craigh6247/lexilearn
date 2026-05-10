'use client';

import type { ContentPack, Exchange, KnowledgeItemCandidate } from '@lexilearn/content';
import { Button, TranscriptChunk } from '@lexilearn/ui';
import { chunkResponse } from '@lexilearn/workers';
import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { useLlm } from '../app/providers/LlmProvider.tsx';
import { usePack } from '../app/providers/PackProvider.tsx';
import { localItemsStore } from '../lib/items-store.ts';
import { ExtractionConfirm } from './items/ExtractionConfirm.tsx';

interface DisplayBlock {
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
  const [transcript, setTranscript] = useState<readonly DisplayBlock[]>([]);
  const [streamingText, setStreamingText] = useState<string>('');
  const [input, setInput] = useState<string>('');
  const [busy, setBusy] = useState<boolean>(false);
  const [pendingCandidates, setPendingCandidates] = useState<
    readonly KnowledgeItemCandidate[] | null
  >(null);
  const [extracting, setExtracting] = useState<boolean>(false);
  const [savedCount, setSavedCount] = useState<number | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  // Auto-scroll to bottom whenever a new turn lands or a streaming chunk grows.
  // Reading the values inside the effect makes the dep dependency explicit so
  // the lint's exhaustive-deps rule doesn't strip them.
  useEffect(() => {
    const node = scrollRef.current;
    const _trigger = transcript.length + streamingText.length;
    if (!node || _trigger < 0) return;
    node.scrollTo({ top: node.scrollHeight, behavior: 'smooth' });
  }, [transcript, streamingText]);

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
      const learnerEntry: DisplayBlock = {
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
        const tutorEntry: DisplayBlock = {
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

  const showEmpty = transcript.length === 0 && !streamingText;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        // The chat fills the available vertical space below the page header
        // so the input pins to the bottom and the transcript scrolls inside.
        height: 'min(75vh, 720px)',
        width: '100%',
        backgroundColor: 'var(--color-bg-surface)',
        border: '1px solid var(--color-border-subtle)',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        boxShadow: 'var(--elev-1)',
      }}
    >
      <div
        ref={scrollRef}
        aria-live="polite"
        aria-label="Conversation transcript"
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: 'var(--space-lg)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-md)',
        }}
      >
        {showEmpty ? (
          <div
            style={{
              margin: 'auto',
              maxWidth: '40ch',
              textAlign: 'center',
              color: 'var(--color-text-secondary)',
              fontSize: 'var(--text-body)',
            }}
          >
            Say hi to your tutor. Try "hola" or ask what you'd like to learn first.
          </div>
        ) : null}

        {transcript.map((entry) => (
          <TranscriptChunk key={entry.id} speaker={entry.speaker} chunks={entry.chunks} />
        ))}
        {streamingText ? (
          <TranscriptChunk speaker="tutor" chunks={chunkResponse(streamingText)} streaming />
        ) : null}
        {busy && !streamingText ? (
          <div
            style={{
              alignSelf: 'flex-start',
              padding: 'var(--space-sm) var(--space-md)',
              backgroundColor: 'var(--color-bg-elevated)',
              borderRadius: 'var(--radius-lg)',
              borderBottomLeftRadius: 'var(--radius-sm)',
              color: 'var(--color-text-secondary)',
              fontSize: 'var(--text-body)',
              fontStyle: 'normal',
            }}
          >
            …
          </div>
        ) : null}
      </div>

      {pendingCandidates ? (
        <div
          style={{ padding: 'var(--space-md)', borderTop: '1px solid var(--color-border-subtle)' }}
        >
          <ExtractionConfirm
            candidates={pendingCandidates}
            onConfirm={onConfirmCandidates}
            onDismiss={() => setPendingCandidates(null)}
          />
        </div>
      ) : null}

      {savedCount !== null && savedCount > 0 ? (
        <p
          style={{
            margin: 0,
            padding: 'var(--space-sm) var(--space-lg)',
            backgroundColor: 'rgba(47, 133, 90, 0.12)',
            borderTop: '1px solid var(--color-success)',
            color: 'var(--color-text-primary)',
            fontSize: 'var(--text-body)',
          }}
        >
          Saved {savedCount} item{savedCount === 1 ? '' : 's'} to your list.
        </p>
      ) : null}

      <form
        onSubmit={onSubmit}
        style={{
          display: 'flex',
          gap: 'var(--space-sm)',
          padding: 'var(--space-md)',
          borderTop: '1px solid var(--color-border-subtle)',
          backgroundColor: 'var(--color-bg-elevated)',
          alignItems: 'center',
        }}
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
          autoComplete="off"
          style={{
            flex: 1,
            minHeight: 48,
            padding: 'var(--space-sm) var(--space-md)',
            backgroundColor: 'var(--color-bg-surface)',
            border: '2px solid var(--color-border-subtle)',
            borderRadius: 'var(--radius-pill)',
            fontFamily: 'var(--font-default)',
            fontSize: 'var(--text-body-lg)',
            color: 'var(--color-text-primary)',
            letterSpacing: 'var(--tracking-body)',
          }}
        />
        <button
          type="submit"
          disabled={busy || input.trim().length === 0}
          aria-label="Send message"
          style={{
            minWidth: 96,
            minHeight: 48,
            padding: 'var(--space-sm) var(--space-lg)',
            backgroundColor: 'var(--color-primary)',
            color: 'var(--color-text-on-primary)',
            border: 'none',
            borderRadius: 'var(--radius-pill)',
            fontFamily: 'var(--font-default)',
            fontSize: 'var(--text-body)',
            fontWeight: 700,
            cursor: busy || input.trim().length === 0 ? 'not-allowed' : 'pointer',
            opacity: busy || input.trim().length === 0 ? 0.5 : 1,
            transition: 'background-color var(--duration-fast) var(--easing-standard)',
          }}
        >
          Send
        </button>
      </form>

      {transcript.length > 0 && !pendingCandidates ? (
        <div
          style={{
            padding: 'var(--space-sm) var(--space-md)',
            borderTop: '1px solid var(--color-border-subtle)',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <Button variant="ghost" onClick={onEndSession} disabled={extracting}>
            {extracting ? 'Reviewing transcript…' : 'End session and review vocabulary'}
          </Button>
        </div>
      ) : null}
    </div>
  );
};
