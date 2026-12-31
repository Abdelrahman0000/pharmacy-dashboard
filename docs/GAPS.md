# Gaps and Constraints

## P1

- Browser verification and screenshots at 390/820/1440 have not yet been captured; manual owner review remains required.
- Keyboard navigation and screen-reader behavior have not yet been exercised in a browser. Radix primitives and visible focus styles are present in source, but runtime behavior remains unverified.
- Contrast ratios were calculated for all eight status text/background pairs; all measured values are 5.33:1 or higher. This is a calculation, not an axe scan or complete accessibility certification.
- Keyboard and screen-reader behavior require manual owner review.

## P2

- Production authentication was not exercised with real credentials. Only the unauthenticated session endpoint response was observed; owner approval is required before any production login.

## P3

- Responsive browser runtime verification and screenshots at 390/820/1440 remain outstanding owner evidence.
- Browser runtime verification and responsive screenshots for this phase remain outstanding owner verification evidence.

## P4

- The backend has no trip-list or trip-detail read endpoint. Dispatch uses the paginated READY_FOR_DELIVERY order queue, and driver actions are exposed from each assigned order detail. A consolidated trip checklist/history is not available without a separately approved backend proposal.
- Orders assigned to a planned trip may remain visible in the READY_FOR_DELIVERY queue until the driver starts the trip; the dispatch screen now explains this backend limitation.
- Driver actions require the signed-in user to be the assigned DELIVERY_AGENT and to have an active on-duty branch assignment. Other staff can view trip and delivery status but cannot execute driver actions.
- A trip with failed deliveries cannot be completed until the return-inspection workflow is completed by authorized staff. This dependency is handled by the backend; P4 does not add return inspection.
- BE-3 (core DELIVERY_AGENT and BRANCH_MANAGER job-title seed) remains open in backend PR #32. It must be merged and the seed run in the target database before driver assignment works in a newly initialized environment. No production seed was run.
- Production deployment of the backend dependencies and live delivery actions have not been verified. No production login or write was performed.
- Browser runtime, keyboard-only review, contrast measurement, and screenshots at 390/820/1440 remain unverified owner evidence.
## P5

- The returns desk reads `RETURNING` orders, allows authorized users to receive returned deliveries, and inspect every allocation with a damaged quantity.
- Backend BE-4 is merged in `pharmacy-backend` main (PR #34, commit `f01c75a88d0d2c4384d88af059c70f3bf1989750`): COMPANY_OWNER can receive and inspect returns across branches without a UserBranch assignment; all other roles retain active on-duty assignment checks.
- Production deployment and live production return processing have not been verified. Do not claim the workflow is live until the backend deployment is confirmed.
