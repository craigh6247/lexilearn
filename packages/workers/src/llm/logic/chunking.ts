/**
 * Chunk a tutor response so that no chunk exceeds 30 words or 2 sentences
 * (FR-AX-04). Pure function — easy to unit-test, used by the adapter and any
 * code that renders streamed LLM output.
 */

const MAX_WORDS = 30;
const MAX_SENTENCES = 2;
const SENTENCE_SPLIT = /(?<=[.!?])\s+/;

export const chunkResponse = (text: string): readonly string[] => {
  // Honour blank-line separators the LLM may already have produced.
  const blocks = text
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter((b) => b.length > 0);
  const chunks: string[] = [];
  for (const block of blocks) {
    chunks.push(...chunkBlock(block));
  }
  return chunks;
};

const chunkBlock = (block: string): string[] => {
  const sentences = block.split(SENTENCE_SPLIT).filter((s) => s.length > 0);
  const out: string[] = [];
  let current: string[] = [];
  let currentWords = 0;
  for (const sentence of sentences) {
    const words = sentence.trim().split(/\s+/);
    if (
      current.length > 0 &&
      (current.length >= MAX_SENTENCES || currentWords + words.length > MAX_WORDS)
    ) {
      out.push(current.join(' ').trim());
      current = [];
      currentWords = 0;
    }
    if (words.length > MAX_WORDS) {
      // Single oversized sentence — split mid-sentence on a soft boundary.
      let i = 0;
      while (i < words.length) {
        const slice = words.slice(i, i + MAX_WORDS).join(' ');
        out.push(slice);
        i += MAX_WORDS;
      }
      continue;
    }
    current.push(sentence.trim());
    currentWords += words.length;
  }
  if (current.length > 0) out.push(current.join(' ').trim());
  return out;
};
