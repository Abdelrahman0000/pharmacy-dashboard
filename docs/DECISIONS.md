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

## P4 delivery and responsive navigation

| Decision | Alternatives | Reason | Date |
| --- | --- | --- | --- |
| Replace the icon-only narrow sidebar with a fixed, labeled bottom navigation at widths up to 760px; keep the full sidebar on larger screens. | Hide navigation labels in a 64px rail. | Preserves discoverability and usable touch targets on mobile without consuming the content width. | 2026-12-31 |
| Build dispatch around the ready-orders queue, eligible-driver lookup, and atomic trip creation; keep the selected branch as shell state. | Simulate assignment locally or infer driver eligibility from order detail. | Backend eligibility and assignment are authoritative; the UI must not invent or cache eligibility. | 2026-12-31 |
| Cap a dispatch selection at 10 unique orders and require a currently eligible driver before enabling creation. | Allow arbitrary batch sizes or optimistic assignment. | Mirrors the backend trip DTO and transaction rules. | 2026-12-31 |

## P4b driver workflow

| Decision | Alternatives | Reason | Date |
| --- | --- | --- | --- |
| Render driver actions only for the assigned DELIVERY_AGENT with an active on-duty branch assignment; show trip status read-only to everyone else. | Treat DELIVERY_AGENT as a role or show driver controls to managers. | Backend authorization requires job title, trip ownership, and on-duty assignment; the UI mirrors the same boundary. | 2026-12-31 |
| Keep driver actions inside the existing order detail because the backend exposes no trip-list/detail read endpoint. | Add a fabricated trip history assembled from unrelated order pages. | Avoid implying data the API cannot provide. | 2026-12-31 |
| Preserve the login token for delivery OTP 401 responses and clear it only for the auth guard's Unauthorized response. | Clear the session on every HTTP 401. | Invalid OTP is an action-level authorization failure, not proof that the login session expired. | 2026-12-31 |

## P3 orders workbench follow-up

| Decision | Alternatives | Reason | Date |
| --- | --- | --- | --- |
| At widths of 1280px and above, open order details in a persistent side panel using the `selected` URL parameter; below that width, navigate to the standalone detail route. | Force a side panel at every width or replace the current detail route. | Keeps the list visible on desktop while preserving a readable mobile workflow and shareable URLs. | 2026-12-31 |
| Render status counts and the sidebar new-order count using existing `GET /orders?limit=1` responses and `meta.total`. | Invent aggregate endpoints or calculate totals from the current page. | Uses only the existing API and never presents a page-local count as a global total. | 2026-12-31 |
| Parse the address snapshot using the exact object persisted by checkout and show batch allocation data from the existing order detail response. | Keep address as opaque JSON or infer missing address fields. | The backend checkout service and Prisma relation confirm the stored field names and allocation includes. | 2026-12-31 |

## P1 accessibility follow-up

| Decision | Alternatives | Reason | Date |
| --- | --- | --- | --- |
| Use `#006B5B` for the visible keyboard focus indicator instead of the lighter turquoise token. | Keep the original token for brand consistency. | The original measured below 3:1 against the light surfaces; the replacement measures above 6:1. | 2026-12-31 |

## P9 final readiness

| Decision | Alternatives | Reason | Date |
| --- | --- | --- | --- |
| Do not add or run automated tests or a test runner for the dashboard; mark the Playbook E2E-report item as an explicit owner-approved deviation. | Add E2E tests to satisfy the generic final checklist. | Preserves the permanent owner decision; the approved CI checks are token validation, strict TypeScript, lint, and production build. | 2026-12-31 |
| Do not claim production readiness while the production URL and visual browser checks are unverified. | Treat a successful GitHub build as proof of a live deployment. | Build success does not prove Vercel deployment, login-page availability, or runtime behavior. | 2026-12-31 |
| Keep production deployment manual and only from `main`; do not deploy during this documentation/readiness PR. | Trigger a deployment from the phase branch or use an ad-hoc deployment. | Preserves the deployment policy and avoids consuming the limited Vercel deployment quota. | 2026-12-31 |
