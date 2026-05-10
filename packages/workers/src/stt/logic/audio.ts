/**
 * Audio utilities for the STT pipeline. Pure functions (no AudioContext access)
 * — the worker shell does the AudioContext decoding then hands the Float32Array
 * here. That keeps these unit-testable.
 */

const TARGET_SAMPLE_RATE = 16_000;

/** Mix down N channels of equal length to mono by averaging. */
export const downmixToMono = (channels: readonly Float32Array[]): Float32Array => {
  if (channels.length === 0) return new Float32Array(0);
  const first = channels[0];
  if (!first) return new Float32Array(0);
  if (channels.length === 1) return first;
  const length = first.length;
  const out = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    let sum = 0;
    for (let c = 0; c < channels.length; c++) {
      sum += channels[c]?.[i] ?? 0;
    }
    out[i] = sum / channels.length;
  }
  return out;
};

/**
 * Linear resample to 16 kHz. Whisper tolerates this — high-quality resampling
 * is overkill for speech recognition.
 */
export const resampleTo16k = (input: Float32Array, sourceRate: number): Float32Array => {
  if (sourceRate === TARGET_SAMPLE_RATE) return input;
  const ratio = sourceRate / TARGET_SAMPLE_RATE;
  const outLen = Math.floor(input.length / ratio);
  const out = new Float32Array(outLen);
  for (let i = 0; i < outLen; i++) {
    const srcIdx = i * ratio;
    const lo = Math.floor(srcIdx);
    const hi = Math.min(lo + 1, input.length - 1);
    const frac = srcIdx - lo;
    out[i] = (input[lo] ?? 0) * (1 - frac) + (input[hi] ?? 0) * frac;
  }
  return out;
};

/**
 * Trim leading and trailing silence below an RMS threshold. Helps Whisper avoid
 * producing empty/garbage transcripts on short utterances. Window in samples.
 */
export const vadTrim = (
  pcm: Float32Array,
  options: { threshold?: number; windowSamples?: number } = {},
): Float32Array => {
  const threshold = options.threshold ?? 0.01;
  const window = options.windowSamples ?? 320; // 20ms at 16kHz
  const isVoiced = (start: number): boolean => {
    let sumSq = 0;
    const end = Math.min(start + window, pcm.length);
    for (let i = start; i < end; i++) {
      const v = pcm[i] ?? 0;
      sumSq += v * v;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, end - start));
    return rms >= threshold;
  };
  let head = 0;
  while (head < pcm.length - window && !isVoiced(head)) head += window;
  let tail = pcm.length - window;
  while (tail > head && !isVoiced(tail)) tail -= window;
  if (tail <= head) return new Float32Array(0);
  return pcm.slice(head, tail + window);
};

export const TARGET_SAMPLE_RATE_HZ = TARGET_SAMPLE_RATE;
