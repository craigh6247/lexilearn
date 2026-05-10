import { describe, expect, it } from 'bun:test';
import {
  cleanTranscript,
  isPhoneticMatch,
  phoneticSimilarity,
} from '../../src/stt/logic/postprocess.ts';

describe('cleanTranscript', () => {
  it('strips bracketed metadata', () => {
    expect(cleanTranscript('Hola [Music] qué tal')).toBe('Hola qué tal');
  });

  it('collapses whitespace', () => {
    expect(cleanTranscript('  hola    mundo  ')).toBe('hola mundo');
  });

  it('strips leading parentheticals', () => {
    expect(cleanTranscript('(silence) Hola')).toBe('Hola');
  });
});

describe('phoneticSimilarity', () => {
  it('returns 1 for identical strings', () => {
    expect(phoneticSimilarity('computadora', 'computadora')).toBe(1);
  });

  it('returns 0 for empty input', () => {
    expect(phoneticSimilarity('', 'hola')).toBe(0);
  });

  it('handles diacritics — accented vs unaccented match closely', () => {
    expect(phoneticSimilarity('café', 'cafe')).toBe(1);
  });

  it('returns high similarity for one-letter typo', () => {
    expect(phoneticSimilarity('computadora', 'computedora')).toBeGreaterThan(0.85);
  });

  it('returns low similarity for unrelated words', () => {
    expect(phoneticSimilarity('hola', 'gracias')).toBeLessThan(0.5);
  });
});

describe('isPhoneticMatch (FR-AX-06)', () => {
  it('accepts a near-perfect pronunciation', () => {
    expect(isPhoneticMatch('computadora', 'computadoras')).toBe(true);
  });

  it('rejects unrelated words', () => {
    expect(isPhoneticMatch('hola', 'gracias')).toBe(false);
  });

  it('accepts diacritic differences', () => {
    expect(isPhoneticMatch('café', 'cafe')).toBe(true);
  });
});
