---
paths:
  - "**/*.ts"
  - "**/*.tsx"
  - "**/*.mts"
  - "**/*.cts"
---

# TypeScript quality

## Tooling

Follow the repository's TypeScript, formatter, and linter configuration:

- Run the documented type-check, lint, and test commands before review.
- Keep direct dependencies exact and update the lockfile with dependency changes.
- Let tooling enforce formatting instead of reproducing its rules manually.

## Modules and types

Use focused modules with explicit boundaries:

- Use ES modules, static imports, and type-only imports where appropriate.
- Prefer named arrow functions and parameter-object interfaces for functions with many inputs.
- Separate pure transformations from side effects and keep functions focused.
- Use `unknown` at untyped boundaries and narrow it; do not use `any`.
- Use named interfaces for public contracts and readonly members unless mutation is intentional.
- Document exported contracts when their purpose is not clear from names and types.
- Validate environment variables, external responses, files, and user input at boundaries.

## Errors and effects

Keep asynchronous work and side effects explicit:

- Await every promise and start independent work together when safe.
- Rethrow unexpected errors with context or convert known failures to typed domain errors.
- Centralize environment access at configuration boundaries.
- Never log secrets, credentials, or personal information.
- Keep tests deterministic and independent of live network services.
