# Gaps and Constraints

## P0

- No production API contract is consumed yet.
- The mock `GET /branches` response is deliberately fictional and must not be treated as a backend contract.
- A dependency lockfile has not been generated or verified in this bootstrap commit.
- Automated test cases and a test runner were intentionally omitted at the owner's direction. P0 therefore does not meet the playbook's automated-test acceptance item.
- Runtime checks, mock API checks, typecheck, lint, and production build must be executed and their actual results recorded before this phase can be called verified.
- Vercel Preview deployment and browser-level verification require the repository's connected Vercel project and a running preview environment; neither is claimed as verified here.
