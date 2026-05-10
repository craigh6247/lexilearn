# CLAUDE.md — LexiLearn Engineering Guide

This file is loaded into every Claude Code session in this repo. It is the contract for how code is written, tested, and structured.

- [LexiLearn_PRD_v1.3.md](LexiLearn_PRD_v1.3.md) — product intent (the *what*)
- [ARCHITECTURE.md](ARCHITECTURE.md) — architectural rationale and decision log (the *why*)
- [DESIGN.md](DESIGN.md) — visual design system in the Google Stitch DESIGN.md format: colours, typography, spacing, components, motion. Every UI decision MUST come from here. Do not hardcode values that DESIGN.md defines.

---

## 1. What this project is

LexiLearn is an open-source, browser-native, dyslexia-first adaptive learning platform. All AI inference (LLM, STT, TTS) runs locally on the user's GPU via WebGPU. Convex provides real-time persistence. The architecture is **serverless by default** — the only server-side code is optional Next.js Route Handlers that proxy cloud LLM credentials when a user opts in.

The platform is **domain-agnostic by construction**: language learning is one Content Pack, computer-science terminology is another. Never write code that assumes Spanish, or vocabulary, or CEFR. Everything subject-specific lives in `packages/content`.

## 2. Tech stack — locked decisions

| Concern | Choice | Why |
|---|---|---|
| Runtime | **Bun** (latest stable, pinned in `.bun-version`) | PRD v1.2 lock-in |
| Language | **TypeScript strict** | NFR-16 |
| Monorepo | **Bun workspaces** | Native, no extra tooling |
| Framework | **Next.js (App Router)** on Bun | UI + Route Handlers in one |
| Styling | **Tailwind CSS** + Radix UI primitives | Dyslexia tokens enforced via theme |
| Database | **Convex** | PRD v1.2 lock-in; real-time + offline-capable |
| In-browser LLM | **WebLLM** (`@mlc-ai/web-llm`) — Gemma 3 4B default | NFR-13 |
| In-browser STT/TTS | **Transformers.js v4** (`@huggingface/transformers`) | PRD §7.4 |
| SRS | **FSRS** via `ts-fsrs` (pluggable behind interface) | OQ2 — pending sign-off |
| Lint + format | **`bun lint` + `bun fmt`** (Bun-native) | One toolchain |
| Pre-commit | **Lefthook** | No Node dep, fast |
| Tests (unit) | **`bun test`** | Bun-native, fast |
| Tests (E2E) | **Playwright** with mocked workers in CI | WebGPU not in CI runners |
| Component playground | **Storybook** | Design-system package |
| CI | **GitHub Actions** | |
| Branching | **Trunk-based**, short-lived PR branches | |
| Commit convention | **TBD** — do not invent a style; ask before standardising | |
| License | **TBD** (MIT vs Apache 2.0 — see PRD §9 OQ8) | |

**Versions are pinned** (no `^` or `~` ranges) in every `package.json`. Always upgrade to the latest stable when adding a dep.

## 3. Repository layout

```
lexilearn/
├── apps/
│   └── web/                         # Next.js App Router app
│       ├── app/                     # Routes, layouts, pages
│       ├── components/              # App-specific UI (composes packages/ui)
│       └── public/                  # Static assets, model card images
├── packages/
│   ├── content/                     # Content Pack system — the extensibility core
│   │   ├── src/
│   │   │   ├── types.ts             # ContentPack, TopicPack, LevelScale, PhonicsRuleSet, KnowledgeItemCandidate
│   │   │   ├── registry.ts          # All packs registered here (one line per pack — FR-CP-02)
│   │   │   └── packs/
│   │   │       ├── lang-spanish.ts  # Ships in v1.0
│   │   │       └── domain-compsci.ts# Ships in v1.0
│   │   └── tests/
│   ├── convex/                      # Convex schema + functions (single Convex deployment)
│   │   ├── schema.ts                # Domain-agnostic — see PRD §7.6
│   │   ├── knowledgeItems.ts        # Queries/mutations for items (renamed from "vocabulary")
│   │   ├── srsState.ts              # Separate srs_state table — OQ6 recommendation
│   │   ├── sessions.ts              # Session transcripts, paused-session resume
│   │   └── _generated/              # Convex codegen — not coverage-counted
│   ├── srs/                         # FSRS implementation behind SrsScheduler interface
│   │   ├── src/
│   │   │   ├── scheduler.ts         # SrsScheduler interface (FSRS impl, swap-in for SM-2)
│   │   │   └── fsrs.ts
│   │   └── tests/
│   ├── workers/                     # LLM, STT, TTS workers + their pure logic
│   │   ├── src/
│   │   │   ├── messages.ts          # Discriminated-union message types — NFR-16
│   │   │   ├── llm/
│   │   │   │   ├── logic/           # Prompt construction, response parsing — pure, unit-tested
│   │   │   │   └── worker.ts        # postMessage shell, integration-tested only
│   │   │   ├── stt/{logic,worker.ts}
│   │   │   └── tts/{logic,worker.ts}
│   │   └── tests/
│   ├── ui/                          # Design system: tokens + primitives + dyslexia rules
│   │   ├── src/
│   │   │   ├── tokens/              # Type scale, contrast palette, line-height, letter-spacing
│   │   │   └── components/          # Buttons, cards, transcript chunk, syllable display, etc.
│   │   └── stories/                 # Storybook
│   ├── testing/                     # Shared fixtures, worker mocks for Playwright
│   └── config/                      # tsconfig.base.json, lefthook.yml, shared bun config
├── e2e/                             # Playwright tests
├── .github/workflows/
├── CLAUDE.md                        # This file
├── ARCHITECTURE.md                  # Architecture rationale + decision log
├── DESIGN.md                        # Visual design system (Google Stitch format)
├── CONTENT_PACK_GUIDE.md            # FR-CP-08 — required before public release
├── CONTRIBUTING.md
├── README.md
├── LexiLearn_PRD_v1.3.md
├── .bun-version
├── lefthook.yml
└── package.json                     # Workspaces root
```

