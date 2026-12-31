# Gaps and Constraints

## P1

- Browser verification and screenshots at 390/820/1440 have not yet been captured; manual owner review remains required.
- Contrast ratios have not yet been measured with an external accessibility tool; do not mark the contrast acceptance item verified until measured.
- Keyboard and screen-reader behavior require manual owner review.

## P2

- The branch switcher displays the first assigned branch and exposes the available branch list; persisted branch selection and branch-scoped query keys are deferred until a feature consumes branch context.
- Production authentication was not exercised with real credentials. Only the unauthenticated session endpoint response was observed; owner approval is required before any production login.

## P0

- The supplied playbook PDF binary could not be committed through the available GitHub file-writing interface.
- The owner has permanently decided that this repository has no automated tests or test runner. This is a decision, not a gap; compensating verification controls are recorded in DECISIONS.md.
