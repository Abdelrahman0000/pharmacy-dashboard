# Decisions

## P0 bootstrap

| Decision | Alternatives | Reason | Date |
| --- | --- | --- | --- |
| Initialize the empty repository with one README-only commit on `main`, then develop on `chore/bootstrap`. | Create the first full implementation commit on `main`; use an unrelated orphan branch. | Keeps `main` limited to repository initialization and makes the P0 work reviewable as a pull request. | 2026-12-31 |
| Mock `GET /branches` returns a small fictional array. | Copy a production response. | P0 requires a development-only endpoint and forbids real user or production data. This mock response is not a backend contract. | 2026-12-31 |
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

## P3 orders

| Decision | Alternatives | Reason | Date |
| --- | --- | --- | --- |
| Keep the selected branch in an AppShell context and include it in the orders query key and API filter. | Global mutable state or an independent branch selector in each feature. | The selected branch is a shell-level choice shared by work queues and detail navigation; the backend remains authoritative for branch authorization. | 2026-12-31 |
| Validate list, detail, and mutation responses with Zod at the API boundary and preserve decimal money values as strings or numbers without coercing the response. | Trust inferred TypeScript types or silently normalize malformed responses. | Enforces the approved response-contract-first workflow and makes API drift visible. | 2026-12-31 |
| Poll the orders list every 20 seconds and invalidate list/detail queries after successful status transitions. | WebSockets or optimistic status updates. | Matches the approved polling architecture and avoids showing a transition before the backend confirms it. | 2026-12-31 |

## P4 delivery dispatch

| Decision | Alternatives | Reason | Date |
| --- | --- | --- | --- |
| Build dispatch from the selected branch's `GET /orders?status=READY_FOR_DELIVERY` queue, select at most 10 orders, and assign one eligible driver through `POST /delivery/trips`. | Client-side eligibility guesses or splitting one trip across branches. | The backend owns assignment and eligibility; the selected branch is explicit and the API remains authoritative. | 2026-12-31 |
| Show driver actions inside an order detail only when the session has `DELIVERY_AGENT`, the trip belongs to the signed-in user, and the branch assignment is on duty. | Treat delivery as a role or trust UI visibility alone. | Backend actions authorize by job title, trip ownership and on-duty assignment; the UI mirrors those checks without replacing server authorization. | 2026-12-31 |
| Do not invent a trip-list or trip-detail endpoint; use the ready-order queue for dispatch and the existing order detail response for assigned-stop actions. | Add client-only trip history assembled from order pages. | The backend has no trip read endpoint, so the UI must not imply a complete trip overview. | 2026-12-31 |
| Preserve the login token on HTTP 401 responses that are not the auth guard's `Unauthorized` message. | Clear the session on every 401. | Invalid delivery OTP also returns 401; it must not sign the driver out. | 2026-12-31 |
