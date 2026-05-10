# ARCHITECTURE.md — LexiLearn

This document explains *why* the architecture is shaped the way it is. [LexiLearn_PRD_v1.3.md](LexiLearn_PRD_v1.3.md) is the product source-of-truth; [CLAUDE.md](CLAUDE.md) is the engineering contract; [DESIGN.md](DESIGN.md) is the visual design system. This file sits between them — the place where architectural decisions are recorded with their reasoning.

When making a non-trivial change, update this file before writing the code.

---

## 1. Architecture at a glance

```
┌─────────────────────────────────────────────────────────────────┐
│                         Browser (user device)                    │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Main thread  —  Next.js client (apps/web)                 │ │
│  │  • Dyslexia-first UI (packages/ui)                         │ │
│  │  • Active Content Pack (packages/content)                  │ │
│  │  • SRS scheduler (packages/srs)                            │ │
│  │  • Convex client (real-time subs + optimistic mutations)   │ │
│  │  • WebGPU capability check at boot                         │ │
│  └─────┬───────────────┬───────────────┬──────────────────────┘ │
│        │ postMessage   │ postMessage   │ postMessage            │
│  ┌─────▼─────┐   ┌─────▼─────┐   ┌─────▼─────┐                  │
│  │ LLM Worker│   │ STT Worker│   │ TTS Worker│                  │
│  │  WebLLM   │   │ Whisper   │   │ Kokoro/   │                  │
│  │  Gemma 3  │   │  base     │   │ SpeechT5  │                  │
│  │  WebGPU   │   │  WebGPU   │   │  WebGPU   │                  │
│  └───────────┘   └───────────┘   └───────────┘                  │
│        ▲ Cache API: model weights cached after first download   │
└────────┼────────────────────────────────────────────────────────┘
         │ HTTPS (Convex client only — never inference data)
         ▼
┌────────────────────┐         ┌─────────────────────────────────┐
│      Convex        │         │  Next.js Route Handlers (Bun)   │
│  • knowledgeItems  │         │  • Cloud LLM proxy (opt-in only)│
│  • srsState        │         │  • No other server logic        │
│  • sessions        │         └─────────────────────────────────┘
│  • userProfile     │
└────────────────────┘
```

Two server-side components: **Convex** (always) and **Next.js Route Handlers** (only when a user opts into cloud LLM). No other backend exists.

## 2. Why these choices

### Bun + Next.js + Convex

- **Bun** — locked by PRD v1.2. Fast cold start, native TypeScript, built-in test runner, `bun fmt`/`bun lint` remove a tooling layer.
- **Next.js (App Router)** — chosen over Vite because we need API routes for the optional cloud LLM proxy and likely for future admin/marketing surfaces. Running Next.js on Bun is supported. The downside (heavier than Vite for a client-heavy PWA) is acceptable because the inference workers are the heavy lifting; Next.js mainly serves the shell.
- **Convex** — locked by PRD v1.2. Real-time sync, optimistic updates, no separate API layer, generated types. Replaces the IndexedDB-only approach.
- **Tailwind v4** — the dyslexia design system is mostly a constrained token set (font sizes, line-heights, contrast pairs, animation caps). Tailwind makes those tokens enforceable via theme config rather than vigilance.
- **Radix UI primitives** — accessibility built-in for menus, dialogs, popovers. Voice commands wrap around Radix state.

### Workers everywhere for inference

The PRD requires UI thread to stay above 30fps during inference (NFR-07). Three dedicated workers:

- **LLM** — `@mlc-ai/web-llm` exposes an OpenAI-compatible streaming API. Spawned via `CreateWebWorkerMLCEngine`.
- **STT** — Transformers.js v4 Whisper, `device: 'webgpu', dtype: 'fp16'`.
- **TTS** — Transformers.js v4 Kokoro/SpeechT5, same device/dtype config. Spanish TTS open question (see §6 OQ-4).

Each worker is split into:

- `logic/` — pure functions (prompt construction, response parsing, timing, fuzzy match). Unit-tested with `bun test`. Counts toward 80% coverage.
- `worker.ts` — `postMessage` shell, model loading, lifecycle. Cannot be unit-tested without mocking WebGPU; covered by Playwright integration tests in `e2e/` instead.

