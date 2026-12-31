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

- Dashboard P4 requires backend BE-2 PR #31 to be merged and deployed before production integration can be verified. The dashboard mock and contract are implemented against the approved BE-2 contract.
- Responsive shell and dispatch styles are implemented, but browser verification and screenshots at 390/820/1440 remain not verified until a browser session is available.
- Dispatch does not show existing trip history because the backend has no trip-list read endpoint; P4 only creates trips and shows the immediate creation result.
