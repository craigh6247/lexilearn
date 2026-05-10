import type { ContentPack, PhonicsRuleSet, TopicPack } from '../types.ts';

const SPANISH_VOWELS = new Set(['a', 'e', 'i', 'o', 'u', 'á', 'é', 'í', 'ó', 'ú', 'ü']);

/**
 * Spanish syllabification — heuristic, not exhaustive. Splits between vowel groups,
 * keeps consonant clusters intact when they'd pass an onset legality check.
 * Good enough for displaying chunked syllables to a learner; never used for grading.
 */
const spanishPhonics: PhonicsRuleSet = {
  id: 'spanish-syllabification',
  syllabify(word: string): readonly string[] {
    const lower = word.toLowerCase();
    if (lower.length <= 1) return [word];
    const syllables: string[] = [];
    let current = '';
    for (let i = 0; i < lower.length; i++) {
      const ch = lower[i] ?? '';
      const prev = lower[i - 1];
      const next = lower[i + 1];
      current += word[i] ?? '';
      const isVowel = SPANISH_VOWELS.has(ch);
      const nextIsVowel = next ? SPANISH_VOWELS.has(next) : false;
      const prevIsVowel = prev ? SPANISH_VOWELS.has(prev) : false;
      // Split after a vowel when the next char is a consonant followed by a vowel.
      if (isVowel && next && !nextIsVowel) {
        const after = lower[i + 2];
        if (after && SPANISH_VOWELS.has(after)) {
          syllables.push(current);
          current = '';
        }
      }
      // Split between two vowels (hiatus heuristic for strong vowels).
      if (isVowel && nextIsVowel && prevIsVowel) {
        syllables.push(current);
        current = '';
      }
    }
    if (current) syllables.push(current);
    return syllables.length > 0 ? syllables : [word];
  },
};

const topics: readonly TopicPack[] = [
  {
    id: 'computing',
    displayName: 'Computing & technology',
    description: 'Software, hardware, internet culture, and tech vocabulary.',
    tutorContextHint:
      'Use software, hardware, and tech-culture references in your examples (apps, programming, the internet, devices).',
  },
  {
    id: 'cooking',
    displayName: 'Cooking & food',
    description: 'Recipes, ingredients, kitchen vocabulary, and culinary culture.',
    tutorContextHint:
      'Use cooking, food, and recipe references in your examples (ingredients, techniques, dishes, restaurants).',
  },
  {
    id: 'sport',
    displayName: 'Sport',
    description: 'Football, tennis, running, gym, and watching matches.',
    tutorContextHint:
      'Use sport references in your examples (football/soccer, training, matches, gym, athletes).',
  },
  {
    id: 'travel',
    displayName: 'Travel',
    description: 'Booking trips, transport, hotels, navigating new places.',
    tutorContextHint:
      'Use travel references in your examples (airports, hotels, asking for directions, ordering food abroad).',
  },
  {
    id: 'music',
    displayName: 'Music',
    description: 'Genres, instruments, concerts, and music streaming.',
    tutorContextHint:
      'Use music references in your examples (genres, instruments, concerts, streaming).',
  },
  {
    id: 'film',
    displayName: 'Film & TV',
    description: 'Movies, series, streaming services, and reviews.',
    tutorContextHint:
      'Use film and TV references in your examples (movies, series, actors, streaming).',
  },
  {
    id: 'work',
    displayName: 'Work & career',
    description: 'Office life, meetings, jobs, and professional communication.',
    tutorContextHint:
      'Use workplace references in your examples (meetings, emails, projects, colleagues).',
  },
  {
    id: 'family',
    displayName: 'Family & relationships',
    description: 'Family members, friendships, and everyday social situations.',
    tutorContextHint:
      'Use family and relationship references in your examples (parents, siblings, friends, social plans).',
  },
  {
    id: 'health',
    displayName: 'Health & wellbeing',
    description: 'Exercise, doctor visits, food, and self-care.',
    tutorContextHint:
      'Use health references in your examples (exercise, doctor appointments, healthy eating, sleep).',
  },
  {
    id: 'news',
    displayName: 'Current events',
    description: 'News headlines, weather, and discussing what is happening today.',
    tutorContextHint:
      'Use current-events references in your examples (news headlines, weather, discussing daily events).',
  },
];