This split is the answer to your "unsure about worker testing" question. It lets us hit 80% coverage on worker logic without simulating WebGPU in CI.

### Domain-agnostic data model

Per PRD v1.3, the `knowledgeItems` table replaces the v1.2 `vocabulary` table. Every row carries `packId` and a string `level` (CEFR for language packs; custom labels for domain packs). One table serves Spanish vocabulary, computer-science concepts, medical terminology, and anything future packs introduce.

The Content Pack registry (`packages/content/src/registry.ts`) is the only file that knows what packs exist. Adding a pack = create a file + add a line. No worker, schema, or UI change.

## 3. Package boundaries

| Package | Owns | Imports from | Never imports |
|---|---|---|---|
| `apps/web` | Routes, layouts, page composition | All `@lexilearn/*` | WebLLM, Transformers.js (use workers) |
| `@lexilearn/content` | Pack types, registry, packs | Nothing internal | Convex, UI, workers |
| `@lexilearn/convex` | Schema, queries, mutations | `@lexilearn/content` (for type imports only) | UI, workers |
| `@lexilearn/srs` | FSRS, scheduler interface | Nothing internal | Convex, UI, workers |
| `@lexilearn/workers` | Worker logic + shells | `@lexilearn/content` | UI, Convex |
| `@lexilearn/ui` | Tokens + design primitives | `@lexilearn/content` (for level/topic display) | Workers, Convex |
| `@lexilearn/testing` | Fixtures, worker mocks | All | App-specific code |
| `@lexilearn/config` | tsconfig, lefthook, shared bun config | Nothing | Anything |

Cycles are forbidden. Lefthook runs a workspace-graph check pre-commit.

## 4. Data flow — a tutor session

1. User opens app. Main thread runs `navigator.gpu.requestAdapter()`. Result → `backend: 'webgpu' | 'wasm'`.
2. Active `ContentPack` is loaded from registry (default: last selected, or `lang-spanish`).
3. Three workers spawn. First-load: model weights downloaded with progress UI; cached in Cache API. Subsequent loads: zero network.
4. User taps "Start session" or speaks "start". Voice input via STT worker → text → tutor adapter (`@lexilearn/workers/llm`).
5. Tutor adapter calls `generateTutorResponse(pack, sessionContext, userInput)`. Pack provides the system prompt; nothing in the adapter is Spanish-specific.
6. LLM streaming response → TTS worker → audio playback. Transcript chunked per FR-AX-04 (≤30 words / chunk, line-height 1.5×, letter-spacing 0.12em).
7. On session end, `extractItems(pack, transcript)` returns `KnowledgeItemCandidate[]`. Confirmation UI shown. Confirmed items → Convex mutation → `knowledgeItems` table → SRS scheduler initialises a row in `srsState`.
8. Convex subscriptions push the new items into the vocabulary list view in real time.

## 5. SRS storage decision (OQ-6 — recommended)

Two tables, joined by `knowledgeItemId`:

```typescript
// knowledgeItems — the item itself
defineTable({
  packId: v.string(),
  userId: v.id('users'),
  term: v.string(),
  definition: v.string(),
  exampleUsage: v.string(),
  topicTag: v.string(),
  level: v.string(),
  source: v.union(v.literal('auto'), v.literal('manual')),
  addedAt: v.number(),
})

// srsState — scheduling state, evolves independently
defineTable({
  knowledgeItemId: v.id('knowledgeItems'),
  userId: v.id('users'),
  algorithm: v.union(v.literal('fsrs'), v.literal('sm2')),
  state: v.any(),                    // FSRS / SM-2 specific blob — schema-validated by SrsScheduler
  dueAt: v.number(),                 // for fast "due today" queries
  lastReviewedAt: v.optional(v.number()),
})
```

Reasoning:

- FSRS state is meaningfully larger than SM-2 (4+ floats vs 2). Embedding it on the item bloats every read.
- The SRS algorithm is pluggable (`SrsScheduler` interface in `packages/srs`). A separate table makes algorithm migrations atomic — write new state, switch the read.
- `dueAt` indexed on `srsState` makes the home dashboard "due today" query O(log n) without scanning every item.

