import { describe, expect, it } from 'bun:test';
import { domainCompsci, langSpanish } from '@lexilearn/content';
import { parseBenchmarkResponse, parseExtractionResponse } from '../../src/llm/logic/parse.ts';

describe('parseExtractionResponse', () => {
  it('parses a clean items array', () => {
    const text = JSON.stringify({
      items: [
        {
          term: 'computadora',
          definition: 'computer',
          exampleUsage: 'Mi computadora.',
          topicTag: 'computing',
          level: 'A1',
        },
      ],
    });
    const items = parseExtractionResponse(text, langSpanish, 'computing');
    expect(items).toHaveLength(1);
    expect(items[0]?.term).toBe('computadora');
    expect(items[0]?.level).toBe('A1');
  });

  it('tolerates leading narration before the JSON', () => {
    const text = `Sure! Here are the items:\n${JSON.stringify({ items: [{ term: 'hola', definition: 'hello' }] })}`;
    const items = parseExtractionResponse(text, langSpanish, 'family');
    expect(items).toHaveLength(1);
    expect(items[0]?.topicTag).toBe('family');
  });

  it('strips code fences', () => {
    const text = '```json\n{"items":[{"term":"x","definition":"y"}]}\n```';
    const items = parseExtractionResponse(text, langSpanish, 'family');
    expect(items).toHaveLength(1);
  });

  it('drops entries missing required fields', () => {
    const text = JSON.stringify({
      items: [
        { term: 'ok', definition: 'good' },
        { term: 'bad' }, // missing definition
        null,
        { definition: 'orphan' }, // missing term
      ],
    });
    const items = parseExtractionResponse(text, langSpanish, 'family');
    expect(items).toHaveLength(1);
    expect(items[0]?.term).toBe('ok');
  });

  it('falls back to the lowest level when LLM names an out-of-scale level', () => {
    const text = JSON.stringify({
      items: [{ term: 'x', definition: 'y', level: 'Z9' }],
    });
    const items = parseExtractionResponse(text, langSpanish, 'family');
    expect(items[0]?.level).toBe('A1');
  });

  it('also accepts a raw array (no `items` wrapper)', () => {
    const text = JSON.stringify([{ term: 'a', definition: 'b' }]);
    const items = parseExtractionResponse(text, langSpanish, 'family');
    expect(items).toHaveLength(1);
  });

  it('throws when no JSON is present at all', () => {
    expect(() => parseExtractionResponse('no json here', langSpanish, 'family')).toThrow();
  });
});

describe('parseBenchmarkResponse', () => {
  it('returns the level when in the pack scale', () => {
    const result = parseBenchmarkResponse('{"level":"B1","rationale":"good attempt"}', langSpanish);
    expect(result.level).toBe('B1');
    expect(result.rationale).toBe('good attempt');
    expect(result.scale).toBe(langSpanish.levelScale);
  });

  it('rejects a level not in the scale', () => {
    expect(() => parseBenchmarkResponse('{"level":"D1"}', langSpanish)).toThrow();
  });

  it('uses the pack scale to validate — compsci levels rejected for the Spanish pack', () => {
    expect(() => parseBenchmarkResponse('{"level":"Beginner"}', langSpanish)).toThrow();
    const cs = parseBenchmarkResponse('{"level":"Beginner"}', domainCompsci);
    expect(cs.level).toBe('Beginner');
  });

  it('omits rationale when absent', () => {
    const result = parseBenchmarkResponse('{"level":"A2"}', langSpanish);
    expect(result.rationale).toBeUndefined();
  });
});
