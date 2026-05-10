import type { ContentPack } from '@lexilearn/content';

/**
 * Decide whether a pack should use a Transformers.js TTS model (Kokoro for
 * English) or fall back to the browser's SpeechSynthesis API. OQ-4 is locked
 * to SpeechSynthesis for Spanish (no production-quality ONNX Spanish model
 * exists for Transformers.js as of May 2026).
 */

export type TtsEngine = 'kokoro' | 'speech-synthesis';

export interface VoiceSelection {
  readonly engine: TtsEngine;
  /** Kokoro voice id (e.g. 'af_bella') OR a BCP-47 lang code for SpeechSynthesis. */
  readonly voiceId: string;
}

const KOKORO_DEFAULT_ENGLISH = 'af_bella';

export const selectVoice = (pack: ContentPack): VoiceSelection => {
  const declared = pack.ttsVoiceId ?? '';
  // Heuristic: BCP-47 codes look like 'es-ES', 'fr-FR' (XX-XX). Any such value
  // routes to SpeechSynthesis. Bare voice ids ('af_bella') route to Kokoro.
  if (/^[a-z]{2}(-[A-Z]{2})?$/.test(declared)) {
    return { engine: 'speech-synthesis', voiceId: declared };
  }
  if (declared) {
    return { engine: 'kokoro', voiceId: declared };
  }
  // No declared voice — default to Kokoro English (the v1.0 baseline for
  // domain packs without a language preference).
  return { engine: 'kokoro', voiceId: KOKORO_DEFAULT_ENGLISH };
};
