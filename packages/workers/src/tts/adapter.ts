import type { ContentPack } from '@lexilearn/content';
import { type VoiceSelection, selectVoice } from './logic/voice-selection.ts';

/**
 * v1.0 TTS adapter — uses the browser's SpeechSynthesis API for both Spanish
 * (locked by OQ-4) and English. Runs on the main thread (no worker needed for
 * a browser-native API). Kokoro via Transformers.js deferred to V1.1.
 */

export interface TtsAdapter {
  /** Speak text immediately. Resolves when playback completes (or aborts). */
  speak(text: string, pack: ContentPack): Promise<void>;
  /** Cancel any in-flight playback. */
  cancel(): void;
  /** Whether SpeechSynthesis is available (e.g. not in jsdom / Node). */
  readonly available: boolean;
  /** Computed voice routing for the given pack — exposed for UI display. */
  selectVoice(pack: ContentPack): VoiceSelection;
}

const findVoice = (lang: string): SpeechSynthesisVoice | undefined => {
  const voices = window.speechSynthesis.getVoices();
  // Exact lang match preferred, then prefix match.
  return (
    voices.find((v) => v.lang === lang) ??
    voices.find((v) => v.lang.startsWith(`${lang.split('-')[0]}-`))
  );
};

const waitForVoices = async (timeoutMs = 1500): Promise<void> => {
  if (window.speechSynthesis.getVoices().length > 0) return;
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(), timeoutMs);
    const onChange = () => {
      clearTimeout(timer);
      window.speechSynthesis.removeEventListener('voiceschanged', onChange);
      resolve();
    };
    window.speechSynthesis.addEventListener('voiceschanged', onChange);
  });
};

export const createTtsAdapter = (): TtsAdapter => {
  const available =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    'SpeechSynthesisUtterance' in window;

  return {
    available,
    selectVoice,
    cancel: () => {
      if (available) window.speechSynthesis.cancel();
    },
    speak: async (text, pack) => {
      if (!available) return;
      const trimmed = text.trim();
      if (!trimmed) return;
      const choice = selectVoice(pack);
      await waitForVoices();
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(trimmed);
      utterance.lang = choice.engine === 'speech-synthesis' ? choice.voiceId : 'en-US';
      const voice = findVoice(utterance.lang);
      if (voice) utterance.voice = voice;
      utterance.rate = 0.95;
      utterance.pitch = 1;
      await new Promise<void>((resolve) => {
        utterance.onend = () => resolve();
        utterance.onerror = () => resolve();
        window.speechSynthesis.speak(utterance);
      });
    },
  };
};
