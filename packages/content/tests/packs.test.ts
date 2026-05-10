import { describe, expect, it } from 'bun:test';
import { domainCompsci } from '../src/packs/domain-compsci.ts';
import { langSpanish } from '../src/packs/lang-spanish.ts';
import { packs } from '../src/registry.ts';

describe('every shipping pack', () => {
  for (const pack of packs) {
    describe(pack.id, () => {
      it('has the required core fields', () => {
        expect(pack.id).toBeTruthy();
        expect(pack.displayName).toBeTruthy();
        expect(pack.description).toBeTruthy();
        expect(pack.tutorSystemPrompt).toBeTruthy();
        expect(pack.benchmarkPrompt).toBeTruthy();
        expect(pack.extractionPrompt).toBeTruthy();
      });

      it('has a non-empty levelScale with at least 2 ordered labels', () => {
        expect(pack.levelScale.labels.length).toBeGreaterThanOrEqual(2);
        const set = new Set(pack.levelScale.labels);
        expect(set.size).toBe(pack.levelScale.labels.length);
      });

      it('has at least one topic pack with the required fields', () => {
        expect(pack.topicPacks.length).toBeGreaterThan(0);
        for (const topic of pack.topicPacks) {
          expect(topic.id).toBeTruthy();
          expect(topic.displayName).toBeTruthy();
          expect(topic.tutorContextHint).toBeTruthy();
        }
      });

      it('topic ids are unique within the pack', () => {
        const ids = new Set(pack.topicPacks.map((t) => t.id));
        expect(ids.size).toBe(pack.topicPacks.length);
      });

      it('seed vocabulary entries (if any) reference levels in the pack scale', () => {
        if (!pack.seedVocabulary) return;
        for (const item of pack.seedVocabulary) {
          expect(pack.levelScale.labels).toContain(item.level);
        }
      });

      it('seed vocabulary entries (if any) reference topic ids in the pack', () => {
        if (!pack.seedVocabulary) return;
        const topicIds = new Set(pack.topicPacks.map((t) => t.id));
        for (const item of pack.seedVocabulary) {
          expect(topicIds.has(item.topicTag)).toBe(true);
        }
      });
    });
  }
});

describe('lang-spanish specifics', () => {
  it('uses CEFR scale (FR-OB-01)', () => {
    expect(langSpanish.levelScale.id).toBe('cefr');
    expect(langSpanish.levelScale.labels).toEqual(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
  });

  it('has phonics rules so the syllable display renders (FR-CP-07)', () => {
    expect(langSpanish.phonicsRules).toBeDefined();
  });

  it('declares Spanish STT/TTS hints', () => {
    expect(langSpanish.sttLanguageHint).toBe('es');
    expect(langSpanish.ttsVoiceId).toBe('es-ES');
  });

  it('itemType is vocabulary', () => {
    expect(langSpanish.itemType).toBe('vocabulary');
  });

  it('Spanish syllabification splits common words sensibly', () => {
    const syl = langSpanish.phonicsRules?.syllabify;
    expect(syl).toBeDefined();
    if (!syl) return;
    expect(syl('hola').length).toBeGreaterThanOrEqual(2);
    expect(syl('computadora').length).toBeGreaterThanOrEqual(3);
    expect(syl('a').join('-')).toBe('a');
  });
});

describe('domain-compsci specifics', () => {
  it('uses the seniority scale (OQ-10)', () => {
    expect(domainCompsci.levelScale.id).toBe('compsci-seniority');
    expect(domainCompsci.levelScale.labels).toEqual([
      'Beginner',
      'Intermediate',
      'Advanced',
      'Expert',
    ]);
  });

  it('has NO phonics rules — the syllable display must hide for this pack (FR-CP-07)', () => {
    expect(domainCompsci.phonicsRules).toBeUndefined();
  });

  it('itemType is concept', () => {
    expect(domainCompsci.itemType).toBe('concept');
  });
});
