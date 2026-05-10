'use client';

import type { ReactNode } from 'react';
import type { VoiceState } from './voice-controller.ts';

export interface VoiceButtonProps {
  readonly state: VoiceState;
  readonly disabled?: boolean;
  readonly label?: string;
  readonly onPointerDown?: () => void;
  readonly onPointerUp?: () => void;
  readonly errorMessage?: string;
}

const stateLabel: Record<VoiceState, string> = {
  idle: 'Hold to talk',
  requesting: 'Asking for microphone…',
  listening: 'Listening — release when done',
  processing: 'Transcribing…',
  error: 'Microphone unavailable — tap to retry',
};

const backgroundForState = (state: VoiceState): string => {
  if (state === 'listening') return 'var(--color-voice-active)';
  if (state === 'processing') return 'var(--color-voice-active)';
  if (state === 'error') return 'var(--color-warning)';
  return 'var(--color-bg-surface)';
};

const colorForState = (state: VoiceState): string =>
  state === 'idle' || state === 'requesting'
    ? 'var(--color-text-primary)'
    : 'var(--color-text-on-primary)';

export const VoiceButton = ({
  state,
  disabled,
  label,
  onPointerDown,
  onPointerUp,
  errorMessage,
}: VoiceButtonProps): ReactNode => {
  const announce = label ?? stateLabel[state];
  const breathing = state === 'listening';
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 'var(--space-sm)',
      }}
    >
      <button
        type="button"
        aria-label={announce}
        aria-pressed={state === 'listening'}
        disabled={disabled || state === 'processing'}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        style={{
          width: 96,
          height: 96,
          borderRadius: 'var(--radius-pill)',
          border: '2px solid var(--color-border-strong)',
          backgroundColor: backgroundForState(state),
          color: colorForState(state),
          cursor: disabled || state === 'processing' ? 'not-allowed' : 'pointer',
          fontFamily: 'var(--font-default)',
          fontSize: 'var(--text-h3)',
          fontWeight: 700,
          boxShadow: 'var(--elev-1)',
          opacity: breathing ? 0.92 : 1,
          transition:
            'background-color var(--duration-base) var(--easing-standard), opacity var(--duration-slow) var(--easing-standard)',
        }}
      >
        <span aria-hidden="true">🎙</span>
      </button>
      <p
        style={{
          margin: 0,
          fontSize: 'var(--text-caption)',
          color: state === 'error' ? 'var(--color-danger)' : 'var(--color-text-secondary)',
          textAlign: 'center',
          minHeight: 'calc(var(--text-caption) * 1.5)',
        }}
      >
        {state === 'error' && errorMessage ? errorMessage : announce}
      </p>
    </div>
  );
};
