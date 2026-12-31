# Decisions

## P0 bootstrap

| Decision | Alternatives | Reason | Date |
| --- | --- | --- | --- |
| Initialize the empty repository with one README-only commit on `main`, then develop on `chore/bootstrap`. | Create the first full implementation commit on `main`; use an unrelated orphan branch. | Keeps `main` limited to repository initialization and makes the P0 work reviewable as a pull request. | 2026-12-31 |
| Mock `GET /branches` returns a small fictional `data` array. | Copy a production response. | P0 requires a development-only endpoint and forbids real user or production data. This mock response is not a backend contract. | 2026-12-31 |
| No automated tests. Owner decision. Compensating controls: TypeScript strict, ESLint, check-tokens, production build in CI, Zod validation of API responses at the boundary, faithful mock responses, and a manual owner checklist per phase. | Automated test suites and a test runner. | Final, permanent owner decision; absence is intentional and is not a phase gap. | 2026-12-31 |
| Replace test-based acceptance evidence with CI typecheck, lint, token-check and build results, screenshots at 390/820/1440 from mock-api, and the completed owner checklist. | Automated test reports as phase evidence. | Owner amendment to the execution workflow. | 2026-12-31 |

## P1 design system

| Decision | Alternatives | Reason | Date |
| --- | --- | --- | --- |
| Build the component kit as a development-only lazy-loaded route at `/__kit`, using the pre-approved Radix primitives and CSS Modules. | Add a component library or ship the kit in production. | P1 requires a visible component inventory without adding dependencies or production-only demo UI. | 2026-12-31 |

## P2 authentication and shell

| Decision | Alternatives | Reason | Date |
| --- | --- | --- | --- |
| Store the access token in sessionStorage and validate the server session on app load. | Persistent localStorage or trusting the login response as the full session. | Limits token persistence to the current browser session and uses the authoritative BE-1 session contract. | 2026-12-31 |
| Reject CUSTOMER at the Zod session boundary; authorize navigation with permission codes returned by the API. | Hardcoded role IDs or client-side role assumptions. | Matches the backend contract and owner role policy. | 2026-12-31 |
