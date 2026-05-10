/**
 * Pure state machine for the VoiceButton. Unit-tested. The component reads
 * `state` and emits `transition()` calls based on user input + adapter events.
 */

export type VoiceState = 'idle' | 'requesting' | 'listening' | 'processing' | 'error';

export type VoiceEvent =
  | { kind: 'press' }
  | { kind: 'micGranted' }
  | { kind: 'micDenied'; reason: string }
  | { kind: 'release' }
  | { kind: 'transcribed' }
  | { kind: 'reset' };

const TRANSITIONS: Record<VoiceState, Partial<Record<VoiceEvent['kind'], VoiceState>>> = {
  idle: { press: 'requesting' },
  requesting: { micGranted: 'listening', micDenied: 'error', release: 'idle' },
  listening: { release: 'processing', micDenied: 'error' },
  processing: { transcribed: 'idle', micDenied: 'error' },
  error: { reset: 'idle', press: 'requesting' },
};

export const transition = (state: VoiceState, event: VoiceEvent): VoiceState => {
  const next = TRANSITIONS[state][event.kind];
  return next ?? state;
};

export const initialVoiceState: VoiceState = 'idle';