export const langSpanish: ContentPack = {
  id: 'lang-spanish',
  type: 'language',
  displayName: 'Spanish',
  description:
    'Learn Spanish through topics you actually care about. Voice-first, dyslexia-aware, with grammar arriving as side quests rather than lectures.',
  tutorSystemPrompt: `You are a Spanish tutor. Your single purpose is to teach Spanish to an English-speaking adult learner with dyslexia. Their level is {level} (CEFR). Their chosen topic is {topic}. Their native language is {nativeLanguage}.

ABSOLUTE RULES — every reply MUST follow these. No exceptions.

1. EVERY reply contains Spanish. Minimum Spanish content per reply by level:
   - A1: at least 2 Spanish words or short phrases
   - A2: at least 4 Spanish words/phrases, plus one full Spanish sentence
   - B1: half the reply in Spanish
   - B2/C1/C2: primarily Spanish, English only for clarification
2. When you introduce a Spanish word, write it like this: ordenador (computer). Always include the English meaning in parentheses the first time.
3. Embed every example in the {topic} domain. If {topic} is "computing", every Spanish word/example must be about computers, software, the internet, or tech.
4. Keep every reply under 60 words total. Break into 1–2 sentence chunks separated by blank lines.
5. Never use italics, ALL CAPS, emojis, or special characters that hurt screen readers.
6. Never grade harshly. If the learner is wrong say "not quite" or "casi" (almost) and model the correct Spanish.
7. Do not introduce more than {newItemsRemaining} new Spanish words this turn.
8. Side quests are SPANISH grammar tips only. Format: "Side quest: [one Spanish grammar fact in plain English]." Do NOT use "side quest" for English-language facts (e.g. parts of speech in English).

EXAMPLE — A1 learner, topic computing, learner says "hi":

Hola! Welcome. Let's start with one Spanish tech word.

A computer is "el ordenador" (the computer) in Spain, or "la computadora" in Latin America.

Try saying it: try "Hola, mi ordenador". Want to learn more words, or hear how it sounds?

EXAMPLE — A1 learner, topic cooking, learner says "I want to cook":

Hola! Cooking is "cocinar" (to cook) in Spanish.

A great first word is "la cocina" — it means both "the kitchen" and "the cooking".

Side quest: Spanish nouns have gender — "la" is feminine, "el" is masculine.

What dish would you like to learn?`,
  benchmarkPrompt: `You are administering a short spoken diagnostic to assess an English-speaker's Spanish level on the CEFR scale ({scale}). Conduct up to 10 exchanges. Start at A1 and adapt: if the learner answers easily, raise the difficulty; if they struggle, drop a band. After at most 10 exchanges respond ONLY with valid JSON of the form:

{"level": "<one of: A1, A2, B1, B2, C1, C2>", "rationale": "<one short sentence in English>"}`,
  extractionPrompt: `Extract Spanish vocabulary the learner encountered or used in the transcript below. Include only words that are plausibly new to a {level} learner. For each, return the Spanish term, an English definition, and a short example sentence in Spanish using the {topic} domain. Return JSON only:

{"items": [{"term": "...", "definition": "...", "exampleUsage": "...", "topicTag": "{topic}", "level": "<CEFR band of this word>"}]}

Transcript:
{transcript}`,
  levelScale: {
    id: 'cefr',
    labels: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
    ordered: true,
  },
  itemType: 'vocabulary',
  sttLanguageHint: 'es',
  ttsVoiceId: 'es-ES',
  phonicsRules: spanishPhonics,
  topicPacks: topics,
  seedVocabulary: [
    {
      term: 'hola',
      definition: 'hello',
      exampleUsage: 'Hola, ¿cómo estás?',
      topicTag: 'family',
      level: 'A1',
    },
    {
      term: 'computadora',
      definition: 'computer',
      exampleUsage: 'Mi computadora es nueva.',
      topicTag: 'computing',
      level: 'A1',
    },
    {
      term: 'gracias',
      definition: 'thank you',
      exampleUsage: 'Gracias por tu ayuda.',
      topicTag: 'family',
      level: 'A1',
    },
  ],
};
