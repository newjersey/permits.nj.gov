## Related issue

<!-- Link a GitHub issue or internal ticket, if available. Internal access is not required. -->

## Outcome and approach

<!-- Explain the user-visible result, why it matters, and non-obvious choices or alternatives.
     For visual changes, include desktop and mobile before-and-after screenshots alongside the
     explanation they support. Omit screenshots when they would not help explain the change. -->

## Steps to test

<!-- Include exact commands, test data, manual checks, and any remaining verification gaps. -->

## Accessibility

<!-- Describe the applicable checks, or explain why this change does not affect the interface. -->

- [ ] All actions work with a keyboard and screen reader.
- [ ] Names, labels, descriptions, and errors are available to assistive technology.
- [ ] Heading order, focus visibility, focus management, and reading order make sense.
- [ ] The change works at mobile, tablet, and desktop sizes, including zoom.
- [ ] Automated accessibility checks pass; manual checks and any exceptions are documented.

## Author checklist

- [ ] I reviewed my changes and updated relevant documentation.
- [ ] `pnpm check`, `pnpm test`, `pnpm build`, and `pnpm test:accessibility` pass.
- [ ] Browser tests use a mock feedback-widget build and do not submit real responses.
- [ ] My commits are signed, and no credentials, private reports, or generated artifacts are included.

## Notes

<!-- Record follow-up work, operational constraints, or context useful to reviewers. -->
