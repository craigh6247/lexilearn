import { describe, expect, it } from 'bun:test';
import {
  type VoiceState,
  initialVoiceState,
  transition,
} from '../src/components/VoiceButton/voice-controller.ts';

describe('voice-controller', () => {
  it('starts idle', () => {
    expect(initialVoiceState).toBe('idle');
  });

  it('press from idle → requesting', () => {
    expect(transition('idle', { kind: 'press' })).toBe('requesting');
  });

  it('micGranted from requesting → listening', () => {
    expect(transition('requesting', { kind: 'micGranted' })).toBe('listening');
  });

  it('release from listening → processing', () => {
    expect(transition('listening', { kind: 'release' })).toBe('processing');
  });

  it('transcribed from processing → idle', () => {
    expect(transition('processing', { kind: 'transcribed' })).toBe('idle');
  });

  it('micDenied from any active state → error', () => {
    const states: readonly VoiceState[] = ['requesting', 'listening', 'processing'];
    for (const s of states) {
      expect(transition(s, { kind: 'micDenied', reason: 'blocked' })).toBe('error');
    }
  });

  it('reset from error → idle', () => {
    expect(transition('error', { kind: 'reset' })).toBe('idle');
  });

  it('press from error → requesting (allows retry)', () => {
    expect(transition('error', { kind: 'press' })).toBe('requesting');
  });

  it('ignores unknown transitions (returns same state)', () => {
    expect(transition('idle', { kind: 'transcribed' })).toBe('idle');
    expect(transition('listening', { kind: 'micGranted' })).toBe('listening');
  });
});
