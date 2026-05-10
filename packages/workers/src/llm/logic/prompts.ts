import type { ContentPack, SessionContext } from '@lexilearn/content';

export interface ChatMessage {
  readonly role: 'system' | 'user' | 'assistant';
  readonly content: string;
}

const interpolate = (template: string, vars: Record<string, string | number>): string => {
  let out = template;
  for (const [key, value] of Object.entries(vars)) {
    out = out.replaceAll(`{${key}}`, String(value));
  }
  return out;
};

const topicHint = (pack: ContentPack, topicTag: string): string => {
  const topic = pack.topicPacks.find((t) => t.id === topicTag);
  return topic?.tutorContextHint ?? '';
};

const topicDisplayName = (pack: ContentPack, topicTag: string): string =>
  pack.topicPacks.find((t) => t.id === topicTag)?.displayName ?? topicTag;

/**
 * Build the message list for a tutor turn. The system prompt is taken verbatim
 * from `pack.tutorSystemPrompt` with `{topic}`, `{level}`, `{nativeLanguage}`,
 * and `{newItemsRemaining}` interpolated. No subject-specific strings appear in
 * this file (CLAUDE.md §6.8).
 */
export const buildTutorPrompt = (
  pack: ContentPack,
  session: SessionContext,
  userInput: string,
): readonly ChatMessage[] => {
  const system = interpolate(pack.tutorSystemPrompt, {
    level: session.level,
    topic: topicDisplayName(pack, session.topicTag),
    nativeLanguage: session.nativeLanguage,
    newItemsRemaining: session.newItemsRemaining,
  });
  const hint = topicHint(pack, session.topicTag);
  const systemWithHint = hint ? `${system}\n\nTopic context: ${hint}` : system;

  const history: ChatMessage[] = session.recentExchanges.map((ex) => ({
    role: ex.speaker === 'tutor' ? 'assistant' : 'user',
    content: ex.text,
  }));

  return [
    { role: 'system', content: systemWithHint },
    ...history,
    { role: 'user', content: userInput },
  ];
};

/** Build the benchmark diagnostic prompt list. */
export const buildBenchmarkPrompt = (
  pack: ContentPack,
  exchanges: SessionContext['recentExchanges'],
): readonly ChatMessage[] => {
  const system = interpolate(pack.benchmarkPrompt, {
    scale: pack.levelScale.labels.join(', '),
  });
  const history: ChatMessage[] = exchanges.map((ex) => ({
    role: ex.speaker === 'tutor' ? 'assistant' : 'user',
    content: ex.text,
  }));
  return [{ role: 'system', content: system }, ...history];
};

/** Build the extraction prompt for distilling items from a session transcript. */
export const buildExtractionPrompt = (
  pack: ContentPack,
  transcript: string,
  level: string,
  topicTag: string,
): readonly ChatMessage[] => {
  const system = interpolate(pack.extractionPrompt, {
    level,
    topic: topicTag,
    transcript,
  });
  return [{ role: 'system', content: system }];
};
