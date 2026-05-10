# Content Pack guide

LexiLearn is built around an extensibility model. Adding a new language, topic domain, or learning domain requires **two changes only**:

1. Create one file in `packages/content/src/packs/`
2. Add one line to `packages/content/src/registry.ts`

No changes to workers, the database schema, or the UI are needed. This guide walks you through both worked examples — adding a new language pack and adding a new domain pack — and lists the validation checks your pack must pass.

---

## The `ContentPack` interface

The full interface lives in [`packages/content/src/types.ts`](packages/content/src/types.ts). Required fields:

| Field | Type | Notes |
|---|---|---|
| `id` | `string` | Globally unique (e.g. `'lang-french'`) |
| `type` | `'language' \| 'topic' \| 'learning-domain'` | |
| `displayName` | `string` | Shown in pack picker |
| `description` | `string` | One paragraph for the user |
| `tutorSystemPrompt` | `string` | LLM system prompt; supports `{level}`, `{topic}`, `{nativeLanguage}`, `{newItemsRemaining}` interpolation |
| `benchmarkPrompt` | `string` | Diagnostic prompt; supports `{scale}` |
| `extractionPrompt` | `string` | Vocabulary/concept extraction; supports `{level}`, `{topic}`, `{transcript}` |
| `levelScale` | `LevelScale` | `id` + ordered `labels[]` (CEFR for languages, custom for domains) |
| `itemType` | `'vocabulary' \| 'concept' \| 'procedure'` | |
| `topicPacks` | `TopicPack[]` | At least one |

Optional:

| Field | Type | Notes |
|---|---|---|
| `sttLanguageHint` | `string` | Whisper language hint (e.g. `'es'`) |
| `ttsVoiceId` | `string` | BCP-47 lang code (`'fr-FR'`) routes to SpeechSynthesis; bare voice id (`'af_bella'`) routes to Kokoro (post-V1) |
| `phonicsRules` | `PhonicsRuleSet` | If present, the syllable display renders during practice. Omit for non-language packs (FR-CP-07). |
| `seedVocabulary` | `SeedItem[]` | Optional starter items shown in onboarding |

---

## Worked example A — adding a French language pack

Create `packages/content/src/packs/lang-french.ts`:

```typescript
import type { ContentPack, PhonicsRuleSet } from '../types.ts';

const frenchPhonics: PhonicsRuleSet = {
  id: 'french-syllabification',
  syllabify(word) {
    // Implement French syllable rules (CV CVC patterns + diphthongs).
    // See packages/content/src/packs/lang-spanish.ts for a reference shape.
    return word.split(/(?<=[aeiouéèêîôû])(?=[bcdfghjklmnpqrstvwxz])/i);
  },
};

export const langFrench: ContentPack = {
  id: 'lang-french',
  type: 'language',
  displayName: 'French',
  description: 'Apprenez le français à votre rythme. Voice-first, dyslexia-aware.',
  tutorSystemPrompt: `You are a warm, patient French tutor for an English-speaking adult learner with dyslexia.
Their level is {level} on the CEFR scale. Their chosen topic is {topic}. Their native language is {nativeLanguage}.

Rules every turn:
1. Blend English and French; weight toward English at A1/A2, French at B1+.
2. Match difficulty to one CEFR band above {level} at most.
3. Use {topic} for every example.
4. Surface grammar as "side quest" tags — one-sentence, dismissible.
5. Reply under 60 words, broken into 1–2 sentence blank-line-separated chunks.
6. No italics, ALL CAPS, emojis, or screen-reader-hostile characters.
7. Never grade harshly. "Pas tout à fait" / "presque" instead of "wrong".
8. Cap new French words at {newItemsRemaining} per turn.`,
  benchmarkPrompt: `Administer a short spoken diagnostic to assess French level on CEFR ({scale}). 10 exchanges max. Adapt difficulty up or down. End with JSON only:
{"level": "<A1|A2|B1|B2|C1|C2>", "rationale": "<one sentence>"}`,
  extractionPrompt: `Extract French vocabulary the learner encountered in the transcript. Only words plausibly new to a {level} learner. Return JSON:
{"items": [{"term": "...", "definition": "...", "exampleUsage": "...", "topicTag": "{topic}", "level": "<CEFR band>"}]}

Transcript:
{transcript}`,
  levelScale: { id: 'cefr', labels: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], ordered: true },
  itemType: 'vocabulary',
  sttLanguageHint: 'fr',
  ttsVoiceId: 'fr-FR',
  phonicsRules: frenchPhonics,
  topicPacks: [
    { id: 'cooking', displayName: 'Cuisine', description: 'Recettes, ingrédients, techniques.', tutorContextHint: 'Use cooking and culinary references.' },
    { id: 'travel', displayName: 'Voyage', description: 'Hôtels, transports, naviguer dans Paris.', tutorContextHint: 'Use travel-in-France references.' },
    // ... add as many topics as you want
  ],
};
```

