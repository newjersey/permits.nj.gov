# Permits.NJ.gov

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

This repository contains the public information site for New Jersey’s 2026 Permitting Dashboard
Pilot. The pilot gives developers, businesses, and nonprofits a single place to track permit
applications for 10 selected housing, energy, and commercial real estate projects.

![The New Jersey Permitting Dashboard homepage, with navigation and the heading “Permits from 3 state agencies, all in one place.”](docs/screenshot.webp)

## Architecture

This pnpm monorepo follows the shared standards in the
[Innovation monorepo template](https://github.com/newjersey/innovation-monorepo-template). It retains
a single application, `@newjersey/permits-site`, in `packages/permits-site`.

The application uses [Astro](https://astro.build/) to generate static HTML and
[Grove](https://grove.nj.gov), New Jersey’s design system, for its design foundation. It has no runtime
backend or client-side UI framework. Typed content collections validate editorial JSON and Markdown
at build time. Small browser scripts provide interactive behavior, analytics, and the feedback widget.

The root owns shared tooling, dependency policy, CI, and deployment configuration. The application
package owns its source, content, DEP importer, framework configuration, and tests. Read the
[application guide](packages/permits-site/README.md) for those details.

## Installation

Use Node.js `24.23.0`, pinned in `.nvmrc`, and pnpm `12.26.0`, pinned in `package.json`.
Install dependencies from the repository root:

```sh
nvm install
nvm use
corepack enable
pnpm install --frozen-lockfile
```

## Development

Start the application explicitly from the repository root:

```sh
pnpm --filter @newjersey/permits-site dev
```

Astro serves the site at `http://localhost:4321` by default. Local development does not require
credentials. The feedback widget defaults to off; use `PUBLIC_FEEDBACK_WIDGET_MODE=mock` to test it
without submitting responses. Local environment files belong in `packages/permits-site` and must not
be committed.

## Verification

Run the shared verification commands from the repository root:

```sh
pnpm check
pnpm test
PUBLIC_FEEDBACK_WIDGET_MODE=mock pnpm build
pnpm test:accessibility:install
pnpm test:accessibility
```

`pnpm check` runs Biome, Astro type checking, and CSpell. `pnpm test` runs unit tests; browser tests
now run through `pnpm test:accessibility`, including the existing route, content, feedback, and axe
checks. `pnpm test:unit` and `pnpm test:browser` are aliases. Run Astro checking and building
sequentially because they share generated content caches.

Use `pnpm format` to rewrite formatting intentionally. The pre-commit hook runs lint-staged as a
fast local guard, not a replacement for full verification. CI runs quality, unit-test, dependency
audit, build, and browser/accessibility checks in one job, sharing the dependency installation and
mock-feedback build. Renovate manages dependency updates.

## Deployment

AWS Amplify builds from the workspace root and publishes `packages/permits-site/dist`.
Configure `AMPLIFY_MONOREPO_APP_ROOT=packages/permits-site` for each deployed branch to match
`amplify.yml`. Corepack uses the pnpm version pinned in the root `package.json`.

Each branch has its own deployment and feedback mode:

| Branch    | Environment | URL                                                      | `PUBLIC_FEEDBACK_WIDGET_MODE` |
| --------- | ----------- | -------------------------------------------------------- | ----------------------------- |
| `main`    | Staging     | [staging.permits.nj.gov](https://staging.permits.nj.gov) | `mock` or `off`               |
| `release` | Production  | [permits.nj.gov](https://permits.nj.gov)                 | `prod`                        |

Set the feedback mode in Amplify’s branch environment settings. Unset or unrecognized values disable
the widget. Use `prod` only for production so testing stays out of the shared feedback dataset.

### Releasing

Merge to `main` and confirm staging before promoting the change to `release`:

```sh
git fetch origin
git switch release
git merge --ff-only origin/main
git push origin release
```

If the fast-forward merge fails, stop and reconcile branch drift rather than creating a merge
commit. Amplify deploys the push to production. Verify the published site afterward.

Pushing to `release` also creates a Git tag and GitHub release. The default version change is a
patch; include `#minor` or `#major` in a commit message to select a different change.

### Monorepo rollout

Coordinate these settings when merging the workspace migration:

1. Set `AMPLIFY_MONOREPO_APP_ROOT=packages/permits-site` for staging before its first migrated build.
2. Confirm branch rules and any required status checks before merging. The team follows “ship,
   show, ask”; a human approval is not a repository-wide merge requirement.
3. Verify staging routes, images, redirects, and feedback behavior before promoting to `release`.
4. Set the production package root when promoting the migration, then verify production and tagging.

These are deployment and repository settings; changing `amplify.yml` alone does not configure them.

## Contributing

We welcome bug reports, documentation improvements, accessibility feedback, and code contributions.
Read the [contribution guide](CONTRIBUTING.md), [Code of Conduct](CODE_OF_CONDUCT.md), and
[development guidance](AGENTS.md) before contributing. Report vulnerabilities privately using the
[security policy](SECURITY.md), not a public issue.

## Contact

For questions about permits or the pilot, email [permits@nj.gov](mailto:permits@nj.gov). You can
[sign up for permitting updates](https://public.govdelivery.com/accounts/NJGOV/signup/49470).
For repository support, email [team@innovation.nj.gov](mailto:team@innovation.nj.gov).

To explore working with the New Jersey Innovation Authority, read about
[joining the team](https://innovation.nj.gov/join.html).

## License

Code in this repository is licensed under the [MIT License](LICENSE).

## Disclaimer

The inclusion of development tools and technologies does not imply endorsement or recommendation.
Evaluate their suitability for your own use.

The pilot does not confer any enforceable rights on any party, and it does not guarantee any
particular outcome for entities that submit their projects or are selected to participate.
