# Gaps and Constraints

## P1

- Browser verification and screenshots at 390/820/1440 have not yet been captured; manual owner review remains required.
- Contrast ratios have not yet been measured with an external accessibility tool; do not mark the contrast acceptance item verified until measured.
- Automated accessibility suites are intentionally not present by owner decision. Keyboard and screen-reader behavior require manual owner review.

## P0

- No production API contract is consumed yet.
- The mock `GET /branches` response is deliberately fictional and must not be treated as a backend contract.
- The owner has permanently decided that this repository has no automated tests or test runner. This is a decision, not a gap; compensating verification controls are recorded in `DECISIONS.md`.
- The supplied playbook PDF binary is available in the source conversation but could not be committed through the available GitHub file-writing interface.
- Runtime checks, mock API checks, typecheck, lint, and production build must be executed and their actual results recorded before this phase can be called verified.
- Vercel Preview deployment and browser-level verification require the repository's connected Vercel project and a running preview environment; neither is claimed as verified here.
