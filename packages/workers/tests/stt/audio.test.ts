import { describe, expect, it } from 'bun:test';
import { downmixToMono, resampleTo16k, vadTrim } from '../../src/stt/logic/audio.ts';

const close = (got: Float32Array, expected: readonly number[]): void => {
  expect(got.length).toBe(expected.length);
  for (let i = 0; i < expected.length; i++) {
    expect(got[i] ?? Number.NaN).toBeCloseTo(expected[i] ?? 0, 3);
  }
};

describe('downmixToMono', () => {
  it('returns the only channel when given mono', () => {
    const mono = new Float32Array([0.1, 0.2, 0.3]);
    close(downmixToMono([mono]), [0.1, 0.2, 0.3]);
  });

  it('averages two channels', () => {
    const a = new Float32Array([1.0, 0.0, 0.5]);
    const b = new Float32Array([0.0, 1.0, 0.5]);
    close(downmixToMono([a, b]), [0.5, 0.5, 0.5]);
  });

  it('returns empty for empty input', () => {
    expect(downmixToMono([]).length).toBe(0);
  });
});

describe('resampleTo16k', () => {
  it('returns the input unchanged when source rate is already 16k', () => {
    const input = new Float32Array([0.1, 0.2, 0.3]);
    const out = resampleTo16k(input, 16_000);
    expect(out).toBe(input);
  });

  it('downsamples 48k to 16k by 1/3', () => {
    const input = new Float32Array(48_000); // 1 second at 48kHz
    for (let i = 0; i < input.length; i++) input[i] = Math.sin(i / 10);
    const out = resampleTo16k(input, 48_000);
    expect(out.length).toBe(16_000);
  });
});

describe('vadTrim', () => {
  it('strips leading and trailing silence', () => {
    const silent = new Float32Array(640);
    const voiced = new Float32Array(960).fill(0.5); // 3 windows of voice
    const trailing = new Float32Array(640);
    const combined = new Float32Array(silent.length + voiced.length + trailing.length);
    combined.set(silent, 0);
    combined.set(voiced, silent.length);
    combined.set(trailing, silent.length + voiced.length);
    const trimmed = vadTrim(combined);
    expect(trimmed.length).toBeGreaterThan(0);
    expect(trimmed.length).toBeLessThan(combined.length);
  });

  it('returns empty when input is entirely silent', () => {
    const silence = new Float32Array(3200);
    expect(vadTrim(silence).length).toBe(0);
  });
});
