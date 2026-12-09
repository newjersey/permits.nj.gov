# Repository guidance

## Project overview

This pnpm workspace contains the public Permits.NJ.gov information site. Shared tooling, CI,
dependency policy, and deployment configuration live at the root. The static Astro application,
content, DEP importer, and tests live in `packages/permits-site`.

Read the nearest `AGENTS.md` before changing files. More specific instructions override this file.

## Environment

- Use the Node.js version in `.nvmrc` and the exact pnpm version in root `package.json`.
- Install from the repository root with `pnpm install --frozen-lockfile`.
- Pin direct dependencies to exact versions and commit `pnpm-lock.yaml`.
- Never commit credentials or generated build output.

## Commands

Run verification from the repository root:

```sh
pnpm check
pnpm test:unit
pnpm build
pnpm test
```

Existing root commands forward to the application; explicit package filters are also available.
Build with `PUBLIC_FEEDBACK_WIDGET_MODE=mock` before browser tests to exercise feedback behavior
without submitting real responses. Do not run Astro checking and building concurrently; they share
generated content caches. Use `pnpm format` only when intentionally rewriting files.

## Change guidance

- Keep changes focused enough to review in one sitting.
- Preserve approved content, routes, visual design, and production behavior unless asked to change them.
- Prefer existing tooling and repository patterns over adding dependencies.
- Keep shared agent instructions brief. Put application-specific rules in the package guidance.
- Keep `CLAUDE.md` as a sibling symlink to the authoritative `AGENTS.md`.

## References

Use the repository documents for detailed requirements:

- `README.md` explains setup, architecture, commands, and deployment.
- `CONTRIBUTING.md` explains content changes, development conventions, and review expectations.
- `SECURITY.md` defines private vulnerability reporting.
- `.claude/rules/typescript.md` contains path-scoped TypeScript guidance.
- `packages/permits-site/AGENTS.md` describes Astro, Grove, content, and testing practices.

Before requesting review, all four verification commands must pass. When references disagree,
follow the most specific guidance and correct stale documentation in the same change.
