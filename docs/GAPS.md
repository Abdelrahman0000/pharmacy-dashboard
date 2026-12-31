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

- No trip-list or trip-detail read endpoint exists. Dispatch uses the paginated READY_FOR_DELIVERY queue, and driver actions are exposed from each assigned order detail. A consolidated trip checklist/history would require a separately approved backend proposal.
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
- The backend's `GET /batches` response does not include branch-specific on-hand or unreserved quantities. The batch picker therefore cannot pre-filter batches by selected branch or guarantee sufficient stock; the backend remains authoritative and rejects invalid stock-out requests. A branch inventory lookup endpoint would be needed to improve this selection UX.
- Browser runtime verification, real-user permission checks, and responsive screenshots at 390/820/1440 remain unverified. No production deployment or stock mutation was performed.


## P7 — Ledger and notifications

- The ledger is read-only and consumes the live `GET /inventory/movements` endpoint with branch, batch, movement type, date range, and pagination filters.
- The backend response currently omits the `createdBy` relation and existing movement rows may have a null `createdById`; the dashboard does not infer a performer and displays "غير مسجل" when the name is unavailable.
- The notification center uses `GET /notifications`, `GET /notifications/unread-count`, `PATCH /notifications/:id/read`, and `PATCH /notifications/read-all`. It refreshes the unread count every 30 seconds and updates cached count/list after read actions.
- Known backend notification types are translated to Arabic. Unknown types display their original title/body and intentionally have no entity link, even if an orderId is present.
- Browser runtime verification and screenshots at 390/820/1440 remain outstanding. No production notification mutation or stock mutation was performed.
