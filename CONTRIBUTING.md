# Contributing

This project is built with public money for public benefit. We welcome contributions from other
agencies, civic technologists, and people who use the site. You can report a bug, suggest a feature,
improve documentation, share accessibility feedback, or contribute code.

## Community and support

Follow our [Code of Conduct](CODE_OF_CONDUCT.md). Email
[team@innovation.nj.gov](mailto:team@innovation.nj.gov) for conduct concerns or repository support.
Use [GitHub issues](https://github.com/newjersey/permits.nj.gov/issues) for general bugs and questions.
Search existing issues before opening a new report and include reproduction steps when possible.

Report security concerns privately using [SECURITY.md](SECURITY.md). Do not include sensitive data
or credentials in public issues, pull requests, screenshots, or logs.

## Proposing a change

Open an issue before substantial feature work. Explain the user problem, intended outcome, and
acceptance criteria so the team can discuss feasibility and scope before implementation.
An internal ticket is not required for an outside contribution.

Use a short-lived branch for each logical change. Keep pull requests small enough to review in one
sitting; split larger work into independently useful increments.

We follow “ship, show, ask.” Ship straightforward changes without prior review, show changes when
sharing context is useful, and ask for review when you need feedback before shipping. There is no
repository-wide requirement for a human approval before merging.

## Development workflow

Follow the [installation instructions](README.md#installation), then work from the repository root:

```sh
pnpm install --frozen-lockfile
pnpm --filter @newjersey/permits-site dev
```

Preserve approved content and visual design unless the change explicitly addresses them. Keep
credentials, raw agency reports, local review notes, and generated artifacts out of commits.

Use the shared verification commands before requesting review:

```sh
pnpm check
pnpm test
PUBLIC_FEEDBACK_WIDGET_MODE=mock pnpm build
pnpm test:accessibility:install
pnpm test:accessibility
```

The pre-commit hook runs lint-staged. CI enforces static checks, unit tests, production builds,
browser/accessibility tests, and dependency audits. Formatting and linting belong to tooling;
human review focuses on correctness, contracts, security, accessibility, and maintainability.

## Content and component changes

Read the [application guidance](packages/permits-site/AGENTS.md) and
[application guide](packages/permits-site/README.md) before editing the site.

Keep editorial content in `packages/permits-site/src/content/`. Update validation schemas with
content-model changes. Filenames help editors navigate content, but numeric `order` fields control
display order. Confirm source data and publication approval separately from schema validity.

Use focused, typed Astro components and Grove primitives. Preserve keyboard access, visible focus,
responsive behavior, heading order, and color contrast. Use `ExternalLink.astro` for new-tab links.
New work targets WCAG 2.2 AA; the current automated suite scans WCAG 2.1 A and AA and does not replace
manual verification. Describe which checks you performed and any remaining gaps.

## Dependencies and code style

Use the pinned Node.js and pnpm versions. Direct dependencies must have exact versions. Add
application dependencies to `@newjersey/permits-site` and shared tooling at the root, then commit the
lockfile. Explain new runtime dependencies in the pull request and remove unused packages.

Renovate manages package and GitHub Actions updates; do not add a second update bot. Keep TypeScript
on version 6 until Astro Check supports version 7. For framework upgrades, prefer Astro’s official
upgrader and run quality gates sequentially; Astro checking and building share generated caches.

Follow [AGENTS.md](AGENTS.md), the package guidance, and the configured Biome and TypeScript rules.
Preserve documented configuration and command-line exceptions rather than removing useful behavior
to satisfy a lint rule.

## Commits and pull requests

Cryptographically sign commits and use conventional commit syntax:

```sh
git commit -S -m "fix: preserve keyboard access to permit timelines"
```

Explain why the change is necessary. Reference a GitHub issue or internal ticket when available.
Complete the [pull request template](.github/pull_request_template.md) with the outcome, important
tradeoffs, exact verification, and accessibility considerations. Include before-and-after screenshots
for visual changes alongside the explanation they support. Internal maintainers can apply
`pr-review` or `pr-show` to same-repository PRs;
outside contributors do not need access to internal review automation.

Reviewer automation uses the existing `GH_SLACK_USER_MAP` variable and GitHub App and Slack secrets.
The username mapping is not treated as confidential. The workflow does not run for fork pull requests.

If no reviewer responds within a few days, email
[team@innovation.nj.gov](mailto:team@innovation.nj.gov).

## License

This project uses the [MIT License](LICENSE). By contributing, you agree to release your work
under that license.
