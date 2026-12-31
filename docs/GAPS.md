# Gaps and Constraints

## P1

- Browser verification and screenshots at 390/820/1440 have not yet been captured; manual owner review remains required.
- All eight status text/background pairs and the key body/action pairs were calculated in `docs/ACCESSIBILITY-REVIEW.md` and meet WCAG AA normal-text contrast. The focus token was darkened to exceed the 3:1 non-text contrast target on white and paper. This is a token calculation, not an axe scan.
- axe scan, keyboard-only traversal, RTL arrow-key behavior, focus trapping/return, screen-reader announcements, and 390/820/1440 screenshots remain unverified because no browser session is connected.

## P2

- Production authentication was not exercised with real credentials. Only the unauthenticated session endpoint response was observed; owner approval is required before any production login.

## P3

- Order detail intentionally presents the customer's address snapshot as an opaque API value; a structured address presentation is not assumed until its persisted JSON contract is confirmed.
- Browser runtime verification and responsive screenshots for this phase remain outstanding owner verification evidence.

## P4

- The backend has no trip-list or trip-detail read endpoint. Dispatch uses the paginated READY_FOR_DELIVERY order queue, and driver actions are exposed from each assigned order detail. A consolidated trip checklist/history is not available without a separately approved backend proposal.
- Orders assigned to a planned trip may remain visible in the READY_FOR_DELIVERY queue until the driver starts the trip; the dispatch screen now explains this backend limitation.
- Driver actions require the signed-in user to be the assigned DELIVERY_AGENT and to have an active on-duty branch assignment. Other staff can view trip and delivery status but cannot execute driver actions.
- A trip with failed deliveries cannot be completed until the return-inspection workflow is completed by authorized staff. This dependency is handled by the backend; P4 does not add return inspection.
- BE-3 was merged into `pharmacy-backend` main in PR #32 (commit `a7381fa95e42c9854716f1c996d171ca4ad9d81f`). The seed has not been run against a live database; no production seed was run.
- Production deployment of the backend dependencies and live delivery actions have not been verified. No production login or write was performed.
- Browser runtime, keyboard-only review, contrast measurement, and screenshots at 390/820/1440 remain unverified owner evidence.
## P5

- The returns desk reads `RETURNING` orders, allows authorized users to receive returned deliveries, and inspect every allocation with a damaged quantity.
- Backend BE-4 is merged in `pharmacy-backend` main (PR #34, commit `f01c75a88d0d2c4384d88af059c70f3bf1989750`): COMPANY_OWNER can receive and inspect returns across branches without a UserBranch assignment; all other roles retain active on-duty assignment checks.
- Production deployment and live production return processing have not been verified. Do not claim the workflow is live until the backend deployment is confirmed.