## 6. Open decisions (PRD §9 — pending sign-off)

| OQ | Decision | Status |
|---|---|---|
| OQ-1 Frontend | **Next.js (App Router) on Bun** | Locked |
| OQ-2 SRS algorithm | **FSRS** via `ts-fsrs` behind `SrsScheduler` interface | Recommended — sign-off needed |
| OQ-3 LLM model | **Gemma 3 4B** default; offer Phi-4 mini at first run for low-VRAM devices | Per PRD NFR-13 |
| OQ-4 Spanish TTS | Use browser `SpeechSynthesis` (`es-ES`) as interim. Watch for Kokoro multilingual ONNX. **Resolve before M2.** | Open |
| OQ-5 Whisper size | **`whisper-base`** (145MB) — better with non-standard pronunciation, important for the dyslexia persona | Recommended |
| OQ-6 SRS storage | **Separate `srs_state` table** | Recommended — see §5 |
| OQ-7 Cloud creds | Next.js Route Handler proxy. User configures key in settings; key stored server-side only. Encryption at rest TBD with hosting choice. | Recommended |
| OQ-8 License | **TBD** | Open |
| OQ-9 Content safety | Client-side output check after LLM response, before TTS, using a small safety filter prompt. Cheap; runs in the LLM worker. | Recommended |
| OQ-10 compsci levels | **Beginner / Intermediate / Advanced / Expert** | Recommended |
| OQ-11 Item type variants | M4 ships flashcard layout for `vocabulary`; `concept` and `procedure` get richer card layouts in a follow-up. Schema is ready now; UI catches up. | Recommended |

Anything marked "Recommended" goes in this table and gets re-decided in a PR before the relevant milestone. Don't silently resolve them in code.

## 7. Decision log

Append a row each time an architectural decision is made or revised. Date in ISO 8601.

