import type { ContentPack, KnowledgeItemCandidate, LevelResult } from '@lexilearn/content';

/**
 * Extract a JSON object/array from a free-form LLM response. Tolerates a leading
 * narration (e.g. "Sure, here's the JSON: { ... }") and code-fenced output.
 */
const extractJsonBlock = (text: string): string => {
  // Strip code fences first.
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced?.[1] ?? text;
  const start = candidate.search(/[[{]/);
  if (start === -1) throw new Error('No JSON found in LLM response');
  const end = Math.max(candidate.lastIndexOf('}'), candidate.lastIndexOf(']'));
  if (end <= start) throw new Error('JSON block is malformed (no matching close)');
  return candidate.slice(start, end + 1);
};

const isString = (v: unknown): v is string => typeof v === 'string' && v.length > 0;

/**
 * Parse the LLM's extraction response. Drops malformed entries silently — the
 * confirmation UI gives the user a final say. Validates `level` against the
 * pack's level scale.
 */
export const parseExtractionResponse = (
  text: string,
  pack: ContentPack,
  fallbackTopicTag: string,
): readonly KnowledgeItemCandidate[] => {
  const block = extractJsonBlock(text);
  const parsed = JSON.parse(block) as unknown;
  const list: unknown[] = Array.isArray(parsed)
    ? parsed
    : typeof parsed === 'object' &&
        parsed !== null &&
        Array.isArray((parsed as { items?: unknown }).items)
      ? (parsed as { items: unknown[] }).items
      : [];
  const allowedLevels = new Set(pack.levelScale.labels);
  const candidates: KnowledgeItemCandidate[] = [];
  for (const raw of list) {
    if (typeof raw !== 'object' || raw === null) continue;
    const r = raw as Record<string, unknown>;
    if (!isString(r.term) || !isString(r.definition)) continue;
    const level =
      isString(r.level) && allowedLevels.has(r.level) ? r.level : (pack.levelScale.labels[0] ?? '');
    candidates.push({
      term: r.term.trim(),
      definition: r.definition.trim(),
      exampleUsage: isString(r.exampleUsage) ? r.exampleUsage.trim() : '',
      topicTag: isString(r.topicTag) ? r.topicTag : fallbackTopicTag,
      level,
    });
  }
  return candidates;
};

/**
 * Parse the LLM's benchmark response into a LevelResult. Throws if the response
 * does not name a level present in the pack's scale — caller must surface this
 * to the user as a "couldn't determine level, please pick manually" fallback.
 */
export const parseBenchmarkResponse = (text: string, pack: ContentPack): LevelResult => {
  const block = extractJsonBlock(text);
  const parsed = JSON.parse(block) as unknown;
  if (typeof parsed !== 'object' || parsed === null) {
    throw new Error('Benchmark response is not an object');
  }
  const r = parsed as Record<string, unknown>;
  if (!isString(r.level) || !pack.levelScale.labels.includes(r.level)) {
    throw new Error(
      `Benchmark response level "${String(r.level)}" not in pack scale [${pack.levelScale.labels.join(', ')}]`,
    );
  }
  return {
    level: r.level,
    scale: pack.levelScale,
    ...(isString(r.rationale) ? { rationale: r.rationale } : {}),
  };
};
