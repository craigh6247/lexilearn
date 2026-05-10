import { describe, expect, it } from 'bun:test';
import { langSpanish } from '@lexilearn/content';

/**
 * Regression — the worker contract requires every pack we send via postMessage
 * to be structured-clonable. The Spanish pack ships `phonicsRules.syllabify`
 * (a function) which the structured-clone algorithm refuses. The adapter
 * round-trips through JSON before posting; this test pins that the result is
 * (a) clonable and (b) preserves every field the worker needs.
 */
describe('pack postMessage clonability', () => {
  it('langSpanish.phonicsRules has a function (the bug source)', () => {
    expect(typeof langSpanish.phonicsRules?.syllabify).toBe('function');
  });

  it('raw langSpanish is NOT structured-clonable (proves the test is meaningful)', () => {
    expect(() => structuredClone(langSpanish)).toThrow(/clone/i);
  });

  it('JSON round-trip strips functions and is structured-clonable', () => {
    const stripped = JSON.parse(JSON.stringify(langSpanish));
    expect(() => structuredClone(stripped)).not.toThrow();
  });

  it('JSON round-trip preserves every field the worker actually reads', () => {
    const stripped = JSON.parse(JSON.stringify(langSpanish));
    expect(stripped.id).toBe(langSpanish.id);
    expect(stripped.tutorSystemPrompt).toBe(langSpanish.tutorSystemPrompt);
    expect(stripped.benchmarkPrompt).toBe(langSpanish.benchmarkPrompt);
    expect(stripped.extractionPrompt).toBe(langSpanish.extractionPrompt);
    expect(stripped.levelScale.labels).toEqual(langSpanish.levelScale.labels);
    expect(stripped.topicPacks.length).toBe(langSpanish.topicPacks.length);
    expect(stripped.sttLanguageHint).toBe(langSpanish.sttLanguageHint);
    expect(stripped.ttsVoiceId).toBe(langSpanish.ttsVoiceId);
    // phonicsRules is the casualty — that's intended; it's main-thread-only.
    expect(stripped.phonicsRules?.syllabify).toBeUndefined();
  });
});
