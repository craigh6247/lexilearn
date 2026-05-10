# LexiLearn

Open-source, dyslexia-first adaptive learning platform. Voice-native. Runs entirely in your browser via WebGPU.

> Status: pre-release. M0 scaffolding complete. M1–M5 in active development. See [LexiLearn_PRD_v1.3.md](LexiLearn_PRD_v1.3.md) for the product spec.

## Quick start

Requirements: [Bun](https://bun.sh) 1.3.13+ on macOS or Linux.

```sh
bun install
bun run download-models   # one-time, ~900MB total (Gemma 3 1B + Whisper-base)
bun run dev
```

Open http://localhost:3000.

`download-models` mirrors the AI model files into `apps/web/public/models/`. Once present, the workers load locally — no Hugging Face round-trips, no cache invalidation surprises, and you can run fully offline. Files are gitignored. Re-run after `git clone` or when adding a new model.

## Development

| Command | What it does |
|---|---|
| `bun run dev` | Next.js dev server for `apps/web` |
| `bun run build` | Build every workspace package |
| `bun run test` | Run unit tests across all packages |
| `bun run test:coverage` | Unit tests with coverage report |
| `bun run typecheck` | TypeScript check across all packages |
| `bun run fmt` | Format with Biome |
| `bun run lint` | Lint with Biome |
| `bun run e2e` | Playwright end-to-end tests |
| `bun run storybook` | Storybook for `packages/ui` (M2+) |
| `bun run convex:dev` | Convex local dev loop (M3+) |

## Documentation

- [LexiLearn_PRD_v1.3.md](LexiLearn_PRD_v1.3.md) — product requirements
- [CLAUDE.md](CLAUDE.md) — engineering contract
- [ARCHITECTURE.md](ARCHITECTURE.md) — architectural decisions
- [DESIGN.md](DESIGN.md) — visual design system
- [CONTRIBUTING.md](CONTRIBUTING.md) — contribution guide

## License

MIT — see [LICENSE](LICENSE).
