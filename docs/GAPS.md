# Gaps and Constraints

## P0

- No production API contract is consumed yet.
- The mock `GET /branches` response is deliberately fictional and must not be treated as a backend contract.
- The owner has permanently decided that this repository has no automated tests or test runner. This is a decision, not a gap; compensating verification controls are recorded in `DECISIONS.md`.
- The supplied playbook PDF is included in `docs/Pharmora_Dashboard_Playbook.pdf`.
- Runtime checks, mock API checks, typecheck, lint, and production build must be executed and their actual results recorded before this phase can be called verified.
- Vercel Preview deployment and browser-level verification require the repository's connected Vercel project and a running preview environment; neither is claimed as verified here.
