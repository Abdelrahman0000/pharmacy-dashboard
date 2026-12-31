# Decisions

## P0 bootstrap

| Decision | Alternatives | Reason | Date |
| --- | --- | --- | --- |
| Initialize the empty repository with one README-only commit on `main`, then develop on `chore/bootstrap`. | Create the first full implementation commit on `main`; use an unrelated orphan branch. | Keeps `main` limited to repository initialization and makes the P0 work reviewable as a pull request. | 2026-12-31 |
| Mock `GET /branches` returns a small fictional `data` array. | Copy a production response. | P0 requires a development-only endpoint and forbids real user or production data. This mock response is not a production API contract. | 2026-12-31 |
| No automated tests. Owner decision. Compensating controls: TypeScript strict, ESLint, check-tokens, production build in CI, Zod validation of API responses at the boundary (from P2), a mock-api that reproduces server errors, and a manual owner checklist per phase. | Automated test suites and a test runner. | This is a final, permanent owner decision for this repository; their absence is intentional and is not a phase gap. | 2026-12-31 |
| From every phase onward, replace test-based acceptance evidence with CI typecheck, lint, token-check and build results, screenshots at 390/820/1440 from mock-api, and the completed owner checklist. Starting in P2, validate every API response with a feature-level Zod schema and show visible errors on contract mismatches. | Automated test reports as phase evidence. | Owner amendment to the execution workflow. Preserve contract-first work, faithful mock behavior, scope limits, and honest reporting. | 2026-12-31 |

## P1 design system

| Decision | Alternatives | Reason | Date |
| --- | --- | --- | --- |
| Build the component kit as a development-only lazy-loaded route at `/__kit`, using the pre-approved Radix primitives and CSS Modules. | Add a component library or ship the kit in production. | P1 requires a visible component inventory without adding dependencies or production-only demo UI. | 2026-12-31 |