| Date | Decision | Rationale | Supersedes |
|---|---|---|---|
| 2026-05-10 | Next.js on Bun chosen over Vite | Need API routes for cloud LLM proxy; consolidates server surface | — |
| 2026-05-10 | Worker logic split: `logic/` (unit) + `worker.ts` (E2E) | Achieves 80% coverage without WebGPU in CI | — |
| 2026-05-10 | Per-package coverage thresholds, not aggregate | Prevents one well-tested package masking a bare one | — |
| 2026-05-10 | Cloud LLM proxy is a Next.js Route Handler, not a separate Bun server | Simpler ops; same Bun runtime | PRD §7.2 (which kept it separate) |
| 2026-05-10 | Workers package's main entry only re-exports pure utilities and types; heavy adapters import from subpath barrels (`@lexilearn/workers/llm`, `/stt`) | Webpack walks every static import edge in Next.js builds. Re-exporting `createLlmAdapter` / `createSttAdapter` from the main entry pulled WebLLM and Transformers.js into every page bundle (and broke the build on Transformers.js's dynamic-require surface). Constraining the main entry keeps consumer bundles small and bypasses webpack's resolution issue. | Original `packages/workers/src/index.ts` design |
| 2026-05-10 | M2 STT runtime stubbed; live Transformers.js Whisper deferred to a follow-up | Webpack 5 (Next.js 15) cannot statically resolve Transformers.js v3 dynamic-require paths in the worker bundle. The architectural surface (worker shell, adapter, logic, message contracts, tests) ships in M2 and is fully unit-tested; live wiring requires either a custom Worker entry point in `apps/web/public/` or migration to Turbopack for `next build`. Tracked as a follow-up. Voice-input UI surfaces the state to the user; text tutor (FR-TT-02) remains the working path. | n/a — initial M2 plan |
| 2026-05-10 | LLM stack swapped: WebLLM → Transformers.js v4; default model Gemma 4 E2B (`onnx-community/gemma-4-E2B-it-ONNX`) | (1) Gemma 4 isn't on the MLC HF registry — WebLLM literally cannot load it. (2) `webml-community/Gemma-4-WebGPU` (the official reference) runs Gemma 4 via Transformers.js, not WebLLM. (3) We already use Transformers.js for STT — consolidating onto one in-browser inference library removes the WebLLM dep entirely. The PRD's Gemma 3 4B target shifts to Gemma 4 E2B which is multimodal (text + audio) and newer. | PRD §7.6 (Gemma 3 4B via WebLLM); M1 LLM worker built on WebLLM |
| 2026-05-10 | Next.js upgraded 15.1.4 → 16.2.6; webpack config replaced with Turbopack `resolveAlias` | Next 16 enables Turbopack by default. The previous webpack config (onnxruntime-node alias + `.node` ignore-loader rule) is now dead weight and the build errors out if left in. Turbopack also resolves the dynamic-require issue that forced the M2 STT stub — STT is now live via the same lazy-import pattern as the LLM. | M2 STT stub (now retired), M0 webpack config |
| 2026-05-10 | M3 Convex `_generated/*` stubbed by hand; package excluded from workspace typecheck | Convex codegen is produced by `bunx convex dev` against the user's deployment; it can't run in the build pipeline pre-deploy. Hand-stubs keep the package importable so the rest of the monorepo type-checks; `convex dev` overwrites with real types when the user deploys. | First M3 plan that ran `tsc` on convex/ directly |
| 2026-05-10 | M3/M4 LocalStorage fallback for items + SRS state when Convex isn't configured | The user has to run `bunx convex dev` once with their account before Convex persistence works. Until then, the app needs to be testable end-to-end (manual add → dashboard due count → practice → rate → re-schedule). `apps/web/lib/items-store.ts` mirrors the Convex query/mutation shapes 1:1; switching to Convex is a 1-file swap when the user configures `NEXT_PUBLIC_CONVEX_URL`. | n/a — fills the deploy gap |
| 2026-05-10 | M5 cloud LLM Route Handlers shipped as gated stubs (403 without opt-in cookie, 503 without env secret) | Per OQ-7. Real implementation needs the user's encrypted API key roundtrip via Convex which depends on a deployed Convex instance. Stubs preserve the surface and the security posture (NFR-12) so adding the real provider integration is a fill-in-the-body change. | First M5 plan |
| 2026-05-10 | Default LLM rolled back from Gemma 4 E2B (3.2GB) to Gemma 3 1B (~730MB) | Gemma 4 E2B's combined decoder + embed + audio_encoder + vision_encoder hit ~3.2GB GPU memory. With KV cache and tab memory on top, Chrome on Apple Silicon OOM-killed the tab. Gemma 3 1B is text-only, ~4.4× smaller, same family for prompt-engineering consistency, and matches the PRD §7.6 Gemma-3-family target. Quality drop is real (1B vs 2B-effective params); cloud-LLM toggle in /settings remains the escalation path. Switch back when MLC compiles a smaller Gemma 4 variant or when we sort selective-component loading for the multimodal arch. | Gemma 4 swap (earlier same day) |

## 8. Things explicitly NOT in scope (architectural)

These have come up in discussion or were tempting and were deliberately rejected.

- **No Redux / Zustand.** Convex client subscriptions handle remote state. React `useState` + context for UI-local state. Revisit only if a real cross-component coordination problem appears.
- **No tRPC.** Convex provides typed end-to-end queries already.
- **No Storybook for `apps/web` components.** Storybook is for `packages/ui` only — primitives, not page compositions.
- **No micro-frontends, no module federation.** The repo is small.
- **No service worker beyond what Next.js + Cache API give us.** Offline-first is achieved by Convex client + cached model weights, not by a custom SW.
- **No GraphQL.** Convex.
- **No alternative DB.** Convex is locked. Self-hosting is post-v1.0 (PRD §3.2).

## 9. Glossary cross-reference

Architectural terms defined in [PRD §10](LexiLearn_PRD_v1.3.md). Engineering-only terms:

- **Worker logic / worker shell** — see §2 above. The split that makes inference workers testable.
- **Pack namespace** — every Convex `knowledgeItems` row carries `packId`. Switching packs in the UI changes the filter; data is never deleted (FR-CP-04).
- **Capability check** — the `navigator.gpu.requestAdapter()` call at app boot. Result drives every worker's device config (NFR-06, NFR-08).
