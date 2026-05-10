export {
  createSttAdapter,
  type SttAdapter,
  type SttAdapterOptions,
  type SttTranscribeOptions,
} from './adapter.ts';
export { downmixToMono, resampleTo16k, vadTrim, TARGET_SAMPLE_RATE_HZ } from './logic/audio.ts';
export {
  cleanTranscript,
  isPhoneticMatch,
  phoneticSimilarity,
  PHONETIC_MATCH_THRESHOLD,
} from './logic/postprocess.ts';
