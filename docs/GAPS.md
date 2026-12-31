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

- **Blocked on backend dependencies:** BE-2 PR #31 must be merged and deployed so `GET /delivery/drivers/eligible` exists; BE-3 PR #32 must be merged and its seed run in the target database so `DELIVERY_AGENT` is available. Do not merge P4 into dashboard `main` before both dependencies are live.
- The backend has no trip list/detail or delivery list read endpoint. Dispatch uses the ready-order queue, and driver actions are exposed only from an assigned order detail; a complete trip overview is not available.
- A trip containing failed deliveries cannot be completed until the return inspection workflow is completed by authorized staff. That return-inspection UI is outside P4.
- Browser runtime, keyboard-only review, contrast measurement, and responsive screenshots at 390/820/1440 remain unverified owner evidence.
