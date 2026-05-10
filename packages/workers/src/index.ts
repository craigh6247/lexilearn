/**
 * Public surface — main entry. The heavy adapters (LLM, STT) are NOT re-exported
 * here so they don't pull WebLLM / Transformers.js into a consumer's main bundle
 * by accident. Import them via the subpath entries when needed:
 *
 *   import { createLlmAdapter } from '@lexilearn/workers/llm';
 *   import { createSttAdapter } from '@lexilearn/workers/stt';
 *
 * Lightweight pure utilities (capability detection, prompt construction,
 * chunking, fuzzy matching, voice selection, TTS via SpeechSynthesis) are
 * re-exported from their leaf modules — never via the package subpath barrel —
 * so the static import chain never reaches an adapter.ts.
 */
export { detectBackend } from './capability.ts';
export type {
  Backend,
  LlmInbound,
  LlmOutbound,
  ProgressReport,
  SttInbound,
  SttOutbound,
} from './messages.ts';

// LLM — pure utilities only (no adapter, no worker).
export {
  buildBenchmarkPrompt,
  buildExtractionPrompt,
  buildTutorPrompt,
  type ChatMessage,
} from './llm/logic/prompts.ts';
export { parseBenchmarkResponse, parseExtractionResponse } from './llm/logic/parse.ts';
export { chunkResponse } from './llm/logic/chunking.ts';
export type { LlmAdapter, LlmAdapterOptions } from './llm/adapter.ts';

// STT — pure utilities only (no adapter, no worker).
export {
  PHONETIC_MATCH_THRESHOLD,
  cleanTranscript,
  isPhoneticMatch,
  phoneticSimilarity,
} from './stt/logic/postprocess.ts';
export type { SttAdapter, SttAdapterOptions, SttTranscribeOptions } from './stt/adapter.ts';

// TTS — uses SpeechSynthesis (no model download), safe to ship in main bundle.
export {
  createTtsAdapter,
  selectVoice,
  type TtsAdapter,
  type TtsEngine,
  type VoiceSelection,
} from './tts/index.ts';
