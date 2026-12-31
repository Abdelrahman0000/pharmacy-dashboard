# Gaps and Constraints

## P1

- Browser verification and screenshots at 390/820/1440 have not yet been captured; manual owner review remains required.
- Contrast ratios have not yet been measured with an external accessibility tool; do not mark the contrast acceptance item verified until measured.
- Keyboard and screen-reader behavior require manual owner review.

## P2

- Production authentication was not exercised with real credentials. Only the unauthenticated session endpoint response was observed; owner approval is required before any production login.

## P3

- Order detail intentionally presents the order's customer-facing address snapshot as an opaque API value; a structured address presentation is not assumed until its persisted JSON contract is confirmed.
- Browser runtime verification and responsive screenshots for this phase remain outstanding owner verification evidence.

## P4

- **Blocked on backend dependencies:** BE-2 PR #31 has been merged into backend `main` (merge commit `0d3aad63949643f8c960b56393ea60a3099cb5cf`), but the production deployment of `GET /delivery/drivers/eligible` is not verified. Vercel deployment lookup returned 403, so do not assume the route is live. BE-3 PR #32 remains open; it must be merged and its seed run in the target database so `DELIVERY_AGENT` is available. Do not merge P4 into dashboard `main` until BE-2 is verified live and BE-3 is merged and seeded.
- The backend has no trip list/detail or delivery list read endpoint. Dispatch uses the ready-order queue, and driver actions are exposed only from an assigned order detail; a complete trip overview is not available.
- Before returning, the driver must finalize every stop and record cash collection for every delivered order. The backend `return` action does not pre-check cash collection; `complete` rejects a delivered stop whose payment remains pending, so the UI warns the driver before returning. The backend has no trip read endpoint to display a consolidated stop checklist.
- A trip containing failed deliveries cannot be completed until the return inspection workflow is completed by authorized staff. That return-inspection UI is outside P4.
- Browser runtime, keyboard-only review, contrast measurement, and responsive screenshots at 390/820/1440 remain unverified owner evidence.