## 4. Coding standards

### TypeScript

- `strict: true`, `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: true`, `noImplicitOverride: true`. These live in `packages/config/tsconfig.base.json`; every package extends it.
- **No `any`.** Use `unknown` and narrow. Lint rule enforces it.
- **No untyped `postMessage`.** All worker traffic uses the discriminated unions in `packages/workers/src/messages.ts` (NFR-16).
- Prefer `interface` for public shapes, `type` for unions and aliases.
- Public package exports go through a single `src/index.ts` per package — no deep imports across package boundaries.

### Style

- Format with `bun fmt` (run automatically by Lefthook on staged files).
- Lint with `bun lint`. CI fails on warnings.
- Names: components `PascalCase`, hooks `useThing`, files match the primary export.
- Comments: default to none. Only write a comment when the *why* is non-obvious — a hidden constraint, a workaround for a specific bug, behaviour that would surprise a reader. Never explain *what* the code does.

### Imports

- Order: builtin → external → internal packages (`@lexilearn/*`) → relative. Enforced by formatter.
- Never import from another package's internals (`@lexilearn/srs/src/internal/...`). If you need it, export it.

## 5. Testing — 80% coverage policy

**Coverage is enforced per package, not as a repo aggregate.** This prevents one well-tested package from masking a bare one.

| Package | Target | Notes |
|---|---|---|
| `packages/content` | **80%** | Pack validation, registry resolution |
| `packages/srs` | **80%** | Scheduler interface + FSRS impl |
| `packages/workers` (logic only) | **80%** | `src/*/logic/` directories |
| `packages/convex` (functions only) | **80%** | Excludes `schema.ts` and `_generated/` |
| `packages/ui` | **60%** | Visual; rely on Storybook + Playwright snapshots |
| `apps/web` | **No threshold** | Covered by Playwright E2E |
| Worker `worker.ts` shells | **No threshold** | Covered by Playwright integration |

### Conventions

- Tests live in `tests/` next to `src/`, OR co-located as `*.test.ts`. Pick one per package and stick to it.
- Use `bun test` everywhere. If a package needs DOM, configure `bun test`'s jsdom preset — do not introduce Vitest.
- Test names describe behaviour (`it('returns the next-due item from the queue')`), not the function.
- No mocking of internal packages. Mock only at boundaries: WebGPU (`navigator.gpu`), `fetch`, Convex client.
- E2E in `e2e/` runs against a build of `apps/web` with worker stubs in CI; nightly job runs against real models.

### Running tests

```bash
bun test                             # all unit tests
bun test --coverage                  # with coverage report
bun test packages/srs                # one package
bunx playwright test                 # E2E
```

## 6. Architectural rules — non-negotiable

These come from the PRD's NFRs and are easy to violate by accident.

