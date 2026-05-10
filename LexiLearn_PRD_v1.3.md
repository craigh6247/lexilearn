# LexiLearn — Product Requirements Document

**Version:** 1.3 DRAFT
**Date:** May 2026
**Status:** Open-source, community review
**Licence:** MIT / Apache 2.0 (TBD)
**Change in v1.1:** Architecture updated to browser-hosted WebGPU-first model execution. Server-side proxy layer removed as default. WebLLM (LLM) and Transformers.js v4 (STT/TTS) replace Ollama + Coqui as the primary local inference stack.
**Change in v1.2:** Runtime locked to Bun. Convex adopted as the database and sync layer for vocabulary, SRS state, and session data, replacing the IndexedDB-only approach.
**Change in v1.3:** Extensibility promoted to a first-class architectural concern. Three expansion axes defined: target languages, topic domains, and learning domains. Content Pack system introduced. LLM task interface and Convex schema updated to be domain-agnostic. Section 3 scope, Section 7 architecture, NFRs, milestones, open questions, and glossary updated accordingly.

> AI-powered adaptive learning for dyslexic adults — extensible across languages, topics, and subject domains

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Background and Problem Statement](#2-background-and-problem-statement)
3. [Goals and Scope](#3-goals-and-scope)
4. [Functional Requirements](#4-functional-requirements)
   - 4.0 [Content Pack System](#40-content-pack-system)
   - 4.1 [Onboarding and CEFR Benchmark](#41-onboarding-and-cefr-benchmark)
   - 4.2 [Conversational AI Tutor](#42-conversational-ai-tutor)
   - 4.3 [Vocabulary List](#43-vocabulary-list)
   - 4.4 [Practice Modes](#44-practice-modes)
   - 4.5 [Accessibility and Dyslexia-First UI](#45-accessibility-and-dyslexia-first-ui)
5. [Non-Functional Requirements](#5-non-functional-requirements)
6. [User Stories](#6-user-stories)
7. [System Architecture Overview](#7-system-architecture-overview)
8. [Suggested Delivery Milestones](#8-suggested-delivery-milestones)
9. [Open Questions and Decisions Required](#9-open-questions-and-decisions-required)
10. [Glossary](#10-glossary)

---

## 1. Executive Summary

LexiLearn is an open-source, AI-powered adaptive learning platform designed specifically for adults with dyslexia. It combines a conversational AI tutor with a structured knowledge acquisition system, adapting to how dyslexic learners actually think and process new information — through audio, context, and spaced repetition — rather than expecting retention through reading-heavy methods.

Although the v1.0 release targets English-speaking adults learning Spanish, the platform is architected from the ground up to expand across three axes without rewriting core infrastructure: new target languages (French, German, Mandarin), new topic domains (computer engineering, cooking, medicine, law), and new learning domains beyond foreign language entirely (e.g. technical vocabulary for software engineering, medical terminology, or professional certification study).

The v1.0 scope is English-speaking adults learning Spanish as a second language. LexiLearn is built around a **side quest** learning philosophy: the learner picks a topic they are genuinely interested in (computing, cooking, sport) and absorbs Spanish grammar and vocabulary through immersion in that topic. Grammar rules arrive as contextual side quests, not as primary lessons. This same philosophy extends naturally to other domains — a software engineer learning computer architecture terminology, or a nursing student building clinical vocabulary, follows the same pattern of topic-driven immersion with concept side quests.

LexiLearn runs entirely in the browser. All AI inference — the language model, speech-to-text, and text-to-speech — executes locally on the user's GPU via WebGPU, with no server required. Nothing the learner says, writes, or practises ever leaves their device unless they explicitly choose to enable a cloud API.

> **Core design principle:** LexiLearn meets the learner where they are. Voice is the primary input modality. Text is chunked, large, and high-contrast. Vocabulary is acquired gradually through spaced repetition. Nothing is drilled to exhaustion unless the learner chooses to grind. Everything runs locally, privately, and offline after the first load.

---

## 2. Background and Problem Statement

### 2.1 The problem

Existing language learning tools — Duolingo, Babbel, Rosetta Stone — are optimised for neurotypical learners. They rely heavily on:

- Dense reading passages and written exercises
- Short-burst repetition that overwhelms working memory
- Visual clutter and fast-paced UIs
- Phonics-blind audio that does not explain how sounds map to letters in Spanish

For adults with dyslexia, these design choices create friction that discourages progression and reinforces a false belief that language learning is simply too hard.

### 2.2 The opportunity

Modern open-source LLMs, speech-to-text (STT), and text-to-speech (TTS) tooling make it viable to build a fully voice-native, adaptive tutor at low cost. A well-designed system can:

- Conduct real conversations with the learner and extract vocabulary automatically
- Benchmark the learner against the Common European Framework of Reference (CEFR) scale
- Serve topic-driven lessons calibrated to the learner's current level
- Maintain a living vocabulary list without the learner ever manually typing a word
- Drill that vocabulary using evidence-based spaced repetition and an optional grind mode

> **Primary persona:** An English-speaking adult with dyslexia, currently at CEFR A1 in Spanish, learning to hold conversations about technology topics. Prefers voice over typing. Finds dense text and rapid-fire flashcards frustrating. Wants to track vocabulary encountered in class and practise it flexibly.

---

## 3. Goals and Scope

### 3.1 In scope — v1.0 MVP

- Conversational AI tutor (voice + text) with topic-based Spanish lessons
- CEFR diagnostic benchmark (A1 to C2) on first use and on demand
- Automatic vocabulary extraction from tutor conversations
- Manual vocabulary addition by the learner
- Living vocabulary list organised by topic and session date
- Flashcard practice mode (visual and spoken)
- Spaced repetition scheduling (SRS) for vocabulary review
- Grind Mode: user-initiated intensive drilling of a selected word set
- Dyslexia-first UI: chunked text, large font, high contrast, voice-primary
- Browser-native WebGPU inference via WebLLM (LLM) and Transformers.js v4 (STT/TTS) — no server or install required
- WebGPU capability detection at startup with graceful WASM CPU fallback for unsupported hardware
- First-load model download with progress indicator; model weights cached in the browser Cache API for offline use thereafter
- Convex as the real-time database for vocabulary lists, SRS state, and session data, with offline-capable optimistic updates via the Convex client
- Optional cloud LLM fallback (OpenAI / Anthropic API) for users whose hardware cannot run local inference
- **Content Pack system:** all subject-specific content (language, topic domains, learning domain rules) is defined in declarative TypeScript configuration files, not hardcoded — adding a new language or domain requires no changes to core infrastructure

### 3.2 Out of scope — v1.0

- Native mobile apps (iOS / Android) — web-responsive only
- Multi-user classroom management or teacher dashboards
- Languages other than Spanish as a shipped Content Pack — the architecture supports additional languages; shipping a second language pack is post-v1.0
- Learning domains other than foreign language as a shipped Content Pack — the architecture supports them; a second domain pack is post-v1.0
- Certified accessibility audit — dyslexia-aware design is built in; formal WCAG 2.1 AA audit is post-v1.0
- Self-hosted database deployment — Convex is the hosted database layer; migrating to a self-hosted alternative is post-v1.0
- A full backend server — the only server-side code in v1.0 is the optional Bun-based cloud LLM credential proxy
- Gamification beyond Grind Mode (badges, leaderboards, streaks)
- WebNN (NPU) acceleration — WebNN adoption is still very low; WebGPU covers the target hardware fleet

---

## 3.3 Extensibility model

LexiLearn is built around three expansion axes. Each axis is isolated so that expanding one does not require changes to any other.

| Axis | What changes | What stays the same |
|------|-------------|---------------------|
| **New target language** (e.g. French, German, Mandarin) | Language Content Pack: prompt templates, TTS voice ID, STT language hint, phonics rules, CEFR vocabulary lists | All workers, Convex schema, SRS engine, UI components |
| **New topic domain** (e.g. computer engineering, cooking, medicine) | Topic Content Pack: domain vocabulary seed list, example sentence context, side quest rule set | Everything else |
| **New learning domain** (e.g. technical English, medical terminology, certification study) | Domain Content Pack: benchmark type (CEFR vs custom level scale), item type (vocabulary, concept, formula, procedure), tutor persona prompt | Workers and core UI; Convex schema adds a `domain` field |

A **Content Pack** is a single TypeScript configuration file conforming to the `ContentPack` interface. It requires no changes to any worker, database schema, or UI component to activate. The pack is registered in a central `packs/index.ts` registry file and becomes available immediately.

```typescript
interface ContentPack {
  id: string;                        // e.g. 'lang-spanish', 'domain-compsci'
  type: 'language' | 'topic' | 'learning-domain';
  displayName: string;
  tutorSystemPrompt: string;         // LLM system prompt for this pack
  benchmarkPrompt: string;           // Diagnostic prompt template
  levelScale: LevelScale;            // CEFR or custom (e.g. Beginner/Intermediate/Advanced)
  itemType: 'vocabulary' | 'concept' | 'procedure';
  sttLanguageHint?: string;          // e.g. 'es' for Spanish STT
  ttsVoiceId?: string;               // Transformers.js voice or SpeechSynthesis lang code
  phonicsRules?: PhonicsRuleSet;     // Syllable chunking rules for this language
  seedVocabulary?: SeedItem[];       // Optional starter vocabulary for the pack
  topicPacks?: TopicPack[];          // Topic domains available within this pack
}
```

**Example packs planned for post-v1.0:**
- `lang-french` — French language learning, same topic domain system as Spanish
- `lang-german` — German language learning
- `domain-compsci` — Computer engineering concepts in English: data structures, algorithms, networking, operating systems; level scale maps to junior/mid/senior engineer knowledge bands
- `domain-medical-en` — Medical and clinical terminology in English for nursing/allied health students

---

## 4. Functional Requirements

Priority key: **Must** = required for v1.0 release · **Should** = strong preference · **Could** = nice to have

---

### 4.0 Content Pack System

The Content Pack system is the extensibility foundation. It must be in place before any user-facing features are built, as all tutor behaviour, benchmarking, and vocabulary extraction are driven by the active pack.

| ID | Requirement | Priority | Acceptance Criteria |
|----|-------------|----------|---------------------|
| FR-CP-01 | The system shall define a `ContentPack` TypeScript interface that encapsulates all subject-specific configuration: tutor prompt, benchmark prompt, level scale, item type, STT language hint, TTS voice ID, phonics rules, and optional seed vocabulary. | Must | Interface defined in `packages/content/types.ts`. All fields are typed. No `any` types permitted. |
| FR-CP-02 | Content Packs shall be registered in a central `packs/index.ts` registry. Adding a new pack requires only creating a conforming configuration file and adding one line to the registry. No changes to workers, Convex schema, or UI components are required. | Must | A new pack can be added and activated end-to-end in under 30 minutes by a contributor following the CONTRIBUTING.md guide. Verified by a contributor test during M5. |
| FR-CP-03 | The v1.0 release shall ship with two packs: `lang-spanish` (Spanish language learning, all topic domains) and `domain-compsci` (computer engineering concepts in English). Both packs are fully functional at launch. | Must | Both packs pass a smoke test covering: benchmark diagnostic, tutor session with vocab extraction, flashcard review, and Grind Mode. |
| FR-CP-04 | The active Content Pack shall be selectable from the user profile settings. Switching packs preserves all existing vocabulary lists and SRS state; each pack maintains its own vocabulary namespace in Convex. | Must | Switching from `lang-spanish` to `domain-compsci` does not affect Spanish vocabulary entries. Pack namespace is stored as a field on every Convex vocabulary document. |
| FR-CP-05 | Topic domains (e.g. computing, cooking, sport) shall be defined within each language pack as nested `TopicPack` objects. The tutor uses the active topic pack to generate contextually relevant examples and vocabulary. | Must | A user with `lang-spanish` active and `computing` topic selected receives lessons using tech vocabulary. Switching to `cooking` topic produces culinary vocabulary without reloading the worker. |
| FR-CP-06 | The benchmark diagnostic shall use the level scale defined in the active Content Pack. For language packs this is CEFR (A1–C2). For domain packs this may be a custom scale (e.g. Beginner / Intermediate / Advanced / Expert). | Must | Domain pack benchmark output is stored as the pack's custom level label, not a CEFR band. CEFR band field is nullable in Convex schema; custom level field is used instead. |
| FR-CP-07 | The phonics display (syllable chunking with audio) shall use the phonics rules defined in the active language Content Pack. Non-language domain packs may omit phonics rules, in which case the phonics display is hidden. | Must | Spanish pack: syllable chunking uses Spanish phonics rules. Computer science pack: no phonics display shown. Controlled by `phonicsRules` field presence on the pack. |
| FR-CP-08 | The repository shall include a `CONTENT_PACK_GUIDE.md` documenting the full Content Pack interface, a worked example for adding a new language, and a worked example for adding a new learning domain. | Must | Guide present before public release. Reviewed by at least one external contributor during M5. |

---

### 4.1 Onboarding and CEFR Benchmark

When a new user opens LexiLearn for the first time, or when they request a re-benchmark, the system must administer a short adaptive diagnostic to establish their CEFR level. The diagnostic must be completable entirely by voice.

| ID | Requirement | Priority | Acceptance Criteria |
|----|-------------|----------|---------------------|
| FR-OB-01 | The system shall present a spoken onboarding diagnostic of no more than 10 exchanges to assess the user's current Spanish level. | Must | Benchmark completes in under 5 minutes. Output is a CEFR band (A1/A2/B1/B2/C1/C2) stored against the user profile. |
| FR-OB-02 | The user may set their level manually if they wish to skip the diagnostic. The level options shown are drawn from the active Content Pack's level scale (CEFR for language packs; custom scale for domain packs). | Must | Manual selection screen shows the pack's defined levels with plain-English descriptions. CEFR screen shows A1–C2. A computer science domain pack shows Beginner / Intermediate / Advanced / Expert. |
| FR-OB-03 | The system shall allow the user to select one or more topic domains from those defined in the active Content Pack. For `lang-spanish` at launch, at least 10 topic domains are available including computing, cooking, sport, and travel. For `domain-compsci`, topic domains map to sub-disciplines (data structures, networking, operating systems, etc.). | Must | Topic selector shows only the topics defined in the active pack. User can add a free-text custom topic for any pack. |
| FR-OB-04 | The benchmark diagnostic shall use conversational voice prompts and accept spoken responses, without requiring the user to read or write. | Must | All diagnostic questions are delivered via TTS. Responses are accepted via STT. A text fallback input is available. |
| FR-OB-05 | The user's CEFR level and topic preferences shall persist across sessions. | Must | Profile data survives browser refresh and logout/login. |
| FR-OB-06 | The system shall offer a re-benchmark at any time from the user profile settings. | Should | Re-benchmark replaces the stored level. Previous session history is preserved. |

---

### 4.2 Conversational AI Tutor

The tutor is the heart of LexiLearn. The user holds a spoken conversation with the AI in a blend of English and Spanish appropriate to their level. The tutor guides the learner through topic-based material, surfaces grammar side quests naturally, and extracts vocabulary from every session.

| ID | Requirement | Priority | Acceptance Criteria |
|----|-------------|----------|---------------------|
| FR-TT-01 | The system shall conduct real-time spoken conversations with the learner using STT for input and TTS for output. | Must | End-to-end voice round-trip latency (STT + LLM + TTS) under 3 seconds on hardware with WebGPU support (dedicated GPU or integrated Apple Silicon). Under 6 seconds on WASM CPU fallback. |
| FR-TT-02 | The system shall accept text input as an alternative or supplement to voice, with a clearly visible text input field at all times. | Must | Text and voice inputs produce identical conversational behaviour. |
| FR-TT-03 | The tutor shall calibrate Spanish content difficulty to the user's stored CEFR level, introducing vocabulary and grammar complexity no more than one band above their current level. | Must | Vocabulary introduced per session is tagged with CEFR band. No C1/C2 vocabulary is introduced to an A1 user unprompted. |
| FR-TT-04 | The tutor shall deliver lessons themed around the user's selected topic interests, embedding Spanish language learning into topical conversation rather than abstract grammar drills. | Must | A user with 'computing' selected receives lessons referencing software, hardware, and tech culture in Spanish. |
| FR-TT-05 | The tutor shall surface grammar rules as contextual side quests — brief, focused explanations triggered when the learner encounters a construct they have not mastered. | Must | Side quests are presented as optional pop-out explanations, clearly labelled and dismissible. The main conversation resumes immediately after. |
| FR-TT-06 | The system shall automatically extract Spanish vocabulary encountered during a conversation and add candidate entries to the learner's vocabulary list for confirmation. | Must | At session end, a review screen shows extracted vocabulary items. User can confirm, edit, or dismiss each item. |
| FR-TT-07 | The tutor shall provide phonetic pronunciation guidance for new Spanish words, using a dyslexia-friendly phonics breakdown rather than IPA notation. | Must | Pronunciation is displayed as chunked syllables (e.g. com-pu-ta-do-ra) alongside audio playback. |
| FR-TT-08 | The system shall display the transcript of the current conversation in chunked, large-text format, with high contrast between text and background. | Must | Minimum font size 18px. Transcript chunks to 1–2 sentences per block. Contrast ratio meets WCAG AA (4.5:1). |
| FR-TT-09 | The tutor shall support a session pause/resume function so the learner can stop mid-conversation without losing context. | Should | Paused sessions can be resumed within 7 days. Session state (transcript, extracted vocab) is preserved. |
| FR-TT-10 | The system shall accept ingestion of audio recordings from external Spanish classes or tutoring sessions to extract vocabulary. | Should | User uploads an audio file (mp3, wav, m4a). Transcription runs in-browser via Transformers.js Whisper worker. Processing time under 2× real-time duration on WebGPU; under 5× on WASM fallback. |
| FR-TT-11 | The tutor shall periodically offer brief comprehension checks during the lesson to verify understanding, delivered as natural questions rather than formal tests. | Should | Check-in questions appear no more than once every 5 exchanges. They are answerable by voice. The learner can skip any check-in. |

---

### 4.3 Vocabulary List

The vocabulary list is the learner's living record of Spanish words they have encountered, confirmed, and are learning. It must be browsable, searchable, and the source of truth for all practice modes.

| ID | Requirement | Priority | Acceptance Criteria |
|----|-------------|----------|---------------------|
| FR-VL-01 | The system shall maintain a personal vocabulary list per user, storing each entry with: Spanish word/phrase, English translation, example sentence, topic tag, CEFR band, date added, and source (auto-extracted or manual). | Must | All fields visible in the vocabulary list view. Entries exportable as CSV. |
| FR-VL-02 | The user shall be able to add vocabulary entries manually via voice or text at any time. | Must | Manual add form is accessible from the vocabulary list and from within the tutor session. Voice input populates the Spanish field automatically via STT. |
| FR-VL-03 | Auto-extracted vocabulary shall be presented to the user for confirmation before being added to the list. | Must | Confirmation screen shows extracted word, detected translation, and example usage. User can edit any field before confirming. |
| FR-VL-04 | The vocabulary list shall be filterable by topic, CEFR band, date range, and review status (new, learning, mastered). | Must | Filters are accessible from the list header. Combinations of filters are supported. |
| FR-VL-05 | Each vocabulary entry shall display a spaced repetition status indicator showing when the word is next due for review. | Should | Status badge shows one of: Due now / Due today / Due in N days / Mastered. |
| FR-VL-06 | The user shall be able to organise vocabulary into named collections (e.g. 'Week 3 class', 'Computing vocab') in addition to automatic topic tags. | Should | Collections are user-defined. An entry can belong to multiple collections. Collections are selectable as the source for practice sessions. |
| FR-VL-07 | The system shall flag vocabulary entries that have not been reviewed within their scheduled SRS window. | Should | Overdue items are visually highlighted in the list and counted in the home dashboard. |

---

### 4.4 Practice Modes

LexiLearn offers two distinct practice modes: SRS-scheduled review (the default, intelligent mode) and Grind Mode (user-initiated intensive drilling). Both modes support visual flashcard and spoken formats.

| ID | Requirement | Priority | Acceptance Criteria |
|----|-------------|----------|---------------------|
| FR-PM-01 | The system shall implement a spaced repetition scheduling algorithm (SM-2 or equivalent) to determine the optimal review interval for each vocabulary entry. | Must | Each entry has a review interval that grows on correct responses and resets on incorrect responses. Algorithm must be documented in the codebase. |
| FR-PM-02 | SRS review sessions shall present vocabulary items due for review as visual flashcards with the option to flip from Spanish to English or English to Spanish. | Must | Default display is Spanish word on front, English translation on reverse. User can toggle direction globally or per session. |
| FR-PM-03 | SRS review sessions shall offer a spoken version: the system reads the Spanish word aloud via TTS and the user responds verbally, with STT used to check their answer. | Must | Spoken mode activatable per session. Correct/incorrect feedback delivered by voice and on-screen. |
| FR-PM-04 | The user shall self-rate their recall using a simple scale (Easy / Got it / Hard / Missed) after each flashcard, driving the SRS interval calculation. | Must | Rating buttons are large, clearly labelled, and accessible by keyboard. Voice command equivalents are supported ('easy', 'missed', etc.). |
| FR-PM-05 | The system shall provide a Grind Mode that allows the user to select a specific word set (topic, collection, or custom selection) and drill it intensively without SRS scheduling. | Must | Grind Mode entry point is clearly labelled and distinct from SRS mode. User selects source list before starting. Session continues until the user ends it or completes all items. |
| FR-PM-06 | Grind Mode shall display a live session score and streak counter during drilling. | Must | Score and streak update after each card. Displayed prominently but not in a distracting position. |
| FR-PM-07 | Grind Mode shall offer spoken pronunciation playback for each card so the user can hear correct Spanish before or after their response. | Must | Play button available on every card. Auto-play option available as a session setting. |
| FR-PM-08 | The home dashboard shall display the number of vocabulary items due for SRS review today, as a clear call-to-action. | Must | Due count is visible on the dashboard without scrolling. Zero-state message is encouraging, not guilt-inducing. |
| FR-PM-09 | Practice sessions shall allow the learner to pause and exit at any time, with progress saved to resume later. | Should | Paused session state persists for 24 hours. Resuming restores the remaining card queue. |
| FR-PM-10 | The system shall generate example sentences for vocabulary items during practice to provide contextual reinforcement, using the learner's topic preferences as the sentence context. | Should | Example sentence is displayed beneath the flashcard. It uses the learner's primary topic where possible. |

---

### 4.5 Accessibility and Dyslexia-First UI

Dyslexia-aware design is not an afterthought — it is a first-class requirement. Every UI decision must be evaluated against the four dyslexia impact areas identified for the primary persona: dense text, spelling output, working memory load, and phonological processing.

| ID | Requirement | Priority | Acceptance Criteria |
|----|-------------|----------|---------------------|
| FR-AX-01 | The system shall use a dyslexia-friendly font (OpenDyslexic or a similarly weighted sans-serif) as the default, with a user option to switch to a standard sans-serif. | Must | Font selector available in settings. Default is OpenDyslexic. Change applies immediately. |
| FR-AX-02 | The default text size shall be no smaller than 18px for body content, with a user-accessible size control offering at least three steps (default, large, extra-large). | Must | Text size setting persists across sessions. |
| FR-AX-03 | The system shall offer a high-contrast colour theme (dark text on cream/off-white, or white on very dark background) as the default, with a colour theme selector in settings. | Must | At least two themes available: standard and high contrast. Default is high contrast. |
| FR-AX-04 | All text content presented to the user shall be chunked into short segments of no more than two sentences or 30 words, with visible separation between chunks. | Must | AI tutor responses are broken into chunks before display. No block of body text exceeds 30 words without a visual break. |
| FR-AX-05 | Voice shall be the primary modality for all learner input. Every action achievable by typing must also be achievable by voice command. | Must | Voice command coverage documented. Core actions (start session, submit answer, add vocabulary, end session) are all voice-accessible. |
| FR-AX-06 | The system shall not require spelling as a measure of recall. Responses to vocabulary prompts shall be accepted by voice (STT) and assessed by semantic similarity, not exact spelling. | Must | STT responses are matched against vocabulary entries using fuzzy/phonetic matching, not exact string comparison. |
| FR-AX-07 | The system shall limit the number of vocabulary items introduced in a single tutor session to no more than 10 new words, to avoid working memory overload. | Must | Session configuration enforces a cap of 10 new vocabulary introductions. The cap is user-configurable (range 3–20). |
| FR-AX-08 | All phonics breakdowns of Spanish words shall use a chunked syllable display with audio accompaniment, not IPA or phonetic alphabet notation. | Must | Syllable chunks are visually separated with a hyphen or space. Each chunk is individually playable. |
| FR-AX-09 | The UI shall avoid animations, flashing elements, and rapid transitions that can cause cognitive load for dyslexic users. | Must | No animations faster than 300ms. No flashing or strobing elements. Transition effects limited to simple fades. |
| FR-AX-10 | The system shall provide line spacing of at least 1.5× and letter spacing of at least 0.12em for all body text. | Should | Line-height and letter-spacing are set in the design system and applied globally. Not overridable by browser defaults. |

---

## 5. Non-Functional Requirements

| ID | Category | Requirement | Target |
|----|----------|-------------|--------|
| NFR-01 | Performance / WebGPU | The LLM inference worker shall use WebGPU as the primary execution backend via WebLLM. WASM CPU execution is the fallback only. | WebGPU path active by default. WASM fallback engaged automatically when `navigator.gpu` is unavailable or returns a null adapter. |
| NFR-02 | Performance / WebGPU | Voice round-trip latency (STT worker + LLM worker + TTS worker) shall not exceed 3 seconds on hardware with WebGPU support. | P95 < 3s on dedicated GPU or Apple Silicon integrated GPU. Measured end-to-end from microphone release to first TTS audio byte. |
| NFR-03 | Performance / WebGPU | On hardware without WebGPU (WASM CPU fallback), voice round-trip latency shall not exceed 6 seconds, and a persistent "running on CPU — performance may be slower" indicator shall be shown. | P95 < 6s on WASM. Indicator visible at all times during CPU-mode sessions. |
| NFR-04 | Performance | The web application UI shell shall load and become interactive in under 2 seconds on standard broadband. Model weights load asynchronously after shell render, with a progress bar showing download and initialisation state. | Lighthouse Performance >= 85 for shell-only load. Model download does not block UI interactivity. |
| NFR-05 | Performance | The application shall remain functional on devices with at least 4GB RAM. A warning shall be shown before model download on devices where available GPU memory is below 2GB. | In-browser memory usage during active WebGPU inference shall not exceed 3GB including model weights. Tested on 4GB RAM device using WASM fallback. |
| NFR-06 | WebGPU / Browser | At startup the system shall call `navigator.gpu.requestAdapter()`. A null result triggers automatic WASM fallback with a non-blocking user notification. A failed adapter (e.g. device lost) during a session shall trigger graceful session pause and re-initialisation. | Null-adapter path tested on a browser with WebGPU disabled. Device-lost recovery tested by simulating GPU context loss. |
| NFR-07 | WebGPU / Browser | All three inference workers (LLM via WebLLM, STT via Transformers.js Whisper, TTS via Transformers.js SpeechT5 or Kokoro) shall run in dedicated Web Workers, entirely off the main UI thread. | Main thread frame rate shall remain above 30fps during active inference. Verified by Chrome DevTools performance trace. Zero blocking calls on the main thread from any inference operation. |
| NFR-08 | WebGPU / Browser | The Transformers.js STT and TTS pipelines shall be initialised with `device: 'webgpu'` and `dtype: 'fp16'` as the explicit primary configuration. The WASM fallback shall use `dtype: 'q8'`. No implicit device selection is permitted. | Both `device` and `dtype` are explicitly set in pipeline initialisation code. Auto-detection mode is not used. Confirmed in code review. |
| NFR-09 | WebGPU / Browser | Model weights (LLM, Whisper, TTS) shall be cached in the browser Cache API after first download. Subsequent sessions shall load from cache with no network requests for model files. | Verified by browser network inspector: zero model file bytes downloaded on second visit. Cache size displayed in settings so the user can manage storage. |
| NFR-10 | WebGPU / Browser | The application shall support Chrome 113+, Edge 113+, and Firefox 141+ on Windows (all WebGPU GA). Safari WebGPU is treated as progressive enhancement; WASM is the Safari baseline. Mobile browsers are not a v1.0 target but must not error on load. | QA matrix covers Chrome, Edge, and Firefox on both WebGPU and WASM paths. Safari tested on WASM path only. |
| NFR-11 | Privacy | In local WebGPU mode, no inference data (prompts, transcripts, vocabulary, audio) shall be transmitted to any external server. The browser network tab shall show zero AI-related outbound requests during a local session. | Verified by network inspector during a complete tutor session. Automated test asserts no fetch/XHR calls to non-local origins during inference. |
| NFR-12 | Privacy | Cloud LLM mode (OpenAI / Anthropic API) shall only activate after explicit user opt-in in settings, with a plain-language notice that conversation data will leave the device. Cloud mode credentials are stored only in the browser's encrypted settings store, never in plaintext. | Cloud toggle is off by default. Enabling it requires a two-step confirmation. No API keys appear in network requests in plaintext. |
| NFR-13 | LLM / AI | The default in-browser LLM model shall be Gemma 3 4B (4-bit quantised, ~2.5GB download) via WebLLM. Phi-4 mini is offered as an alternative for devices with less than 3GB available GPU memory. A model card is displayed before download showing size, quality notes, and minimum VRAM. | Model selection presented on first run. User can change model in settings. Model card content reviewed for accuracy before release. |
| NFR-14 | LLM / AI | All LLM, STT, and TTS models must be open-source or available under a licence permitting use in an open-source project. Model licences are documented in `README.md`. | No proprietary closed-weight models required. Licence check is part of the contribution review checklist. |
| NFR-15 | Multilingual | The application architecture shall support addition of a second target language without changes to the WebGPU worker pipeline. Language is a prompt-configuration and vocabulary-schema parameter only. | Confirmed by architecture review. Adding a language touches prompt templates and vocabulary schema only — no worker or inference code changes. |
| NFR-16 | Maintainability | The codebase shall be fully typed TypeScript. All three inference workers shall expose typed message-passing interfaces using discriminated union message schemas. No untyped `postMessage` calls are permitted. | `tsc --noEmit` passes with strict mode on CI. Worker message types defined as discriminated unions in a shared `worker-types.ts` module. |

---

## 6. User Stories

### 6.1 Onboarding and benchmarking

| ID | User story | Notes |
|----|------------|-------|
| US-01 | As a new user, I want the app to assess my Spanish level through a short spoken conversation so that my lessons start at the right difficulty without me having to read anything. | Maps to FR-OB-01, FR-OB-04. Diagnostic must be completable by voice alone. |
| US-02 | As a user who already knows my CEFR level, I want to skip the diagnostic and set my level manually so that I can get into lessons immediately. | Maps to FR-OB-02. |
| US-03 | As a user, I want to tell the app I am interested in computing so that all my Spanish lessons use tech-related vocabulary and examples. | Maps to FR-OB-03. Topics drive LLM prompt configuration. |

### 6.2 Tutor sessions

| ID | User story | Notes |
|----|------------|-------|
| US-04 | As a learner, I want to speak to the AI tutor and have it reply in Spanish with English explanations, at a difficulty matched to my A1 level, so that I feel challenged but not overwhelmed. | Maps to FR-TT-01, FR-TT-03. |
| US-05 | As a learner, I want the tutor to explain the difference between ser and estar as a brief side quest when I make a mistake, not as a full lecture, so I can learn the rule in context. | Maps to FR-TT-05. Side quests are dismissible and short. |
| US-06 | As a learner, I want to hear how 'computadora' is broken into syllables and hear each part spoken aloud so that I can pronounce it correctly without needing to read phonetic symbols. | Maps to FR-TT-07, FR-AX-08. |
| US-07 | As a learner, I want new vocabulary from my tutor session to be automatically collected and shown to me at the end so that I do not have to take notes during the lesson. | Maps to FR-TT-06. End-of-session confirmation flow. |
| US-08 | As a learner who recorded today's Spanish class on my phone, I want to upload the audio to LexiLearn and have it extract the new vocabulary for me. | Maps to FR-TT-10. Audio upload and transcription pipeline. |

### 6.3 Vocabulary management

| ID | User story | Notes |
|----|------------|-------|
| US-09 | As a learner, I want to see my full vocabulary list sorted by topic so that I can review what I have learned in each area. | Maps to FR-VL-01, FR-VL-04. |
| US-10 | As a learner, I want to say a Spanish word out loud and have it added to my vocabulary list so that I never have to type in Spanish. | Maps to FR-VL-02. Voice-first manual add. |
| US-11 | As a learner, I want to group this week's class vocabulary into a collection called 'Week 3' so that I can practise just those words before my next class. | Maps to FR-VL-06. |

### 6.4 Practice modes

| ID | User story | Notes |
|----|------------|-------|
| US-12 | As a learner, I want the app to tell me which words are due for review today and let me practise them without having to choose which ones to study. | Maps to FR-PM-01, FR-PM-08. SRS handles scheduling automatically. |
| US-13 | As a learner, I want to hear the Spanish word spoken aloud and say the English translation back to the app, so that I practise listening and recall without reading or typing. | Maps to FR-PM-03. Voice-first SRS review. |
| US-14 | As a learner who has an exam tomorrow, I want to enter Grind Mode and drill my entire 'Week 3' vocabulary collection back-to-back until I feel confident. | Maps to FR-PM-05, FR-PM-06, FR-PM-07. |
| US-15 | As a learner in Grind Mode, I want to see my current streak and score so that I stay motivated during intensive drilling. | Maps to FR-PM-06. |

### 6.5 Accessibility

| ID | User story | Notes |
|----|------------|-------|
| US-16 | As a dyslexic learner, I want the app to use a dyslexia-friendly font and large, well-spaced text by default so that reading on screen is comfortable from the start. | Maps to FR-AX-01, FR-AX-02, FR-AX-10. |
| US-17 | As a learner who struggles with working memory, I want each lesson to introduce no more than 10 new words so that I do not leave the session feeling overwhelmed. | Maps to FR-AX-07. |
| US-18 | As a learner, I want to say 'computadora' close enough and have the app mark it as correct even if my pronunciation is slightly off, so that I am not penalised for being imperfect. | Maps to FR-AX-06. Phonetic/fuzzy matching on voice responses. |

---

## 7. System Architecture Overview

### 7.1 Design principle: serverless by default

LexiLearn runs primarily inside the browser, with Convex as the backend database and sync layer. All AI inference — LLM, STT, and TTS — executes on the user's GPU via WebGPU using Web Workers. Vocabulary lists, SRS state, and session data are persisted in Convex and synced in real time across devices. A Bun server is only needed for the optional cloud LLM credential proxy; there is no other backend to deploy.

### 7.2 Browser runtime components

- **Main UI thread:** TypeScript / React app, dyslexia design system, SRS scheduler, Convex client (real-time subscriptions and mutations)
- **LLM Web Worker:** WebLLM (`@mlc-ai/web-llm`), running Gemma 3 4B or Phi-4 mini via WebGPU. Exposes an OpenAI-compatible streaming API over `postMessage`
- **STT Web Worker:** Transformers.js v4 (`@huggingface/transformers`), Whisper tiny or base model, `device: 'webgpu'`, `dtype: 'fp16'`. Accepts `Float32Array` audio at 16kHz, returns transcript text
- **TTS Web Worker:** Transformers.js v4, SpeechT5 or Kokoro model for Spanish, `device: 'webgpu'`, `dtype: 'fp16'`. Returns synthesised audio as `Float32Array`
- **Database (Convex):** Vocabulary entries, SRS schedules, session transcripts, and user profile stored in Convex. The Convex TypeScript client runs in the browser; no separate API layer is needed. Optimistic updates keep the UI responsive offline; sync resumes on reconnect
- **Model weight cache:** LLM, Whisper, and TTS model files cached in the browser Cache API after first download. Never sent to Convex
- **Cloud LLM proxy (optional, opt-in only):** Minimal Bun server acting as a credential proxy to OpenAI / Anthropic API. Only deployed if the user enables cloud mode. Uses Bun's native `fetch` and HTTP server — no Express or additional framework required

### 7.3 WebGPU initialisation and fallback

At startup, before any worker initialisation, the application runs a capability check:

```typescript
const adapter = await navigator.gpu?.requestAdapter();
const backend: 'webgpu' | 'wasm' = adapter ? 'webgpu' : 'wasm';
```

The result is passed to all three workers as their `device` configuration. If `backend === 'wasm'`, a non-blocking banner is shown:

> "LexiLearn is running on your CPU. Performance may be slower than usual. [Learn more]"

No session features are disabled in WASM mode — performance is degraded but the experience is complete.

### 7.4 Worker message interface

All three workers communicate with the main thread via typed discriminated union messages. No untyped `postMessage` calls are permitted.

```typescript
// LLM worker (WebLLM — OpenAI-compatible streaming)
import { CreateWebWorkerMLCEngine } from '@mlc-ai/web-llm';

const engine = await CreateWebWorkerMLCEngine(
  new Worker(new URL('./llm-worker.ts', import.meta.url), { type: 'module' }),
  'gemma-3-4b-it-q4f16_1-MLC',
  { initProgressCallback: (progress) => updateLoadingUI(progress) }
);

// STT worker (Transformers.js v4 — explicit WebGPU)
const sttPipeline = await pipeline('automatic-speech-recognition', 'openai/whisper-base', {
  device: 'webgpu',
  dtype: 'fp16',
});

// TTS worker (Transformers.js v4 — explicit WebGPU)
const ttsPipeline = await pipeline('text-to-speech', 'onnx-community/Kokoro-82M-ONNX', {
  device: 'webgpu',
  dtype: 'fp16',
});
```

### 7.5 LLM task interface

The LLM adapter is domain-agnostic. It receives the active `ContentPack` as context and delegates all subject-specific behaviour to the pack's prompt templates. The same interface serves a Spanish language session, a computer engineering terminology session, or any future pack without code changes.

```typescript
// All operations receive the active pack so prompt construction is pack-driven
generateTutorResponse(
  pack: ContentPack,
  sessionContext: SessionContext,
  userInput: string
): Promise<string>

extractItems(
  pack: ContentPack,
  transcript: string
): Promise<KnowledgeItemCandidate[]>   // renamed from VocabularyCandidate — covers vocab, concepts, procedures

generateExampleUsage(
  pack: ContentPack,
  item: string,
  topic: string,
  level: string                         // string, not CEFRBand — supports custom level scales
): Promise<string>

administeredBenchmark(
  pack: ContentPack,
  exchanges: Exchange[]
): Promise<LevelResult>                 // { level: string; scale: LevelScale }
```

When cloud mode is enabled, the same interface is fulfilled by a fetch call to the Bun proxy server — the application code is identical; only the worker implementation resolves differently.

### 7.6 Convex schema (domain-agnostic)

```typescript
// vocabulary / knowledge items — one table serves all packs
defineTable({
  packId: v.string(),          // e.g. 'lang-spanish', 'domain-compsci'
  userId: v.id('users'),
  term: v.string(),            // the word, concept, or procedure name
  definition: v.string(),      // translation, explanation, or description
  exampleUsage: v.string(),    // example sentence or usage in context
  topicTag: v.string(),        // topic domain within the pack
  level: v.string(),           // CEFR band OR custom level label — never an enum
  source: v.union(v.literal('auto'), v.literal('manual')),
  addedAt: v.number(),
  srsState: v.optional(SrsStateValidator),  // inline or separate table — see OQ6
})
```

> **Recommended models (v1.0):** LLM: `gemma-3-4b-it-q4f16_1-MLC` via WebLLM (~2.5GB). STT: `openai/whisper-base` via Transformers.js (~145MB). TTS: `onnx-community/Kokoro-82M-ONNX` via Transformers.js (~320MB, English-primary; Spanish TTS falls back to browser `SpeechSynthesis` API until a suitable ONNX Spanish model is confirmed).

---

## 8. Suggested Delivery Milestones

| Milestone | Target | Scope |
|-----------|--------|-------|
| M1 — Foundation | Sprint 1–2 | TypeScript monorepo, `ContentPack` interface + registry, `lang-spanish` and `domain-compsci` pack stubs, dyslexia design system, WebGPU detection + WASM fallback, LLM worker with WebLLM (Gemma 3 4B), basic text-only tutor driven by active pack prompt |
| M2 — Voice core | Sprint 3–4 | STT worker (Transformers.js Whisper, `device: 'webgpu'`), TTS worker (Transformers.js SpeechT5/Kokoro, `device: 'webgpu'`), full voice round-trip, CEFR benchmark diagnostic, topic selection |
| M3 — Knowledge engine | Sprint 5–6 | Domain-agnostic Convex schema (`packId`, `level` as string), auto item extraction from LLM worker using `extractItems`, manual add via voice + text, knowledge list view with filters, FSRS/SM-2 SRS engine wired to Convex mutations, pack namespace isolation verified |
| M4 — Practice modes | Sprint 7–8 | SRS flashcard mode (visual + spoken), Grind Mode with score and streak, session scoring, home dashboard with due count, audio class upload + Whisper transcription |
| M5 — Polish and ship | Sprint 9–10 | Dyslexia UI audit, phonics display (language packs) + concept display (domain packs), chunked text, first-load model download UX, optional Bun cloud proxy, Convex production setup, `CONTENT_PACK_GUIDE.md`, external contributor pack test, README + CONTRIBUTING.md, public release |

---

## 9. Open Questions and Decisions Required

> These items are unresolved at time of writing and will affect architecture or scope. Each must be decided before the relevant milestone begins.

1. **Frontend framework:** React, Svelte, or Vue? Recommendation: React with typed component library for contributor familiarity. All three work with Web Worker `postMessage` patterns and Content Pack context providers.

2. **SRS algorithm:** SM-2 (simple, well-understood) or FSRS (newer, higher accuracy)? FSRS is recommended but requires a more complex implementation. Both are TypeScript modules that write to Convex via mutations — no backend change required either way.

3. **In-browser LLM model selection:** Gemma 3 4B (recommended default, ~2.5GB) vs Phi-4 mini (~2.2GB, faster on lower VRAM). Consider offering both and letting the user choose at first run based on their hardware. WebLLM supports both natively.

4. **Spanish TTS:** No production-quality ONNX Spanish TTS model has been confirmed for Transformers.js as of May 2026. Options: (a) use browser `SpeechSynthesis` API with `es-ES` voice as interim, (b) wait for a Kokoro multilingual ONNX release, (c) ship English TTS only and use `SpeechSynthesis` for Spanish. Must be resolved before M2.

5. **Whisper model size for STT:** `whisper-tiny` (~75MB, faster, lower accuracy) vs `whisper-base` (~145MB, better accuracy on accented speech). Given the dyslexia context — where pronunciation may be non-standard — `whisper-base` is recommended despite the larger download.

6. **Convex schema design:** Vocabulary entries will grow over time. Decide whether SRS interval data lives as a sub-document on the vocabulary entry (simpler) or as a separate `srs_state` table joined by entry ID (more flexible for future algorithm changes). Decide before M3.

7. **Cloud mode credential handling:** If cloud mode is offered, API keys must not be stored in plaintext. The Bun proxy server is the recommended approach — the user configures their key once in settings, the Bun server stores it server-side and proxies requests. Alternative: store an encrypted key in Convex user profile. Decide before M5.

8. **Licence:** MIT (maximum permissiveness) vs Apache 2.0 (patent protection). Either is appropriate for an open-source education tool.

9. **Content safety:** Should LLM responses be filtered for appropriateness? The primary persona is an adult, but the system could be used by younger learners. The in-browser model has no server-side content filter — a client-side output check may be needed.

10. **`domain-compsci` level scale:** What levels should the computer engineering domain pack use? Options: (a) Beginner / Intermediate / Advanced / Expert matching informal developer seniority, (b) align to a formal framework like ACM CS curricula levels, (c) a custom LexiLearn scale. The level labels appear in the UI and are stored in Convex — decide before M1 pack stub is written.

11. **Knowledge item types beyond vocabulary:** The `domain-compsci` pack will include concepts (e.g. "what is a hash table") and potentially procedures (e.g. "steps to implement binary search"). The `ContentPack` interface supports `itemType: 'vocabulary' | 'concept' | 'procedure'`, but the flashcard and Grind Mode UI may need variant layouts for non-vocabulary items. Decide scope before M4.

---

## 10. Glossary

| Term | Definition |
|------|------------|
| Content Pack | A TypeScript configuration file conforming to the `ContentPack` interface. Encapsulates all subject-specific behaviour for a language, topic domain, or learning domain. Adding a new pack requires no changes to workers, Convex schema, or UI components. |
| Knowledge item | The generic term for an item in the learner's collection. In a language pack, knowledge items are vocabulary entries. In a domain pack, they may be concepts, procedures, or terms. All stored in the same Convex table with a `packId` field. |
| CEFR | Common European Framework of Reference for Languages. A six-level scale (A1, A2, B1, B2, C1, C2) used to describe language proficiency. A1 is beginner; C2 is mastery. |
| Grind Mode | LexiLearn's intensive drilling mode. The user selects a word set and drills it repeatedly, back-to-back, until they end the session. Not governed by SRS scheduling. |
| Side quest | A brief, contextual explanation surfaced by the tutor when the learner encounters an unfamiliar construct — a grammar rule in a language pack, a foundational concept in a domain pack (e.g. explaining what a pointer is mid-way through a data structures session). Named to frame these detours as a reward/discovery rather than a chore. |
| SM-2 | SuperMemo 2 algorithm. An established spaced repetition scheduling algorithm that adjusts review intervals based on self-rated recall difficulty. |
| FSRS | Free Spaced Repetition Scheduler. A more modern SRS algorithm offering improved scheduling accuracy compared to SM-2. |
| SRS | Spaced Repetition System. A learning technique that schedules vocabulary review at increasing intervals, with struggling items reviewed more frequently than well-known ones. |
| STT | Speech-to-Text. Converts spoken audio to a text transcript. LexiLearn uses the Whisper model via Transformers.js v4, running in-browser on WebGPU. |
| TTS | Text-to-Speech. Converts text to spoken audio. LexiLearn uses SpeechT5 or Kokoro via Transformers.js v4 on WebGPU. Spanish TTS falls back to the browser SpeechSynthesis API where a WebGPU-compatible Spanish model is unavailable. |
| Transformers.js | Hugging Face's JavaScript ML library (v4). Used in LexiLearn for the STT and TTS Web Workers. Supports `device: 'webgpu'` for GPU-accelerated inference directly in the browser with no server. |
| Vocabulary candidate | A Spanish word or phrase detected by the LLM during transcript analysis that may be worth adding to the learner's vocabulary list. Candidates are shown for user confirmation before being saved. |
| Bun | A fast JavaScript/TypeScript runtime used for the optional cloud LLM credential proxy server. Chosen for its native TypeScript support, built-in HTTP server, and fast cold-start time. No Express or additional framework is required. |
| Convex | A real-time backend-as-a-service database used for vocabulary lists, SRS state, session transcripts, and user profile. The Convex TypeScript client runs in the browser with no separate API layer. Supports optimistic updates and offline-capable sync. |
| WebGPU | A browser API providing direct access to the device's GPU for general compute. LexiLearn uses WebGPU as the primary inference backend for all three AI workers (LLM, STT, TTS). Available in Chrome 113+, Edge 113+, and Firefox 141+ on Windows. |
| WebLLM | An open-source JavaScript library by the MLC AI team that runs quantised LLMs entirely in the browser using WebGPU. Exposes an OpenAI-compatible API. Used in LexiLearn for the LLM Web Worker. |
| Whisper | OpenAI's open-source automatic speech recognition model. LexiLearn uses the `whisper-base` variant via Transformers.js v4 in the browser, accelerated by WebGPU. |
| WASM | WebAssembly. The CPU-based fallback runtime when WebGPU is unavailable. Inference is 3–10× slower than WebGPU but supports all browsers and devices. |

---

*End of document — LexiLearn PRD v1.3 DRAFT — May 2026*
