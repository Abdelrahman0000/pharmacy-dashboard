# Gaps and Constraints

## P1

- Browser verification and screenshots at 390/820/1440 have not yet been captured; manual owner review remains required.
- Contrast ratios have not yet been measured with an external accessibility tool; do not mark the contrast acceptance item verified until measured.
- Keyboard and screen-reader behavior require manual owner review.

## P2

- Production authentication was not exercised with real credentials. Only the unauthenticated session endpoint response was observed; owner approval is required before any production login.

## P3

- Order detail intentionally presents the customer's address snapshot as an opaque API value; a structured address presentation is not assumed until its persisted JSON contract is confirmed.
- Browser runtime verification and responsive screenshots for this phase remain outstanding owner verification evidence.

## P4

- Dispatch loads the branch-scoped eligible-driver list from GET /delivery/drivers/eligible?branchId= and presents the returned drivers in a selector. The backend filters for active, on-duty DELIVERY_AGENT users without an active trip; POST /delivery/trips revalidates eligibility transactionally.
- Responsive shell and dispatch styles are implemented, but browser verification and screenshots at 390/820/1440 remain not verified until a browser session is available.
- Dispatch does not show existing trip history because the backend has no trip-list read endpoint; P4 only creates trips and shows the immediate creation result.


## P5

- The returns desk reads `RETURNING` orders, allows authorized users to receive returned deliveries, and inspect every allocation with a damaged quantity.
- Backend BE-4 is merged in `pharmacy-backend` main (PR #34, commit `f01c75a88d0d2c4384d88af059c70f3bf1989750`): COMPANY_OWNER can receive and inspect returns across branches without a UserBranch assignment; all other roles retain active on-duty assignment checks.
- Production deployment and live production return processing have not been verified. Do not claim the workflow is live until the backend deployment is confirmed.