Then in `packages/content/src/registry.ts`:

```diff
 import { langSpanish } from './packs/lang-spanish.ts';
 import { domainCompsci } from './packs/domain-compsci.ts';
+import { langFrench } from './packs/lang-french.ts';

-export const packs: readonly ContentPack[] = [langSpanish, domainCompsci];
+export const packs: readonly ContentPack[] = [langSpanish, domainCompsci, langFrench];
```

Also export from the package index:

```diff
 export { langSpanish } from './packs/lang-spanish.ts';
 export { domainCompsci } from './packs/domain-compsci.ts';
+export { langFrench } from './packs/lang-french.ts';
```

That's the entire change. Run `bun test packages/content` to verify the pack tests still pass — they include shape, level scale, and topic uniqueness checks. The pack is now selectable in onboarding and settings, with its own vocabulary namespace in Convex (FR-CP-04).

---

## Worked example B — adding a medical-terminology domain pack

Create `packages/content/src/packs/domain-medical.ts`:

```typescript
import type { ContentPack } from '../types.ts';

export const domainMedical: ContentPack = {
  id: 'domain-medical',
  type: 'learning-domain',
  displayName: 'Medical & clinical terminology',
  description: 'Build vocabulary for nursing, allied health, or medical study.',
  tutorSystemPrompt: `You are a warm, patient medical-terminology tutor for an adult learner with dyslexia.
Their level is {level} on the seniority scale (Student / Practitioner / Senior / Specialist).
Their chosen topic is {topic}. Their native language is {nativeLanguage}.

Rules every turn:
1. Plain English unless the learner asks for Latin/Greek roots.
2. Match depth to {level}: Students get analogies; Specialists get edge cases.
3. Embed every example in the {topic} sub-domain.
4. Surface foundational concepts as "side quest" tags.
5. Reply under 60 words, 1–2 sentence chunks, blank-line-separated.
6. No italics, ALL CAPS, emojis, or screen-reader-hostile characters.
7. Never harsh. "Not quite" instead of "wrong".
8. Cap new concepts at {newItemsRemaining} per turn.`,
  benchmarkPrompt: `Administer a 10-exchange diagnostic on a learner's medical-terminology depth ({scale}). End with JSON only:
{"level": "<one of the scale labels>", "rationale": "<one sentence>"}`,
  extractionPrompt: `Extract medical concepts the learner encountered. Only those plausibly new at {level}. Return JSON:
{"items": [{"term": "...", "definition": "...", "exampleUsage": "...", "topicTag": "{topic}", "level": "<scale label>"}]}

Transcript:
{transcript}`,
  levelScale: {
    id: 'medical-seniority',
    labels: ['Student', 'Practitioner', 'Senior', 'Specialist'],
    ordered: true,
  },
  itemType: 'concept',
  // No phonics — domain packs hide the syllable display per FR-CP-07.
  topicPacks: [
    { id: 'anatomy', displayName: 'Anatomy', description: 'Body systems and structures.', tutorContextHint: 'Use anatomy references.' },
    { id: 'pharmacology', displayName: 'Pharmacology', description: 'Drugs, dosing, interactions.', tutorContextHint: 'Use medication-related examples.' },
    // ... more topics
  ],
};
```

Register and export the same way as the French example. Done.

---

## Validation checklist

Your pack must pass every check in [`packages/content/tests/packs.test.ts`](packages/content/tests/packs.test.ts):

- ✅ All required core fields are non-empty
- ✅ `levelScale.labels` has at least 2 entries with no duplicates
- ✅ `topicPacks` has at least one entry
- ✅ Topic ids are unique within the pack
- ✅ Seed vocabulary (if any) references valid level labels and topic ids

Plus the registry tests check that:
- ✅ Your pack id is unique across all registered packs
- ✅ The pack resolves via `getPack(id)`
- ✅ It appears in `listPacks()`

Run the full suite:

```sh
bun test packages/content
```

---

## What you don't need to change

If you find yourself editing any of these to support your pack, the architecture is broken and we should fix it instead of working around it:

- ❌ Worker code (`packages/workers/`)
- ❌ Convex schema (`packages/convex/convex/schema.ts`)
- ❌ App pages or components (`apps/web/`)
- ❌ Design tokens (`packages/ui/src/tokens/`)

The pack is data + prompts. Everything else flows through the existing rails.
