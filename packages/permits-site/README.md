# Permits site

`@newjersey/permits-site` contains the static Astro application, its editorial content, the DEP
importer, and its tests. Use the [root README](../../README.md) for installation and deployment.

## Package commands

Run package commands from the repository root with an explicit filter:

```sh
pnpm --filter @newjersey/permits-site dev
pnpm --filter @newjersey/permits-site preview
pnpm --filter @newjersey/permits-site test:unit:watch
pnpm --filter @newjersey/permits-site import:dep /absolute/path/to/report.csv --dry-run
```

Importer paths are relative to the package working directory. Use an absolute report path to avoid
ambiguity. Review the dry-run output and confirm publication approval before omitting `--dry-run`.
Never commit raw agency reports.

## Structure and content

The package keeps application-owned files together:

```text
src/
  assets/             Images and icons processed by Astro
  components/         Page sections and shared UI
  content/            Page, component, project, news, and FAQ content
  content.config.ts   Collection definitions
  layouts/            Shared document shell and metadata
  pages/              Static routes and generated project pages
  schemas/            Shared content and agency-data contracts
  styles/             Site additions to Grove
  utils/              Shared transformations and browser utilities
public/               Files served verbatim
scripts/dep-import/   Local CSV importer and tests
tests/                Browser, accessibility, and local visual tests
```

Edit content in `src/content/` rather than hard-coding approved copy in components. Collection
schemas validate entries during development and builds. Numeric `order` fields control display
sequence. Images in `src/assets/` use Astro optimization; stable filenames such as favicons and
social images belong in `public/`.

Grove comes from the pinned `@newjersey/njwds` package. Existing asset imports remain in place;
the template’s generated Grove asset-copy pipeline is not needed for the current site.

## Feedback and analytics

`PUBLIC_FEEDBACK_WIDGET_MODE` controls the statewide
[NJ feedback widget](https://github.com/newjersey/feedback-widget) at build time:

| Value  | Behavior                                                                   |
| ------ | -------------------------------------------------------------------------- |
| `prod` | Renders the widget and submits real ratings, comments, and email addresses |
| `mock` | Renders the widget but stubs its API calls in the browser                  |
| `off`  | Omits the widget and its bundle                                            |

Unset or unrecognized values default to `off`. The widget pushes a `click_feedback_rating` event to
`window.dataLayer` in both enabled modes. Browser tests must use `mock`, not `prod`.

`BaseLayout.astro` loads Google Analytics measurement ID `G-MQW66RVY5X` and Google Tag Manager
container `GTM-WC35BQ2B`. These are public browser identifiers, not credentials. The Tag Manager
container must not emit the same Analytics measurement ID or visits will be counted twice.
Browser tests block analytics requests.

## Browser and visual tests

Build with mock feedback before running the browser suite:

```sh
PUBLIC_FEEDBACK_WIDGET_MODE=mock pnpm build
pnpm test:accessibility
```

The suite uses the package preview server on `127.0.0.1:4322` and checks desktop, tablet, mobile,
and 320-pixel viewports. It covers content, routes, images, links, interaction, and WCAG 2.1 A and AA
axe rules. The CI workflow also asserts that the widget is present to prevent silent test skips.

Visual tests are local-only because screenshots differ across operating systems. Record baselines
on the comparison base before testing the migration; for revisions before the workspace move,
run the old root `pnpm test:visual --update-snapshots` command. Current workspace commands are:

```sh
pnpm --filter @newjersey/permits-site test:visual --update-snapshots
pnpm --filter @newjersey/permits-site test:visual
```

Baselines live in `tests/visual.spec.ts-snapshots/` and are ignored. Test results and image differences
live in this package’s `test-results/`. Do not treat newly recorded baselines as evidence of unchanged
visual behavior. To remove package-local generated output intentionally, run
`pnpm --filter @newjersey/permits-site clean`.
