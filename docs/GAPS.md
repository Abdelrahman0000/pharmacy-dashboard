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

- The returns desk reads `RETURNING` orders and their verified detail contracts. Receiving and inspection actions are intentionally withheld pending BE-4.
- Both backend return handlers currently require an active on-duty `UserBranch` assignment even when the actor has `COMPANY_OWNER` and `PROCESS_DELIVERY_RETURNS`. The owner session contract exposes all-branch scope with an empty branch list, so the owner workflow can be rejected despite having the permission.
- See `BACKEND-PROPOSALS.md` for BE-4. Do not represent return processing as operational until the backend change is approved, merged, deployed, and verified.