1. **No AI inference on the main thread.** LLM/STT/TTS calls go through Web Workers. The main thread never imports `@mlc-ai/web-llm` or `@huggingface/transformers` directly. (NFR-07)
2. **Workers explicitly declare device + dtype.** `device: 'webgpu', dtype: 'fp16'` for WebGPU; `dtype: 'q8'` for WASM fallback. No auto-detection. (NFR-08)
3. **WebGPU capability check happens at app boot**, before any worker spawns. Backend choice (`'webgpu' | 'wasm'`) is passed to every worker. (NFR-06)
4. **All persistence goes through Convex.** No `localStorage`, no `IndexedDB` direct access (Convex client manages its own offline cache). User-preference toggles use Convex too — they're per-user.
5. **Model weights cached via the Cache API.** Never put model bytes in Convex. Never re-download on a cache hit. (NFR-09)
6. **No outbound network requests during local-mode inference.** A Playwright assertion enforces this. Adding any `fetch`/XHR to a non-local origin in worker or LLM-adapter code requires explicit cloud-mode opt-in. (NFR-11)
7. **Cloud mode is off by default and requires two-step confirmation.** API keys never appear in plaintext network requests. (NFR-12)
8. **Domain-agnostic core.** No file outside `packages/content/packs/` may reference Spanish, CEFR, or vocabulary. Use the pack-driven generic terms: `level`, `term`, `definition`, `knowledgeItem`. (FR-CP-01..08, PRD §7.6)
9. **Voice is the primary modality.** Every user action achievable by typing has a voice equivalent. New interactive components must document the voice command in their Storybook story. (FR-AX-05)
10. **Dyslexia tokens come from `packages/ui/tokens`, sourced from [DESIGN.md](DESIGN.md).** Do not hardcode font sizes, line-heights, contrast ratios, colours, or animation durations. If DESIGN.md doesn't define what you need, update DESIGN.md first, then propagate to `packages/ui/tokens`. (FR-AX-01..10)
11. **Animations capped at 300ms.** No flashing, no strobing, fades only. (FR-AX-09)
12. **Bun-only runtime.** No Node-specific APIs (`fs/promises` is fine; `process.binding`, native `node:` imports beyond Bun-supported ones are not). Server code runs in Next.js Route Handlers on Bun.

## 7. Content Pack rules

- A new pack is **one file** in `packages/content/src/packs/` plus **one line** in `registry.ts`. If adding a pack requires editing anything else, the architecture is broken — fix the architecture, not the pack.
- The `ContentPack` interface lives in `packages/content/src/types.ts`. Extending it is a breaking change to all packs — bump the package version and update every pack in the same PR.
- Packs are **pure data + prompt strings**. No imperative logic, no side effects, no imports outside `@lexilearn/content`.
- Tests for a new pack live next to the pack file and exercise: pack loads, conforms to interface, benchmark prompt returns a level in the pack's `levelScale`, vocab extraction returns items conforming to the pack's `itemType`.

## 8. Common commands

```bash
bun install                          # install workspaces
bun dev                              # next dev (apps/web)
bun build                            # full monorepo build
bun test                             # all tests
bun test --coverage                  # coverage report
bun fmt                              # format
bun lint                             # lint
bunx convex dev                      # local Convex dev loop
bunx playwright test                 # E2E
bunx storybook dev                   # design system playground
lefthook run pre-commit              # run hooks manually
```

## 9. Anti-patterns — do not do these

- ❌ Importing `@huggingface/transformers` or `@mlc-ai/web-llm` from `apps/web` directly. Always go through `packages/workers`.
- ❌ Hardcoding "Spanish", "CEFR", "vocabulary", or any subject term outside `packages/content/packs/*`.
- ❌ Storing user data in `localStorage`. Use Convex.
- ❌ `as any`, `@ts-ignore`, `@ts-expect-error` without a one-line justification on the same line.
- ❌ Adding `console.log` to committed code. Use a `logger` from `packages/config` (to be added) when needed.
- ❌ Animations longer than 300ms or any flashing element.
- ❌ Reading text smaller than 18px in user-facing copy.
- ❌ Adding a backend service. The only server code is Next.js Route Handlers on Bun. If you think you need more, raise it in ARCHITECTURE.md first.
- ❌ Loosening coverage thresholds to make a PR pass. Add the missing tests.
- ❌ Skipping the WebGPU capability check or assuming WebGPU is present.

## 10. When in doubt

- **Architectural question** → check [ARCHITECTURE.md](ARCHITECTURE.md), then propose a change there before writing code.
- **Visual / UI question** (colour, font, spacing, component appearance, motion) → [DESIGN.md](DESIGN.md) is authoritative. Update it before changing tokens or component styles.
- **Product question** → check [LexiLearn_PRD_v1.3.md](LexiLearn_PRD_v1.3.md). The PRD is the source of truth for *what*; this file is the source of truth for *how*.
- **Open question from PRD §9** → see ARCHITECTURE.md "Open Decisions" section. Don't silently resolve them in code.
