# Contributing to LexiLearn

Thank you for considering a contribution. LexiLearn is built around an extensibility model — adding a new language, topic domain, or learning domain should require zero changes to core infrastructure. See [CLAUDE.md](CLAUDE.md) for the full engineering contract.

## Development setup

```sh
bun install
bun run dev
```

[Lefthook](https://lefthook.dev) runs pre-commit hooks (format, lint, typecheck) automatically. The first `bun install` registers them via the `prepare` script.

## Conventions

- **Conventional Commits.** `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:`, `build:`, `ci:`, `perf:`, `style:`, `revert:`. Enforced by Lefthook `commit-msg` hook.
- **Strict TypeScript.** No `any`, no untyped `postMessage`. See CLAUDE.md §4.
- **Per-package coverage.** 80% on logic packages (`content`, `srs`, `workers/logic`), 60% on UI/Convex, Playwright covers the app and worker shells. See CLAUDE.md §5.
- **Visual design lives in [DESIGN.md](DESIGN.md).** Update it before introducing a new token; never hardcode design values in component code.

## Adding a Content Pack

See `CONTENT_PACK_GUIDE.md` (lands in M5). The short version: create one file in `packages/content/src/packs/` and add one line to `packages/content/src/registry.ts`. No worker, schema, or UI change required.

## Pull requests

- Reference the PRD requirement IDs you're satisfying (e.g. "FR-VL-04, FR-AX-06").
- Include a screenshot or short clip for any UI change.
- All CI checks must pass: format, lint, typecheck, unit tests with coverage, build, Playwright.
