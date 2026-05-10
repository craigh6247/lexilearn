/**
 * Whisper post-processing — clean up artifacts the model commonly emits.
 * Pure function. Used by both worker shell and the optional cloud STT path.
 */

const ARTIFACT_PATTERNS: readonly RegExp[] = [
  /^\s*\(.*?\)\s*/g, // leading parentheticals like "(silence)"
  /\[.*?\]/g, // bracketed metadata like "[Music]"
  /\s+/g, // collapse multiple spaces
];

export const cleanTranscript = (raw: string): string => {
  let out = raw;
  for (const pattern of ARTIFACT_PATTERNS) {
    out = out.replace(pattern, ' ');
  }
  return out.trim();
};

/**
 * Lightweight phonetic similarity for FR-AX-06 — a learner's spoken answer
 * "computadora" should match an item term "computadora" even with imperfect
 * pronunciation. Returns 0–1 (1 = identical normalised forms).
 */
export const phoneticSimilarity = (a: string, b: string): number => {
  const norm = (s: string): string =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .replace(/[^a-z0-9]/g, '');
  const na = norm(a);
  const nb = norm(b);
  if (na.length === 0 || nb.length === 0) return 0;
  if (na === nb) return 1;
  // Levenshtein distance, normalised to 0–1.
  const m = na.length;
  const n = nb.length;
  const dp: number[] = new Array(n + 1).fill(0);
  for (let j = 0; j <= n; j++) dp[j] = j;
  for (let i = 1; i <= m; i++) {
    let prev = i - 1;
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const tmp = dp[j] ?? 0;
      const cost = na[i - 1] === nb[j - 1] ? 0 : 1;
      dp[j] = Math.min((dp[j] ?? 0) + 1, (dp[j - 1] ?? 0) + 1, prev + cost);
      prev = tmp;
    }
  }
  const distance = dp[n] ?? 0;
  return 1 - distance / Math.max(m, n);
};

/** Tolerance for "close enough" pronunciation match (FR-AX-06). */
export const PHONETIC_MATCH_THRESHOLD = 0.7;

export const isPhoneticMatch = (a: string, b: string): boolean =>
  phoneticSimilarity(a, b) >= PHONETIC_MATCH_THRESHOLD;
