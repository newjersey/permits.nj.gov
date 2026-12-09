# Template adoption

This repository adopts the applicable standards from
[`newjersey/innovation-monorepo-template`](https://github.com/newjersey/innovation-monorepo-template)
at commit `cf292fbe576a128e476e0ce07818f33b2b45bca9`. The template is a source of shared standards,
not a requirement to retain every sample application or replace working product behavior.

## Adopted standards

The workspace separates shared policy from the deployed application:

- Root `package.json` owns shared quality tooling, package metadata, and recursive commands.
- `packages/permits-site` owns the existing Astro application, its importer, content, and tests.
- `pnpm-workspace.yaml` defines packages, exact dependency saves, strict peer checks, the hoisted
  linker, build permissions, and the Astro runtime peer correction.
- Root and package `AGENTS.md` files provide scoped guidance, with sibling `CLAUDE.md` symlinks.
- Contributor documentation, the Code of Conduct, and the pull request template support outside
  contributions without requiring internal tickets or review tools.
- CI retains the template’s pinned setup actions and verification commands. Dependency audits retain
  the production high-severity gate and add the template’s critical-severity gate across development
  dependencies.
- Amplify builds at the workspace root and publishes the application package’s static output.

## Intentional differences

### Runtime and infrastructure

The migration avoids unused infrastructure and preserves compatible tooling:

- The only application is the existing static Astro site. No Next.js, React, Vite, Hono, Python,
  Docker, Lambda, or sample-language infrastructure is added.
- Node.js stays at the project’s newer pinned `24.23.0` version rather than downgrading to the
  template’s `24.22.3`. pnpm, Biome, and lint-staged adopt the template’s exact versions.
- Renovate remains the dependency-update system. Adding the template’s Dependabot configuration
  would duplicate package and GitHub Actions update requests.
- Existing Grove imports remain; the template’s asset-copy scripts are unnecessary for this site.
- Amplify uses Corepack from the pinned Node.js 24 environment to select pnpm from `package.json`,
  rather than repeating its version in a global-install command.

### Product and quality

The migration retains product-specific behavior and existing quality checks:

- Existing content collections, routes, analytics, feedback modes, and release tagging remain.
- Existing reviewer selection stays scoped to this team rather than adopting the template’s team
  and Slack channel. Its mapping remains a variable, its shared scripts are pinned to
  an immutable commit, and fork PRs skip this automation.
- CSpell and the full browser suite remain, including route, content, feedback, and axe checks.
  `pnpm test` now means unit tests; `pnpm test:accessibility` runs the existing browser suite.
- CI uses one job rather than the template’s reusable-workflow split. This single application shares
  one dependency installation and one mock-feedback build instead of repeating setup across runners.
- Astro linting stays enabled, unlike the template’s Astro override. The scrollable permit timeline
  keeps a file-scoped `tabindex` exception. Playwright environment flags and importer console output
  have narrowly scoped exceptions to the template’s TypeScript rules.

## Rollout requirements

The [deployment guide](../README.md#monorepo-rollout) describes Amplify package-root settings,
required-check configuration, staging verification, and production promotion. These settings are
not changed by a source-code migration alone.

The separate publication review must remain private. Do not commit its evidence, source reports,
or local review notes to this repository. A clean automated scan does not establish permission to
publish historical content or remove the need to review GitHub-hosted material.
