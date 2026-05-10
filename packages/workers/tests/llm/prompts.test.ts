import { describe, expect, it } from 'bun:test';
import { domainCompsci, langSpanish } from '@lexilearn/content';
import {
  buildBenchmarkPrompt,
  buildExtractionPrompt,
  buildTutorPrompt,
} from '../../src/llm/logic/prompts.ts';

const baseSession = {
  level: 'A1',
  topicTag: 'computing',
  nativeLanguage: 'English',
  recentExchanges: [] as readonly { speaker: 'tutor' | 'learner'; text: string }[],
  newItemsRemaining: 5,
};

describe('buildTutorPrompt', () => {
  it('puts the system prompt first and the user message last', () => {
    const messages = buildTutorPrompt(langSpanish, baseSession, 'hola');
    expect(messages[0]?.role).toBe('system');
    expect(messages.at(-1)?.role).toBe('user');
    expect(messages.at(-1)?.content).toBe('hola');
  });

  it('interpolates level, topic, native language, and the new-items cap', () => {
    const messages = buildTutorPrompt(langSpanish, { ...baseSession, level: 'B2' }, 'hi');
    const sys = messages[0]?.content ?? '';
    expect(sys).toContain('B2');
    expect(sys).toContain('English');
    expect(sys).toContain('5');
    expect(sys).toContain('Computing & technology');
  });

  it('appends the topic context hint to the system prompt', () => {
    const messages = buildTutorPrompt(langSpanish, baseSession, 'hi');
    const sys = messages[0]?.content ?? '';
    expect(sys).toContain('software, hardware');
  });

  it('produces a different system prompt when the pack changes (domain-agnostic core)', () => {
    const spanishSys = buildTutorPrompt(langSpanish, baseSession, 'hi')[0]?.content ?? '';
    const compsciSys =
      buildTutorPrompt(domainCompsci, { ...baseSession, topicTag: 'data-structures' }, 'hi')[0]
        ?.content ?? '';
    expect(spanishSys).not.toBe(compsciSys);
    expect(compsciSys).toContain('computer science tutor');
    expect(compsciSys).not.toContain('Spanish');
  });

  it('threads recent exchanges as alternating roles', () => {
    const messages = buildTutorPrompt(
      langSpanish,
      {
        ...baseSession,
        recentExchanges: [
          { speaker: 'learner', text: 'hola' },
          { speaker: 'tutor', text: '¿Cómo estás?' },
        ],
      },
      'bien',
    );
    expect(messages.length).toBe(4);
    expect(messages[1]).toEqual({ role: 'user', content: 'hola' });
    expect(messages[2]).toEqual({ role: 'assistant', content: '¿Cómo estás?' });
  });
});

describe('buildBenchmarkPrompt', () => {
  it('interpolates the pack scale labels into the prompt', () => {
    const messages = buildBenchmarkPrompt(langSpanish, []);
    expect(messages[0]?.content).toContain('A1, A2, B1, B2, C1, C2');
  });

  it('uses the compsci scale for the compsci pack', () => {
    const messages = buildBenchmarkPrompt(domainCompsci, []);
    expect(messages[0]?.content).toContain('Beginner, Intermediate, Advanced, Expert');
  });
});

describe('buildExtractionPrompt', () => {
  it('embeds the transcript and topic', () => {
    const messages = buildExtractionPrompt(langSpanish, 'hola gracias', 'A1', 'family');
    const sys = messages[0]?.content ?? '';
    expect(sys).toContain('hola gracias');
    expect(sys).toContain('family');
    expect(sys).toContain('A1');
  });
});
