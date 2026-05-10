# LexiLearn Design System

A dyslexia-first design system for adult learners. Every token here is derived from a specific FR-AX requirement in [the PRD](LexiLearn_PRD_v1.3.md) §4.5 and the dyslexia research it cites. Use these values verbatim — do not invent new ones in component code. If something you need is missing, add it here first, then propagate to `packages/ui/tokens`.

> **Format:** This file follows the [Google Stitch DESIGN.md](https://stitch.withgoogle.com/docs/design-md/overview/) convention. Plain markdown, AI-readable, version-controlled.

---

## Design principles

1. **Calm before clever.** No animation, colour, or copy that adds cognitive load for the sake of delight.
2. **Voice first; sight assists.** The screen confirms what voice does. It is never the only path. (FR-AX-05)
3. **Warm, not stark.** Pure white and pure black both cause visual stress for many dyslexic readers. Use cream and deep navy instead. (FR-AX-03)
4. **Generous space.** Density is the enemy. Always err on the side of more padding, more line-height, more breathing room. (FR-AX-10)
5. **Never punish imperfection.** Spelling, pronunciation, and pacing are not graded. Copy is encouraging, never guilt-inducing. (FR-AX-06, FR-PM-08)
6. **Chunked text always.** No block of body copy exceeds 2 sentences or 30 words without a visual break. (FR-AX-04)
7. **Colour is never the only signal.** Pair every colour cue with an icon and a label. Works for colourblindness *and* for dyslexic readers who scan iconography first.
8. **No animation longer than 300ms. Fades only. No flashing, ever.** (FR-AX-09)

---

## Colours

Two themes ship in v1.0: **Cream (default)** and **Dark**. Both meet WCAG AA (4.5:1) for body text and WCAG AAA (7:1) for primary actions. Standard pure-white-on-white theme is intentionally **not offered** — the dyslexia research advises against it.

### Cream theme (default — FR-AX-03)

| Token | Hex | Use |
|---|---|---|
| `bg-canvas` | `#FBF6EC` | Page background. Warm cream, low blue light. Never pure white. |
| `bg-surface` | `#FFFFFF` | Cards, flashcards, transcript chunks — visually lifted above canvas |
| `bg-elevated` | `#F5EFDF` | Hover state on surface; secondary panels |
| `bg-sunken` | `#F1EAD6` | Input fields, code-like areas |
| `border-subtle` | `#E5DDC9` | Card outlines, dividers |
| `border-strong` | `#C9BEA3` | Focus rings, selected states |
| `text-primary` | `#1F2937` | Body, headings. Dark navy, never pure black (#000) |
| `text-secondary` | `#4B5563` | Supporting copy, captions |
| `text-muted` | `#6B7280` | Metadata only — never instructional copy |
| `text-on-primary` | `#FFFFFF` | Text on primary-coloured surfaces |

### Dark theme

| Token | Hex | Use |
|---|---|---|
| `bg-canvas` | `#11151C` | Deep navy-charcoal, never pure black |
| `bg-surface` | `#1C2230` | Cards |
| `bg-elevated` | `#242B3B` | Hover, secondary panels |
| `bg-sunken` | `#0C1018` | Inputs |
| `border-subtle` | `#2D3548` | Dividers |
| `border-strong` | `#3F4861` | Focus, selection |
| `text-primary` | `#F4EFE2` | Body. Warm off-white, never pure white |
| `text-secondary` | `#C7CEDA` | Supporting |
| `text-muted` | `#94A0B5` | Metadata |
| `text-on-primary` | `#FFFFFF` | On primary surfaces |

### Brand

Same in both themes (chosen to maintain ≥4.5:1 contrast on each canvas).

| Token | Hex | Use |
|---|---|---|
| `primary` | `#1F6FB2` | Primary actions, links, focus accents |
| `primary-hover` | `#185889` | Hover state |
| `primary-press` | `#114669` | Pressed state |
| `primary-soft` | `#E0EDF7` (light) / `#1A3047` (dark) | Subtle primary backgrounds (badges, banners) |

### Semantic — practice ratings (FR-PM-04)

The four rating buttons. **Never red-for-failure.** "Missed" is a soft terracotta, not an alarming red — the user must not feel punished for forgetting.

| Token | Hex | Rating | Notes |
|---|---|---|---|
| `rating-easy` | `#2B6CB0` | Easy | Calm blue — not green-on-green confusion with "Got it" |
| `rating-got-it` | `#2F855A` | Got it | The "correct, well done" green |
| `rating-hard` | `#B7791F` | Hard | Amber — "you'll need to see this again", not failure |
| `rating-missed` | `#B2533F` | Missed | Muted terracotta. Encouraging, not punishing |

### Semantic — system

| Token | Hex | Use |
|---|---|---|
| `success` | `#2F855A` | Confirmations, vocab added |
| `info` | `#2B6CB0` | Neutral system info, "running on CPU" banner |
| `warning` | `#B7791F` | Soft warnings (low GPU memory, etc.) |
| `danger` | `#C53030` | Genuinely destructive actions ONLY (delete vocab, sign out, factory reset). Never for "wrong answer". |

### Accent — distinct UI elements

| Token | Hex | Use |
|---|---|---|
| `voice-active` | `#C26B3B` | Mic listening state. Distinct from every other UI colour so the user always knows when the mic is hot. |
| `side-quest` | `#6B46C1` | Side quest popouts (FR-TT-05). Purple = "discovery", separate from primary actions. |
| `streak` | `#D69E2E` | Grind Mode streak counter (FR-PM-06). Warm gold. |

---

## Typography

### Fonts

| Token | Stack | Use |
|---|---|---|
| `font-default` | `"OpenDyslexic", "Atkinson Hyperlegible", system-ui, sans-serif` | All body and headings. Default per FR-AX-01. |
| `font-alternate` | `"Atkinson Hyperlegible", system-ui, sans-serif` | User-selectable alternate (FR-AX-01). For learners who prefer a more conventional sans-serif. |
| `font-mono` | `"JetBrains Mono", ui-monospace, monospace` | **Diagnostic info only.** Never for learner-facing copy. Used in settings → "advanced", model card details, dev tools. |

**Italic and ALL CAPS are forbidden in body copy.** Both reduce legibility for dyslexic readers. Bold weight is preferred for emphasis.

### Size scale (default — FR-AX-02 base)

All sizes ≥18px for any copy a learner reads. Caption (16px) is reserved for non-instructional metadata.

| Token | px | rem | Line-height | Letter-spacing | Use |
|---|---|---|---|---|---|
| `text-display` | 48 | 3.0 | 1.2 | 0.04em | Hero numbers (streak, due count) |
| `text-h1` | 40 | 2.5 | 1.25 | 0.04em | Page titles |
| `text-h2` | 32 | 2.0 | 1.3 | 0.04em | Section headings |
| `text-h3` | 26 | 1.625 | 1.4 | 0.06em | Subsection, card titles |
| `text-h4` | 22 | 1.375 | 1.45 | 0.08em | Small headings, list group labels |
| `text-body-lg` | 20 | 1.25 | 1.65 | 0.12em | Tutor responses, transcript chunks |
| `text-body` | 18 | 1.125 | 1.65 | 0.12em | Default reading size — **floor for instructional copy** |
| `text-caption` | 16 | 1.0 | 1.5 | 0.10em | Metadata only (timestamps, source labels) |

### Size themes (FR-AX-02 — three steps)

User selects one in settings. Multiplier applies to **every** size token above.

| Theme | Multiplier | `text-body` becomes |
|---|---|---|
| Default | 1.0× | 18px |
| Large | 1.22× | 22px |
| Extra-large | 1.44× | 26px |

### Weights

| Token | Weight | Use |
|---|---|---|
| `weight-regular` | 400 | Body, default |
| `weight-bold` | 700 | Emphasis, headings, button labels |

**No light or thin weights.** They reduce stroke contrast and legibility.

### Line and letter spacing (FR-AX-10)

- `line-height-body` = **1.65** (above the 1.5× minimum)
- `line-height-heading` = 1.25–1.45 (tighter for visual hierarchy)
- `letter-spacing-body` = **0.12em** (FR-AX-10 floor)
- `letter-spacing-heading` = 0.04–0.08em (slightly tighter)

### Text alignment

Always **left-aligned**. Never justified — uneven word spacing in justified text is hostile to dyslexic readers.

### Chunking rule (FR-AX-04)

No paragraph exceeds **2 sentences or 30 words**. Tutor responses are pre-chunked by the LLM adapter before render. Each chunk renders in its own `<TranscriptChunk>` with `space-md` between chunks.

---

## Spacing

8-point grid. Use these tokens; don't introduce intermediate values.

| Token | px | Common use |
|---|---|---|
| `space-2xs` | 4 | Icon-to-label gap |
| `space-xs` | 8 | Tight inner padding (chip) |
| `space-sm` | 12 | Form control internal gap |
| `space-md` | 16 | Default card padding (interior); inter-paragraph gap |
| `space-lg` | 24 | Section spacing within a card; inter-chunk gap |
| `space-xl` | 32 | Page section gap |
| `space-2xl` | 48 | Major section break |
| `space-3xl` | 64 | Above primary CTA on a page |
| `space-4xl` | 96 | Above hero |

**Minimum padding for any container of body copy: `space-md` (16px) on every side.** Cards, modals, banners — never less.

---

## Layout

| Token | Value | Use |
|---|---|---|
| `max-width-prose` | 65ch | Reading column for tutor transcripts. Caps line length to ~60–70 characters. |
| `max-width-app` | 1200px | Application chrome max width on desktop |
| `column-gap-default` | `space-lg` (24px) | Default grid/flex gap |

**Reading column ≤ 65 characters.** Long lines force eye-tracking effort that hurts dyslexic readers more than typical readers.

---

## Radii

| Token | px | Use |
|---|---|---|
| `radius-sm` | 6 | Small chips, badges, tags |
| `radius-md` | 12 | Buttons, inputs, default cards |
| `radius-lg` | 16 | Large cards, modals, flashcards |
| `radius-xl` | 24 | Hero cards, voice button container |
| `radius-pill` | 9999 | Rating chips, voice button itself |

---

## Elevation

Subtle shadows only. **No harsh drop shadows** — they create distracting depth.

| Token | Shadow | Use |
|---|---|---|
| `elev-0` | `none` | Inline elements, sunken inputs |
| `elev-1` | `0 1px 2px rgba(15,23,42,0.04), 0 1px 1px rgba(15,23,42,0.06)` | Cards on canvas |
| `elev-2` | `0 4px 8px rgba(15,23,42,0.06)` | Hover-lifted card, popover |
| `elev-3` | `0 12px 24px rgba(15,23,42,0.10)` | Modals, side quest popouts |

In dark theme, multiply alpha by 1.5 for visibility.

---

## Motion (FR-AX-09)

**Hard cap: 300ms.** Allowed properties: `opacity`, `color`, `background-color`, `border-color`, `transform: translate(...)`, `transform: scale(0.95–1.05)`. Forbidden: rotation > 5°, bounce/spring easing, flashing, strobing, parallax, autoplay video.

| Token | Value | Use |
|---|---|---|
| `duration-fast` | 150ms | Hover state changes |
| `duration-base` | 250ms | Modal open, card flip (fade), banner appear |
| `duration-slow` | 300ms | **Cap.** Use only when 250ms feels too abrupt. |
| `easing-standard` | `cubic-bezier(0.2, 0, 0, 1)` | Default ease-out |
| `easing-emphasised` | `cubic-bezier(0.3, 0, 0, 1)` | Slightly stronger ease-out for important transitions |

**Reduced motion** (`prefers-reduced-motion: reduce`): all transitions drop to `duration-fast` (150ms), all transforms disabled — opacity changes only.

---

## Touch targets and focus

| Token | Value | Use |
|---|---|---|
| `target-min` | 48px | Minimum hit area for any interactive element |
| `target-rating` | 64px height | Practice rating buttons (Easy / Got it / Hard / Missed) |
| `target-voice-primary` | 96px diameter | Primary voice mic button |
| `focus-ring` | `2px solid border-strong + 2px offset` | Visible focus on every interactive element. **Never remove `outline`.** |

Voice command equivalents are required for every action (FR-AX-05). Document the voice command in the component's Storybook story under `Accessibility → Voice command`.

---

## Iconography

- **Library:** [Lucide](https://lucide.dev/) — open source, typed React, consistent stroke.
- **Default size:** 24px. Smaller variants 20px and 16px allowed for dense contexts (icon-in-button, badge).
- **Stroke:** 2px (Lucide default). Do not use 1px stroke icons; insufficient visual weight.
- **Pair with label.** Icons never stand alone for primary actions. Tooltip-only labels are forbidden for non-decorative icons.

---

## Components

These are the patterns used in v1.0. Each lives in `packages/ui/src/components/`. Storybook stories required for every variant.

### Button

| Variant | Background | Text | Border | Use |
|---|---|---|---|---|
| Primary | `primary` | `text-on-primary` | none | The main action on the page |
| Secondary | `bg-surface` | `text-primary` | `2px border-strong` | Alternative action |
| Ghost | transparent | `text-primary` | none | Tertiary action; in-card actions |
| Destructive | `danger` | `text-on-primary` | none | Genuinely destructive only — confirm dialog required |

- Padding: `space-sm space-lg` (12px 24px)
- Min height: 48px (`target-min`)
- Radius: `radius-md`
- Font: `text-body`, `weight-bold`
- Hover: shift to `*-hover` colour, `duration-fast`
- Pressed: shift to `*-press`, `transform: scale(0.98)`
- Disabled: 40% opacity, no hover state

### Voice button (the primary modal — used everywhere)

The biggest, most prominent control on any session screen.

- Diameter: `target-voice-primary` (96px)
- Shape: circle (`radius-pill`)
- Idle: `bg-surface` with `2px border-strong`, mic icon 32px
- Hover: `border-primary`, `elev-2`
- Listening (mic active): background animates to `voice-active` over 250ms, **opacity-only "breathing"** between 0.92 and 1.00 at 2s cycle. **No scale animation.** Mic icon → waveform icon.
- Processing (transcribing): static `voice-active` background, spinner ring around perimeter (1 full rotation per 2s, exempted from 300ms rule because it's a continuous indicator)
- Error (mic permission denied, etc.): briefly flashes to `warning` (250ms fade), then returns to idle with inline error text below

### Rating buttons (practice flashcard — FR-PM-04)

Four-button row beneath the flashcard. Each is a large pill.

- Height: `target-rating` (64px)
- Width: equal split, `space-sm` gap
- Radius: `radius-pill`
- Font: `text-body-lg`, `weight-bold`
- Background: corresponding `rating-*` token at 12% opacity (light theme) or 20% (dark)
- Text: corresponding `rating-*` token at full opacity
- Selected/pressed: full `rating-*` background, `text-on-primary`
- Voice equivalents (required, displayed below row in `text-caption`): "easy", "got it", "hard", "missed"

### Flashcard

- Background: `bg-surface`
- Border: `2px border-subtle`
- Radius: `radius-lg`
- Padding: `space-2xl` (48px) — generous interior whitespace
- Min height: 320px (default size theme); scales with size theme
- Front: term in `text-h2`, centred, `weight-bold`, `text-primary`. Pronunciation chunked syllables (see Syllable display) below.
- Back: definition in `text-body-lg`, left-aligned. Example sentence in `text-body`, `text-secondary`. Topic tag chip top-right.
- Flip: **fade only** between front and back over `duration-base` (250ms). Never 3D rotate.

### Transcript chunk (tutor session — FR-AX-04)

The primary unit of tutor output. Each chunk = 1–2 sentences, ≤30 words.

- Container: `bg-surface`, `radius-md`, `padding: space-md`
- Margin between chunks: `space-md` (16px) — visible separation
- Text: `text-body-lg`, `text-primary`, max-width `max-width-prose`
- Speaker indicator: small `text-caption` label above ("Tutor" or "You"), `text-secondary`
- Audio playback button: 32px play icon, top-right of each chunk; speaks the chunk via TTS
- Highlight on play: subtle `bg-elevated` background swap, no underline scroll, no karaoke-style word highlighting (too distracting)

### Syllable display (FR-TT-07, FR-AX-08)

Pronunciation guidance using chunked syllables — never IPA.

- Container: inline-flex row, `space-xs` gap between syllables
- Each syllable: `bg-elevated`, `radius-sm`, `padding: space-2xs space-xs`, `text-body-lg`, `weight-bold`
- Each syllable has its own play button (16px speaker icon) appearing on hover/focus
- Tap on a syllable plays only that syllable
- Tap on a "play all" button plays the full word slowly
- Example: `[com] [pu] [ta] [do] [ra]` → tap "com" hears just "com"

### Side quest popout (FR-TT-05)

Brief grammar/concept explanation, surfaced contextually during a session.

- Position: floats inline beneath the chunk that triggered it (not a modal — never blocks the conversation)
- Background: `side-quest` at 8% opacity (light) / 16% (dark)
- Border-left: `4px solid side-quest`
- Padding: `space-md`
- Header: small "Side quest" label in `side-quest` colour, `text-caption`, `weight-bold`
- Body: `text-body`, max 50 words
- Dismiss: small × button top-right; also auto-dismissable by saying "got it"

### Vocabulary list item

- Container: row, `bg-surface`, border-bottom `1px border-subtle`
- Padding: `space-md` vertical, `space-lg` horizontal
- Layout: term (left, `text-body-lg` `weight-bold`), definition (centre, `text-body` `text-secondary`), SRS status badge (right)
- SRS status badge: pill, `radius-pill`, `text-caption`, colour-coded:
  - "Due now" → `warning` background, `text-on-primary`
  - "Due today" → `info` background
  - "Due in N days" → `bg-elevated`, `text-secondary`
  - "Mastered" → `success` background, `text-on-primary`

### Banner — system info (e.g. "running on CPU" — NFR-03)

- Position: top of viewport, full width, sticky below header
- Background: `info` at 12% opacity (light) / 20% (dark)
- Border-bottom: `2px solid info`
- Padding: `space-sm space-lg`
- Icon: 20px info icon, left
- Text: `text-body`, `text-primary`, with optional `[Learn more]` link in `primary`
- Dismissible: × button on right; persists across the session if dismissed but reappears next session

### Progress bar (model download — NFR-04)

- Track: `bg-sunken`, height 12px, `radius-pill`, full-width within container
- Fill: `primary`, `radius-pill`
- Label: above bar, `text-body`, e.g. "Downloading Gemma 3 4B — 1.2GB of 2.5GB"
- No animation on fill (no shimmer, no pulse) — just smooth width transition over `duration-base`

### Text input (voice fallback — FR-TT-02)

- Background: `bg-sunken`
- Border: `2px border-subtle`, becomes `border-strong` on focus
- Radius: `radius-md`
- Padding: `space-sm space-md`, min height 48px
- Font: `text-body-lg`
- Placeholder: `text-muted`
- Voice button: 32px mic icon embedded right side, opens voice input

### Card (generic surface)

- Background: `bg-surface`
- Border: `1px border-subtle` (light theme) or none + `elev-1` (dark theme)
- Radius: `radius-lg`
- Padding: `space-lg`
- Hover (if interactive): `elev-2`, `border-strong`

---

## Microcopy guidelines

These shape every user-facing string. Reviewed in PR.

- **Direct, warm, never patronising.** Address the learner as a capable adult.
- **No exclamation marks** except in genuine celebration moments (e.g. completing a benchmark for the first time). Even then, max one per screen.
- **Never "Wrong!"** Use "Not quite — try again" or "That's missed — we'll come back to this one".
- **Never percentages of failure** ("you got 40%"). Use streak count, items mastered, or "X out of Y".
- **Pronouns:** the tutor speaks as "I" when warm engagement helps ("I think you've got this"). System messages use no pronoun ("Session paused").
- **Numbers:** spell out one through nine inline; numerals for 10+.
- **Spanish words in English copy:** italicise — *wait, italics are forbidden*. Instead: bold and use `text-primary` colour against secondary surrounding text.
- **Zero-state messages:** encouraging, never guilt-inducing. "No words due today — you're all caught up." Not "You haven't reviewed in 3 days."
- **Loading states:** describe what's happening. "Downloading the AI model (this happens once)." Not "Loading…".
- **Error states:** describe what happened, what to do, and reassure that nothing was lost.
  - ❌ "Error 503"
  - ✅ "The microphone couldn't start. Check your browser permissions, or use the text input below — your progress is saved."

---

## Do's and don'ts

### Do

- ✅ Use cream, not white.
- ✅ Make the voice button the most prominent control on any session screen.
- ✅ Pair every colour cue with an icon and a label.
- ✅ Chunk text to ≤30 words per block.
- ✅ Use `text-body` (18px) as the floor for instructional copy.
- ✅ Default to the high-contrast cream theme on first run.
- ✅ Save user font and size preferences across sessions.
- ✅ Test every screen at the extra-large size theme (1.44×) — layouts must not break.

### Don't

- ❌ Use pure white (`#FFFFFF`) as a page background.
- ❌ Use pure black (`#000000`) as text.
- ❌ Use italics in body copy.
- ❌ Use ALL CAPS in body copy (acronyms in headings are OK).
- ❌ Use justified text alignment.
- ❌ Use any animation longer than 300ms or any flashing element.
- ❌ Show error messages in red without an explanation and a recovery path.
- ❌ Use red as the "wrong answer" colour. Use `rating-missed` (terracotta).
- ❌ Hide actions behind icon-only tooltips.
- ❌ Truncate text with `…` in primary content. Wrap or chunk instead.
- ❌ Use a font weight below 400.
- ❌ Use a body text size below 18px.
- ❌ Use percentage-of-failure scoring anywhere in the UI.

---

## Accessibility checklist (per component PR)

Every new component PR ticks these before merge:

- [ ] Body text ≥ 18px at default size theme
- [ ] All interactive elements ≥ 48×48px hit area
- [ ] Visible focus ring on every interactive element
- [ ] All motion ≤ 300ms; respects `prefers-reduced-motion`
- [ ] Text contrast ≥ 4.5:1 (AA); primary actions ≥ 7:1 (AAA)
- [ ] Layout holds at extra-large size theme (1.44×)
- [ ] Voice command documented in Storybook story
- [ ] Colour cues paired with icon + label
- [ ] Storybook story exists with both Cream and Dark theme
- [ ] No text exceeds 30 words / 2 sentences per chunk

---

## Token export

The canonical machine-readable form of these tokens lives in `packages/ui/src/tokens/`:

- `colors.ts` — colour tokens, indexed by theme
- `typography.ts` — font stacks, size scale, weights, spacing
- `spacing.ts` — spacing scale
- `motion.ts` — durations, easings
- `radii.ts` — border radii
- `elevation.ts` — shadow definitions

Tailwind `theme.extend` and the design-system CSS variables are generated from these. **Single source of truth: this file.** Token files in `packages/ui` mirror DESIGN.md — when DESIGN.md changes, the tokens change, never the reverse.
