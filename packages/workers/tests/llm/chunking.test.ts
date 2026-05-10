import { describe, expect, it } from 'bun:test';
import { chunkResponse } from '../../src/llm/logic/chunking.ts';

describe('chunkResponse (FR-AX-04)', () => {
  it('returns a single chunk when text is short', () => {
    const out = chunkResponse('Hola, ¿cómo estás?');
    expect(out).toEqual(['Hola, ¿cómo estás?']);
  });

  it('preserves blank-line-separated blocks as separate chunks', () => {
    const out = chunkResponse('First sentence.\n\nSecond sentence.');
    expect(out).toEqual(['First sentence.', 'Second sentence.']);
  });

  it('caps each chunk at no more than 2 sentences', () => {
    const out = chunkResponse('One. Two. Three. Four. Five.');
    for (const chunk of out) {
      const sentenceCount = (chunk.match(/[.!?]/g) ?? []).length;
      expect(sentenceCount).toBeLessThanOrEqual(2);
    }
  });

  it('caps each chunk at no more than 30 words', () => {
    const sentence = `${Array.from({ length: 12 }, () => 'word').join(' ')}.`;
    const long = `${sentence} ${sentence} ${sentence}`;
    const out = chunkResponse(long);
    for (const chunk of out) {
      expect(chunk.split(/\s+/).length).toBeLessThanOrEqual(30);
    }
  });

  it('splits a single oversize sentence on a soft word boundary', () => {
    const sentence = `${Array.from({ length: 60 }, () => 'word').join(' ')}.`;
    const out = chunkResponse(sentence);
    expect(out.length).toBeGreaterThan(1);
    for (const chunk of out) {
      expect(chunk.split(/\s+/).length).toBeLessThanOrEqual(30);
    }
  });

  it('drops empty blocks', () => {
    expect(chunkResponse('\n\n')).toEqual([]);
  });
});
