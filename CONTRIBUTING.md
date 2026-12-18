# Contributing

## Development Workflow

1. Use Node.js 24 and run `corepack enable`.
2. Install dependencies from the repository root with `pnpm install --frozen-lockfile`.
3. Start the site with `pnpm dev`.
4. Keep changes focused and preserve approved content and visual design unless the work explicitly
   changes them.
5. Run `pnpm check`, `pnpm test:unit`, `pnpm build`, and `pnpm test` before requesting review.

The pre-commit hook runs lint-staged. It is a fast local guard, not a replacement for the full
checks.

## Content Changes

Prefer content collection entries over hard-coded copy:

- Update shared page content in `packages/permits-site/src/content/pages/home.json`.
- Add or update one file per project in `packages/permits-site/src/content/projects/`.
- Add or update one Markdown file per FAQ in `packages/permits-site/src/content/faqs/`.

When the content model changes, update `packages/permits-site/src/content.config.ts` first. Use explicit schemas and
constrained values where the allowed content is known. Do not bypass collection types with casts.

Project and FAQ filenames begin with their display order for readability, but rendering uses the
numeric `order` field. Keep both in sync.

### Requests for more information

When an agency asks the applicant for more information, add an entry to the permit's `requests`
list. For DEP, a Notice of Administrative Deficiency (NAD) is a Completeness Review request and a
Notice of Technical Deficiency (NTD) is a Technical Review request.

```json
"requests": [
  { "step": "Completeness Review", "sentDate": "2026-05-16", "responseDate": "2026-05-20" },
  { "step": "Technical Review", "sentDate": "2026-07-16" }
]
```

- `step` must match the name of one of the permit's `steps`.
- `sentDate` is when the agency sent the request. Leave it out if it is unknown.
- `responseDate` is when the applicant responded. It cannot be before `sentDate`.
- Add a new entry for each request. Never delete or replace earlier entries; they are the
  permit's request history.

A request without a `responseDate` is open. While a permit is In Review, its newest open request
shows as an alert on the permit card (see `openRequest` in `packages/permits-site/src/models/permit.ts`). The alert and
chip copy lives in `packages/permits-site/src/content/projects-page/page.json`.

## Component Design

Use focused Astro components under `packages/permits-site/src/components/`. Organize by meaningful page section or
reusable behavior rather than a formal atoms/molecules hierarchy.

Components should:

- Accept typed props and remain stateless by default.
- Own the markup and scoped styles for one clear responsibility.
- Use semantic HTML before adding ARIA.
- Reuse a component when it removes meaningful duplication or centralizes behavior.
- Import local images from `packages/permits-site/src/assets/` and render them with Astro's `Image` or `Picture`.
- Use Grove's `uswds-init.min.js` and `uswds.min.js` for documented interactions when the server-rendered document is the sole DOM owner.
  - This will not be compatible in an Astro island that uses React, if we ever incorporate one.

Do not add React or another UI framework for a static component. If future functionality requires
browser state, use the smallest suitable Astro island, document why hydration is needed, and choose
the narrowest appropriate `client:*` directive.

## Styles

[Grove](https://grove.nj.gov) is the design-system baseline, delivered by the `@newjersey/njwds`
package. Put truly global tokens and compatibility rules in
`packages/permits-site/src/styles/global.css`; keep component-specific rules in scoped component styles.

Preserve keyboard access, visible focus, responsive behavior, heading order, and sufficient color
contrast. New-tab links must use `rel="noopener"` and include accessible new-tab text; use
`ExternalLink.astro` for this behavior.

## Dependencies

Use pnpm and commit changes to `pnpm-lock.yaml`. Prefer Astro's built-in capabilities before adding
a package. Explain new runtime dependencies in the pull request and remove packages that are no
longer used.

For framework upgrades, use Astro's official upgrader when available, then run all quality gates
sequentially. Avoid running `astro check` and `astro build` concurrently because they share Astro's
generated content cache.

TypeScript is pinned to 6.0 because the current `@astrojs/check` release does not support TypeScript
7. Revisit the pin when Astro Check adds support.

## Analytics

`BaseLayout.astro` loads both Google Analytics measurement ID `G-MQW66RVY5X` and Google Tag Manager
container `GTM-WC35BQ2B`. The GTM container must not emit the same Google Analytics measurement ID, or
visits will be counted twice. Browser tests block analytics requests.

## Pull Requests

Describe the user-visible result, implementation choices that affect future work, and exact
verification performed. Include desktop and mobile screenshots for visual changes. Do not include
generated `dist/`, `.astro/`, Playwright reports, or local environment files.

Internal tickets and review tools are not required for outside contributors. Follow the
[Code of Conduct](CODE_OF_CONDUCT.md), and use [SECURITY.md](SECURITY.md) to report vulnerabilities.
