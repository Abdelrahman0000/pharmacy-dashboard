# Pharmora Admin Dashboard

Independent Arabic-first RTL operations dashboard for the Pharmora pharmacy management system.

## Repository boundaries

- `pharmacy-dashboard`: staff-facing operations dashboard.
- `pharmacy-backend`: API and business rules.
- `pharmacy-store`: customer storefront; this project does not modify it.

The approved `Pharmora_Dashboard_Playbook.pdf` is the execution authority. P0 is bootstrap only; later phases require explicit approval after the preceding phase is reviewed and merged.

## Stack

React 19, Vite 7, TypeScript 5.9 strict, React Router 7, TanStack Query 5, TanStack Table 8, Axios, React Hook Form, Zod 4, Radix UI Primitives, CSS Modules, ESLint 9, and Playwright for the later browser-verification phase.

Automated test cases and a test runner are intentionally omitted per owner direction. See [Decisions](docs/DECISIONS.md) and [Gaps](docs/GAPS.md).

No Tailwind, component library, charting library, or unapproved dependency additions.

## Local development

See [Local Setup](docs/LOCAL-SETUP.md).

- `npm run dev`: Vite development server.
- `npm run mock-api`: fictional development-only API on port 4000.
- `npm run check-tokens`: enforce token and logical-property rules.
- `npm run typecheck`, `npm run lint`, `npm run build`: quality checks.

## Project structure

- `src/`: application entry and future feature code.
- `mock-api/`: development-only fictional API; never included in production build.
- `scripts/`: repository quality checks.
- `docs/`: local setup, API contracts, decisions, gaps, and ideas.
- `.github/workflows/ci.yml`: required quality pipeline.

## Safety and scope

- No real user data or secrets in source, mock responses, screenshots, or pull requests.
- Development and CI must never send write requests to the production backend.
- Production smoke checks are public GET requests only.
- Backend changes are limited to separately approved BE-1, BE-2, and BE-3 pull requests.
- Do not modify `pharmacy-store`, the paused chat branch, or chat PR #29.

## Execution documents

- [Local Setup](docs/LOCAL-SETUP.md)
- [API Contracts](docs/CONTRACTS.md)
- [Decisions](docs/DECISIONS.md)
- [Gaps](docs/GAPS.md)
- [Ideas](docs/IDEAS.md)

The source playbook is maintained as the project execution reference supplied by the owner; its PDF copy must be kept in `docs/Pharmora_Dashboard_Playbook.pdf` when the binary source is added to the repository.
