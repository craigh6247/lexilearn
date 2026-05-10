'use client';

import type { ReactNode } from 'react';

export interface TranscriptChunkProps {
  readonly speaker: 'tutor' | 'learner' | 'system';
  readonly chunks: readonly string[];
  readonly streaming?: boolean;
  readonly onPlayAudio?: () => void;
  /**
   * Force horizontal alignment. Defaults: learner → right, tutor/system → left.
   */
  readonly align?: 'left' | 'right';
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
  align,
}: TranscriptChunkProps): ReactNode => {
  const isLearner = speaker === 'learner';
  const horizontalAlign = align ?? (isLearner ? 'right' : 'left');
  const bubbleBg = isLearner ? 'var(--color-primary)' : 'var(--color-bg-elevated)';
  const textColor = isLearner ? 'var(--color-text-on-primary)' : 'var(--color-text-primary)';
  const labelColor = isLearner ? 'rgba(255,255,255,0.75)' : 'var(--color-text-secondary)';

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: horizontalAlign === 'right' ? 'flex-end' : 'flex-start',
        width: '100%',
      }}
    >
      <article
        aria-label={`${speakerLabel[speaker]} message`}
        style={{
          display: 'inline-flex',
          flexDirection: 'column',
          gap: 'var(--space-xs)',
          maxWidth: 'min(80%, var(--max-width-prose))',
          padding: 'var(--space-sm) var(--space-md)',
          backgroundColor: bubbleBg,
          color: textColor,
          borderRadius: 'var(--radius-lg)',
          // Asymmetric tail — classic chat bubble shape
          borderBottomRightRadius: isLearner ? 'var(--radius-sm)' : 'var(--radius-lg)',
          borderBottomLeftRadius: isLearner ? 'var(--radius-lg)' : 'var(--radius-sm)',
          boxShadow: 'var(--elev-1)',
          opacity: streaming ? 0.85 : 1,
          transition: 'opacity var(--duration-fast) var(--easing-standard)',
        }}
      >
        {chunks.map((chunk, i) => (
          <p
            // biome-ignore lint/suspicious/noArrayIndexKey: chunks are stable within a single render
            key={i}
            style={{
              margin: 0,
              fontSize: 'var(--text-body-lg)',
              lineHeight: 'var(--line-body)',
              letterSpacing: 'var(--tracking-body)',
              color: textColor,
            }}
          >
            {chunk}
          </p>
        ))}
        <div
          style={{
            display: 'flex',
            justifyContent: isLearner ? 'flex-end' : 'space-between',
            alignItems: 'center',
            gap: 'var(--space-sm)',
            marginTop: 'var(--space-2xs)',
          }}
        >
          {!isLearner && onPlayAudio ? (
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
                fontSize: 'var(--text-body)',
                padding: 0,
              }}
            >
              ▶
            </button>
          ) : (
            <span aria-hidden="true" />
          )}
          <span
            style={{
              fontSize: 'var(--text-caption)',
              color: labelColor,
              textTransform: 'lowercase',
              letterSpacing: '0.05em',
            }}
          >
            {speakerLabel[speaker]}
          </span>
        </div>
      </article>
    </div>
  );
};
