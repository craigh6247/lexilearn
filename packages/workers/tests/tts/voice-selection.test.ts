import { describe, expect, it } from 'bun:test';
import { domainCompsci, langSpanish } from '@lexilearn/content';
import { selectVoice } from '../../src/tts/logic/voice-selection.ts';

describe('selectVoice', () => {
  it('routes the Spanish pack to SpeechSynthesis es-ES (OQ-4)', () => {
    const v = selectVoice(langSpanish);
    expect(v.engine).toBe('speech-synthesis');
    expect(v.voiceId).toBe('es-ES');
  });

  it('routes the compsci pack to Kokoro English (no ttsVoiceId set)', () => {
    const v = selectVoice(domainCompsci);
    expect(v.engine).toBe('kokoro');
    expect(v.voiceId).toBe('af_bella');
  });

  it('detects a BCP-47 lang code as SpeechSynthesis', () => {
    const fakePack = { ...langSpanish, ttsVoiceId: 'fr-FR' };
    expect(selectVoice(fakePack).engine).toBe('speech-synthesis');
  });

  it('routes a bare voice id to Kokoro', () => {
    const fakePack = { ...langSpanish, ttsVoiceId: 'af_sarah' };
    const v = selectVoice(fakePack);
    expect(v.engine).toBe('kokoro');
    expect(v.voiceId).toBe('af_sarah');
  });
});
