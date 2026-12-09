# Permits site

This is a static Astro application using TypeScript and Grove. Run commands from the repository
root using the existing commands or the `@newjersey/permits-site` filter. Read the root `README.md`
and `CONTRIBUTING.md` for content, testing, analytics, and importer details.

## Components and content

- Consult Grove documentation at `https://grove.nj.gov` and examples at
  `https://storybook.grove.nj.gov` before adding custom markup, styling, or behavior. Where available,
  use `newjersey/njwds-docs` and `newjersey/njwds` source to verify component contracts.
- Prefer Grove and USWDS primitives, semantic HTML, utilities, and tokens over application-owned code.
- Keep Astro components server-rendered; do not add a client framework for static content.
- Use Grove's documented initialization and behavior scripts when the document is the sole DOM owner.
  Do not attach competing handlers to Grove-owned controls.
- Preserve the existing component and content conventions in `CONTRIBUTING.md`.
- Keep approved user-facing copy in `src/content/` and update its schemas when contracts change.
- Preserve the existing content collection and page structure; the template's sample locales and pages
  are not requirements for this application.

## Accessibility and testing

- Preserve the project's WCAG 2.1 AA target. Automated scans do not replace manual accessibility
  verification.
- Verify keyboard access, visible focus, accessible names, focus management, and responsive behavior.
- Preserve the focusable, horizontally scrollable permit timeline. Its file-scoped Biome exception
  permits `tabindex` so keyboard users can scroll the list; do not remove it to satisfy a lint rule.
- Keep unit tests next to modules and browser tests under `tests/`. Test observable behavior and keep
  tests independent of live services. Do not submit real feedback from tests.
- Build before running browser tests. Visual baselines are local-only and ignored.

## Boundaries

- Read environment settings at explicit configuration boundaries. Playwright configuration has a
  scoped Biome exception for its CI and visual-test environment flags.
- The DEP command-line entry point intentionally writes summaries to the console; application
  modules do not inherit its scoped logging exception.
- Resolve importer content paths relative to `import.meta.url`. Pass an absolute CSV path when
  invoking the package command directly. The root `pnpm import:dep` command preserves relative paths.
- Preserve unknown and unpublished data decisions for an authorized editor; a valid schema does not
  establish permission to publish agency information.
