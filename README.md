# Permits.NJ.gov

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

This repository contains the public information site for New Jersey's 2026 Permitting Dashboard
Pilot. The pilot gives developers, businesses, and nonprofits a single place to track permit
applications for ten selected housing, energy, and commercial real estate projects. This site
explains the pilot and publishes the selected projects; it is a statically generated
[Astro](https://astro.build/) site built on [Grove](https://grove.nj.gov), New Jersey's design
system.

![The New Jersey Permitting Dashboard homepage, with navigation and the heading "Permits from 3 state agencies, all in one place."](docs/screenshot.webp)

## Environments

AWS Amplify builds and publishes the site on every push to `main`, and will create a new environment for
every pull request pointed at `main`. Each branch is linked to one environment:

| Branch    | Environment | URL                                                      |
| --------- | ----------- | -------------------------------------------------------- |
| `main`    | Staging     | [staging.permits.nj.gov](https://staging.permits.nj.gov) |
| `release` | Production  | [permits.nj.gov](https://permits.nj.gov)                 |

`pnpm build` produces the static site in `packages/permits-site/dist/`, which is what Amplify publishes.
The `ci` workflow runs on pull requests to `main` and on pushes to `main`.

Set `AMPLIFY_MONOREPO_APP_ROOT=packages/permits-site` for each Amplify branch when it adopts the
workspace layout, matching the `appRoot` in `amplify.yml`.

## Releasing

Merge to `main` first and confirm the change on staging. Then promote `main` to `release`:

```sh
git fetch origin
git switch release
git merge --ff-only origin/main
git push origin release
```

Amplify picks up the push and deploys to production; verify the change on
[permits.nj.gov](https://permits.nj.gov) afterward.

`--ff-only` is deliberate. If `release` has drifted from `main`, the merge fails instead of creating a
merge commit, which is the signal to stop and reconcile the branches by hand.

Pushing to `release` runs [semantic-release](https://semantic-release.gitbook.io/), which tags the
commit and publishes a GitHub release with generated notes. Versions use `vYEAR.MINOR.PATCH`, and
the largest bump among the commits since the last release wins (see `.releaserc.json`):

| Commit                                                        | Bump  |
| ------------------------------------------------------------- | ----- |
| `chore(year): ...`                                            | Year  |
| `feat: ...`, or any breaking change (`!`, `BREAKING CHANGE:`) | Minor |
| Anything else, including commits without a type               | Patch |

The year does not advance on its own. At the start of each year, merge a `chore(year): start YYYY`
commit to `main` before the first release. Breaking changes bump the minor version so that the year only changes deliberately.

If the **Tag Release** workflow fails, follow the instructions in its run summary, then use
**Re-run failed jobs**.

## Getting started

Requires Node.js 24 (see `.nvmrc`). Corepack ships with Node.js and installs the pnpm version pinned
in `package.json`.

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

The application lives in `packages/permits-site`. Run commands from the repository root; existing
root commands forward to the application, while shared tooling and configuration remain at the root.

## Commands

| Command                        | Purpose                                                                                                             |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`                     | Start the local Astro development server                                                                            |
| `pnpm build`                   | Build the production site into `packages/permits-site/dist/`                                                        |
| `pnpm preview`                 | Serve the production build locally                                                                                  |
| `pnpm check`                   | Run Biome, Astro type checking, and CSpell                                                                          |
| `pnpm test`                    | Run Playwright and axe tests against desktop, tablet, and mobile                                                    |
| `pnpm test:unit`               | Run Vitest unit tests; `pnpm test:unit:watch` reruns them on change                                                 |
| `pnpm test:visual`             | Compare screenshots against local baselines (local only; see [Visual regression checks](#visual-regression-checks)) |
| `pnpm import:dep <report.csv>` | Update DEP permits from a DEP tracker report; requires `--date YYYY-MM-DD`; `--dry-run` previews without writing    |
| `pnpm format`                  | Format supported files with Biome                                                                                   |
| `pnpm clean`                   | Remove build output, test artifacts, and local caches                                                               |

Run `pnpm check`, `pnpm test:unit`, `pnpm build`, and `pnpm test` before opening a pull request.
The same checks run in GitHub Actions.

The feedback widget tests skip unless the build has the widget. To include them, build with
`PUBLIC_FEEDBACK_WIDGET_MODE=mock pnpm build` (CI does this).

To run a single gate instead of the whole `check` chain:

| Command               | Purpose                                                  |
| --------------------- | -------------------------------------------------------- |
| `pnpm check:biome`    | Lint and check formatting with Biome                     |
| `pnpm check:types`    | Validate templates and collection types with Astro Check |
| `pnpm check:spelling` | Check spelling with CSpell                               |
| `pnpm lint`           | Lint only, without the formatting check                  |
| `pnpm format:check`   | Report formatting problems without writing changes       |

## Project structure

```text
packages/permits-site/
├── src/
│   ├── assets/          # Images and icons processed by Astro
│   ├── components/      # Stateless page sections and shared UI
│   ├── content/         # Editor-facing page, project, and FAQ content
│   ├── content.config.ts
│   ├── layouts/         # Shared document structure and metadata
│   ├── pages/           # File-based routes
│   └── styles/          # Site-wide additions to Grove
├── public/              # Files served verbatim, such as favicons and robots.txt
├── scripts/dep-import/  # DEP report importer
└── tests/               # Playwright browser and accessibility tests
docs/                    # Repository documentation assets
```

The site is static HTML. There is no client-side framework.

## Content

Most approved messaging can be changed without editing a component:

- General page content and metadata: `packages/permits-site/src/content/pages/home.json`
- Pilot projects: one JSON file per project in `packages/permits-site/src/content/projects/`
- FAQ questions and answers: one Markdown file per entry in `packages/permits-site/src/content/faqs/`

`packages/permits-site/src/content.config.ts` defines and validates the collections during development and builds, so
a malformed entry fails the build rather than reaching the site. The numeric `order` field controls
display sequence. See [CONTRIBUTING.md](CONTRIBUTING.md) for content conventions.

Images imported from `packages/permits-site/src/assets/` are optimized by Astro at build time. Files that need a stable
public filename, such as favicons and social sharing images, live in `packages/permits-site/public/`.

## Architecture

- **Astro**, building to static HTML with no adapter and no runtime backend
- **[Grove](https://grove.nj.gov)** as the design-system baseline, delivered by the
  `@newjersey/njwds` package, with site-specific additions in `packages/permits-site/src/styles/global.css`
- **Typed content collections** validated by Zod schemas in `packages/permits-site/src/content.config.ts`
- **`@astrojs/sitemap`** for sitemap generation and **`sharp`** for image optimization
- **One build-time environment variable**, `PUBLIC_FEEDBACK_WIDGET_MODE`, set per branch in the
  Amplify console (see [Feedback widget](#feedback-widget))

`packages/permits-site/src/pages/index.astro` loads and sorts the content collections, then composes the page from focused
Astro components. `packages/permits-site/src/layouts/BaseLayout.astro` owns the document shell, metadata, analytics, global
Grove styles, and skip navigation.

### Feedback widget

Every page's footer includes the statewide
[NJ feedback widget](https://github.com/newjersey/feedback-widget). `PUBLIC_FEEDBACK_WIDGET_MODE`
controls it at build time:

| Value  | Behavior                                                                      |
| ------ | ----------------------------------------------------------------------------- |
| `prod` | Renders the widget and submits ratings, comments, and emails for real         |
| `mock` | Renders the widget but stubs its API calls in the browser, so nothing is sent |
| `off`  | Renders nothing and never loads the widget bundle                             |

Unset or unrecognized values fall back to `off`. Use `prod` only on the `release` branch so staging
and local testing stay out of the shared feedback dataset. The widget still pushes a
`click_feedback_rating` event to `window.dataLayer` in every mode except `off`.

## Testing and quality

- **Biome** handles formatting and linting, including experimental Astro file support.
- **Astro Check** validates templates and collection types.
- **CSpell** catches copy errors across source and documentation.
- **Vitest** runs unit tests.
  - Component tests can render Astro components using
    [Astro's Container API](https://docs.astro.build/en/reference/container-reference/), parse their
    HTML using `jsdom`, and query them using `@testing-library/dom`.
- **Playwright** tests the production build at desktop and mobile viewports, verifying primary page
  content, image loading, local links, and safe new-tab links.
- **`@axe-core/playwright`** asserts WCAG 2.1 A and AA rules against the built page.

A Husky pre-commit hook runs `lint-staged` as a fast local guard. It is not a substitute for the full
checks.

### Visual regression checks (local only)

`packages/permits-site/tests/visual.spec.ts` screenshots each page, plus a few interactive states (open mobile menu, About
timeline, keyboard focus), at every viewport and compares them pixel by pixel against baselines. Use it
to confirm that a styling or refactoring change looks the same as `main`, or changes only what you
intended.

This only runs locally because screenshots render differently on development machines and the CI runner,
so the suite is excluded from `pnpm test` and CI, and baselines in `packages/permits-site/tests/visual.spec.ts-snapshots/` are
gitignored.

Record baselines from `main` before you compare your branch. The tests run against the production
build, so rebuild after every branch switch:

```sh
# 1. Record baselines from main
git switch main
pnpm build
pnpm test:visual --update-snapshots

# 2. Compare your branch against them
git switch your-branch
pnpm build
pnpm test:visual
```

Baselines are untracked, so they stay in place when you switch branches. When comparing against a
revision before the workspace move, copy the root `tests/visual.spec.ts-snapshots/` baselines into
`packages/permits-site/tests/visual.spec.ts-snapshots/` after returning to your branch.
If a comparison fails, `packages/permits-site/test-results/` contains the expected, actual, and diff
images for each screenshot; the diff highlights changed pixels in red. Re-record baselines from
`main` whenever `main` changes.

## Accessibility

The site targets WCAG 2.1 AA. Automated axe checks run in CI on every pull request, but they do not
cover everything: reviewers are also expected to verify keyboard navigation, visible focus, heading
order, and responsive behavior, as listed in the
[pull request template](.github/pull_request_template.md).

## Contributing

- [CONTRIBUTING.md](CONTRIBUTING.md) — development workflow, content and component conventions,
  dependency and pull request expectations
- [SECURITY.md](SECURITY.md) — how to report a vulnerability
- [Issue templates](.github/ISSUE_TEMPLATE) — bug reports and tasks
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — community expectations

## About the pilot

The Permitting Dashboard Pilot is run with the Governor's Cross-Agency Permitting Team and involves
the New Jersey Department of Environmental Protection (DEP), the Department of Transportation (DOT),
and the Department of Community Affairs (DCA). The State randomly selected the ten projects tracked in
the pilot, and it will expand to more projects and project types throughout 2026.

Eligible projects that applied but were not selected can participate in the broader advisory group,
which provides feedback and recommendations to the Cross-Agency Permitting Team. Input is welcome from
all New Jerseyans, whether or not they applied:

- Share feedback at [permits@nj.gov](mailto:permits@nj.gov)
- [Sign up for email updates](https://public.govdelivery.com/accounts/NJGOV/signup/49470) about future
  phases

The pilot does not confer any enforceable rights on any party, and it does not guarantee any
particular outcome for entities that submit their projects or are selected to participate.

## License

Code in this repository is licensed under the [MIT License](LICENSE).
