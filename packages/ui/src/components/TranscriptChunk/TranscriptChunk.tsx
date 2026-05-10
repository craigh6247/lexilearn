'use client';

import type { ReactNode } from 'react';

export interface TranscriptChunkProps {
  readonly speaker: 'tutor' | 'learner' | 'system';
  readonly chunks: readonly string[];
  readonly streaming?: boolean;
  readonly onPlayAudio?: () => void;
}

const speakerLabel: Record<TranscriptChunkProps['speaker'], string> = {
  tutor: 'Tutor',
  learner: 'You',
  system: 'System',
};

export const TranscriptChunk = ({
  speaker,
  chunks,
  streaming,
  onPlayAudio,
}: TranscriptChunkProps): ReactNode => (
  <article
    aria-label={`${speakerLabel[speaker]} message`}
    style={{
      backgroundColor: 'var(--color-bg-surface)',
      border: '1px solid var(--color-border-subtle)',
      borderRadius: 'var(--radius-md)',
      padding: 'var(--space-md)',
      boxShadow: 'var(--elev-1)',
      maxWidth: 'var(--max-width-prose)',
      opacity: streaming ? 0.85 : 1,
      transition: 'opacity var(--duration-fast) var(--easing-standard)',
    }}
  >
    <header
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 'var(--space-xs)',
      }}
    >
      <p
        style={{
          margin: 0,
          fontSize: 'var(--text-caption)',
          color: 'var(--color-text-secondary)',
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          fontWeight: 700,
        }}
      >
        {speakerLabel[speaker]}
      </p>
      {onPlayAudio ? (
        <button
          type="button"
          onClick={onPlayAudio}
          aria-label={`Play ${speakerLabel[speaker]} message audio`}
          style={{
            minWidth: 32,
            minHeight: 32,
            backgroundColor: 'transparent',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--color-primary)',
            fontSize: 'var(--text-body-lg)',
          }}
        >
          ▶
        </button>
      ) : null}
    </header>
    {chunks.map((chunk, i) => (
      <p
        // biome-ignore lint/suspicious/noArrayIndexKey: chunks are stable within a single render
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
  </article>
);
