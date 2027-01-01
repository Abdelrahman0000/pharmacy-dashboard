# Gaps and Constraints

## P1

- Token-level contrast calculations are documented in `docs/ACCESSIBILITY-REVIEW.md`. Status pairs range from 5.33:1 to 6.81:1; the new focus indicator measures 6.45:1 on white and 6.01:1 on paper.
- axe scan, keyboard-only traversal, RTL arrow-key behavior, dialog focus trapping/return, screen-reader announcements, and screenshots at 390/820/1440 remain unverified because no browser session was available.

## P2

- Password reauthentication and one-time retry of interrupted requests are implemented in PR #11 and merged. Browser runtime verification remains pending.
- Production authentication was not exercised with real credentials; no production login was performed.

## P3

- The responsive orders workbench, status counts, sidebar new-order count, structured customer address, and allocated batch/expiry details are implemented and merged in PR #14.
- Browser runtime verification and screenshots at 390/820/1440 remain outstanding.

## P4

- Backend PR #38 adds permission-protected trip-list and trip-detail read endpoints. Dashboard PR #31 adds a branch-scoped trip history and detail workspace. Both remain unmerged; the trip-history UI is therefore pending those PRs.
- Orders assigned to a planned trip may remain visible in the READY_FOR_DELIVERY queue until the driver starts the trip; the dispatch screen explains this API limitation.
- Driver actions require the signed-in user to be the assigned DELIVERY_AGENT with an active on-duty branch assignment. Other staff see trip status read-only.
- A trip with failed deliveries cannot be completed until authorized staff complete return inspection.
- BE-3 was merged into `pharmacy-backend` main in PR #32 (commit `a7381fa95e42c9854716f1c996d171ca4ad9d81f`). The seed was not run against a live database; no production seed was run.
- As checked on 2026-12-31, the latest Vercel production deployments did not include the newest dashboard P1/P3 commits or backend BE-3 merge. No manual deployment was triggered.
- Browser runtime verification, keyboard review, and responsive screenshots for P4 remain unverified.

## P5

- The returns desk reads `RETURNING` orders, allows authorized users to receive returned deliveries, and inspect every allocation with a damaged quantity.
- Backend BE-4 is merged in `pharmacy-backend` main (PR #34, commit `f01c75a88d0d2c4384d88af059c70f3bf1989750`): COMPANY_OWNER can receive and inspect returns across branches without a UserBranch assignment; all other roles retain active on-duty assignment checks.
- Production deployment and live production return processing have not been verified. Do not claim the workflow is live until the backend deployment is confirmed.

## P6

- The stock-requests page uses the live inventory request, product, and batch endpoints. Request-list pagination is normalized from the backend's actual `pagination` field, not `meta`.
- Stock-in supports an existing batch or a new batch with product, batch number, expiry date, and quantity. Stock-out requires a batch and quantity. Approval and rejection are shown only when the session includes the corresponding permissions; rejection requires a reason.
- Dashboard PR #35 uses the existing `GET /inventory/stock-levels?branchId=...` API to show branch-specific available quantity after reservations and prevent selecting a stock-out quantity above the current available amount. PR #35 is pending CI.
- Browser runtime verification, real-user permission checks, and responsive screenshots at 390/820/1440 remain unverified. No production deployment or stock mutation was performed.

## P7 — Ledger and notifications

- The ledger is read-only and consumes the live `GET /inventory/movements` endpoint with branch, batch, movement type, date range, and pagination filters.
- The backend now returns the `createdBy` relation (`id`, `name`). Historical movements or movements from legacy paths may still have no performer; the UI displays "غير مسجل" only when `createdBy` is null.
- The notification center uses `GET /notifications`, `GET /notifications/unread-count`, `PATCH /notifications/:id/read`, and `PATCH /notifications/read-all`. It refreshes the unread count every 30 seconds and updates cached count/list after read actions.
- Known backend notification types are translated to Arabic. Unknown types display their original title/body and intentionally have no entity link, even if an orderId is present.
- P7 documentation was aligned with backend main in dashboard PR #21. Its CI run #53013517623 completed successfully.
- Browser runtime verification and screenshots at 390/820/1440 remain outstanding. No production notification mutation or stock mutation was performed.

## P8 — Home work queues

- Dashboard PR #23 is merged in `main` at `e24be82227c99fb67ddde1bc393229774148f8b8`; its PR CI and the subsequent main CI run #53016701311 both succeeded.
- The home page reads counts from the existing orders, stock-request, and unread-notification APIs; rows navigate to filtered operational lists. It includes an explicit "غير متاح بعد" reports section and does not add KPI charts or mock totals.
- Browser verification and screenshots at 390/820/1440 remain unverified.

## P9 — Final readiness

| Playbook acceptance item | Status | Evidence / limitation |
| --- | --- | --- |
| Production URL opens and displays the login page. | Not verified | Vercel project/deployment reads returned 403 Forbidden in this session. No production deployment or manual deploy was attempted. |
| No real data or secrets are present in the repository. | Partial | The tracked-file tree contains only `.env.example` among environment files, and `.gitignore` excludes `.env` and `.env.*` while allowing the example. This is not a full secret-scanning attestation. |
| README, GAPS, and DECISIONS exist and are understandable. | Done | README and both decision/gap records are updated in this phase. |
| E2E reports are green. | Owner-approved deviation | Automated tests and a test runner are intentionally prohibited by permanent owner decision. CI uses token checks, TypeScript, lint, and production build as compensating checks. |

- The GitHub Actions quality workflow was green on P8 main commit `e24be82227c99fb67ddde1bc393229774148f8b8` (run #53016701311). P9 must pass the same workflow before merge.
- Browser screenshots at 390/820/1440, keyboard-only traversal, screen-reader checks, and the production login-page smoke check remain unverified. The connected browser session was unavailable in the previous review attempt.
- No production login, write request, seed, or manual deployment was performed.
- P9 should not be described as fully production-verified until the production URL and visual smoke checks are confirmed.

## Current owner-approved work (2027-01-01)

- Backend PR #39: branch weekly schedules and date exceptions API; CI passed.
- Backend PR #40: company-owner role/permission management, job-title administration, and role-change history APIs; latest CI is rerunning after a safeguard against deactivating assigned job titles.
- Dashboard PR #31: branch schedule editor, date exceptions, and delivery trip history/detail; CI passed. Depends on backend PRs #38 and #39.
- Dashboard PR #32: owner-only role/permission, job-title, and role-history workspace; CI is rerunning after a TypeScript cleanup. Depends on backend PR #40.
- Dashboard PR #35: branch-aware stock-out batch availability; CI passed after a TypeScript narrowing fix.
- Backend PR #42 adds the real sales-report summary endpoint; Dashboard PR #36 adds a date-filtered reports workspace. Both are awaiting CI and depend on each other.\n- Production deployment and browser visual verification remain outstanding. No production write, seed, or manual deployment was performed.
