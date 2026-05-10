/**
 * ContentPack — the extensibility foundation. See LexiLearn_PRD_v1.3.md §3.3, §4.0.
 * Adding a new pack requires creating one file conforming to this interface and
 * adding one line to packages/content/src/registry.ts. No other changes needed.
 */

export type ContentPackType = 'language' | 'topic' | 'learning-domain';

export type ItemType = 'vocabulary' | 'concept' | 'procedure';

export interface LevelScale {
  /** Stable id, e.g. 'cefr', 'compsci-seniority'. */
  readonly id: string;
  /** Ordered list of human-readable level labels (lowest → highest). */
  readonly labels: readonly string[];
  /** True when labels have a strict ordering (CEFR yes; "specialty areas" no). */
  readonly ordered: boolean;
}

export interface PhonicsRuleSet {
  /** Stable id, e.g. 'spanish-syllabification'. */
  readonly id: string;
  /**
   * Split a word into syllables. Pure function. Workers call this when rendering
   * the syllable display per FR-TT-07 / FR-AX-08.
   */
  syllabify(word: string): readonly string[];
}

export interface SeedItem {
  readonly term: string;
  readonly definition: string;
  readonly exampleUsage: string;
  readonly topicTag: string;
  readonly level: string;
}

export interface TopicPack {
  /** Stable id within the parent pack, e.g. 'computing'. */
  readonly id: string;
  readonly displayName: string;
  /** One sentence describing the topic to the user. */
  readonly description: string;
  /** Hint inserted into the tutor system prompt when this topic is active. */
  readonly tutorContextHint: string;
}

export interface ContentPack {
  /** Globally unique pack id, e.g. 'lang-spanish', 'domain-compsci'. */
  readonly id: string;
  readonly type: ContentPackType;
  readonly displayName: string;
  /** One paragraph describing the pack to a new user. */
  readonly description: string;
  /** System prompt for the tutor. May reference {topic}, {level}, {nativeLanguage}. */
  readonly tutorSystemPrompt: string;
  /** Prompt template for the diagnostic benchmark. May reference {scale}. */
  readonly benchmarkPrompt: string;
  /** Prompt template for vocabulary/concept extraction from a transcript. */
  readonly extractionPrompt: string;
  readonly levelScale: LevelScale;
  readonly itemType: ItemType;
  /** STT language hint for Whisper, e.g. 'es'. Optional for non-language packs. */
  readonly sttLanguageHint?: string;
  /**
   * TTS voice id. For SpeechSynthesis API: a BCP-47 lang code like 'es-ES'.
   * For Transformers.js (Kokoro): the voice short id. Optional.
   */
  readonly ttsVoiceId?: string;
  /** Phonics rules. Omit for non-language packs (FR-CP-07 hides syllable display). */
  readonly phonicsRules?: PhonicsRuleSet;
  /** Optional starter items shown in onboarding. */
  readonly seedVocabulary?: readonly SeedItem[];
  /** Topic domains available within this pack. */
  readonly topicPacks: readonly TopicPack[];
}

/**
 * A vocabulary/concept candidate produced by the LLM extractor.
 * Confirmed by the user before being persisted.
 */
export interface KnowledgeItemCandidate {
  readonly term: string;
  readonly definition: string;
  readonly exampleUsage: string;
  readonly topicTag: string;
  readonly level: string;
}

/** A single tutor↔learner exchange used in benchmark diagnostics. */
export interface Exchange {
  readonly speaker: 'tutor' | 'learner';
  readonly text: string;
}

/** Output of the diagnostic benchmark. `level` must be one of `scale.labels`. */
export interface LevelResult {
  readonly level: string;
  readonly scale: LevelScale;
  /** Optional one-sentence rationale shown to the user. */
  readonly rationale?: string;
}

/** Context carried through a tutor session and used for prompt construction. */
export interface SessionContext {
  readonly level: string;
  readonly topicTag: string;
  readonly nativeLanguage: string;
  readonly recentExchanges: readonly Exchange[];
  /** Cap on new items introduced this session per FR-AX-07 (default 10). */
  readonly newItemsRemaining: number;
}
