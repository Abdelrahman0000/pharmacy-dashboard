# Pharmora Admin Dashboard

Independent Arabic-first RTL operations dashboard for the Pharmora pharmacy management system.

## Release

Current application version: `0.1.0` (MVP implementation).

The implementation phases P0–P8 are merged into `main`. Final readiness evidence and outstanding verification are tracked in [Gaps](docs/GAPS.md). Do not treat the application as production-verified until the P9 production URL and browser checks are confirmed.

## Repository boundaries

- `pharmacy-dashboard`: staff-facing operations dashboard.
- `pharmacy-backend`: API and business rules.
- `pharmacy-store`: customer storefront; this project does not modify it.

The approved `Pharmora_Dashboard_Playbook.pdf` is the execution authority. P0 is bootstrap only; later phases require explicit approval after the preceding phase is reviewed and merged.

## Stack

React 19, Vite 7, TypeScript 5.9 strict, React Router 7, TanStack Query 5, TanStack Table 8, Axios, React Hook Form, Zod 4, Radix UI Primitives, CSS Modules, and ESLint 9.

Automated test cases and a test runner are intentionally omitted by final owner decision. This is an explicit amendment to the playbook's E2E-report checklist; see [Decisions](docs/DECISIONS.md) and [Gaps](docs/GAPS.md). The required CI quality pipeline remains `npm ci`, `npm run check-tokens`, `npm run typecheck`, `npm run lint`, and `npm run build`.

No Tailwind, component library, charting library, or unapproved dependency additions.

## Local development

See [Local Setup](docs/LOCAL-SETUP.md).

- `npm run dev`: Vite development server.
- `npm run mock-api`: fictional development-only API on port 4000.
- `npm run check-tokens`: enforce token and logical-property rules.
- `npm run typecheck`, `npm run lint`, `npm run build`: quality checks.

## Project structure

- `src/`: application entry, design tokens, reusable UI primitives, and the development-only `/__kit` component showcase.
- `mock-api/`: development-only fictional API; never included in production build.
- `scripts/`: repository quality checks.
- `docs/`: local setup, API contracts, decisions, gaps, and ideas.
- `.github/workflows/ci.yml`: required quality pipeline.

## Safety and scope

- No real user data or secrets belong in source, mock responses, screenshots, or pull requests.
- Development and CI must never send write requests to the production backend.
- Production smoke checks are public GET requests only.
- Backend changes require explicit owner approval and are delivered through separate reviewable pull requests.
- Do not modify `pharmacy-store`, the paused chat branch, or chat PR #29.

## Execution documents

- [Local Setup](docs/LOCAL-SETUP.md)
- [API Contracts](docs/CONTRACTS.md)
- [Decisions](docs/DECISIONS.md)
- [Gaps](docs/GAPS.md)
- [Ideas](docs/IDEAS.md)

The supplied execution playbook remains the project authority. Its PDF binary is available in the owner's Library but is not committed to this repository. Where a later owner decision explicitly amends the playbook workflow, that decision is recorded in `docs/DECISIONS.md`.


## Operational workspaces

The dashboard exposes permission-gated workspaces for procurement, sales and returns, branch inventory balances, stock transfers, batch maintenance, global catalog and branch administration, delivery zones and branch delivery rates, branch opening hours, delivery trip history, owner access-control management, operational reports, and staff customer chat. Customer chat is text-only and uses the authenticated REST API for message history and catch-up. File attachments are not part of the current product scope. Dashboard quality CI is limited to dependency installation, token checks, TypeScript typecheck, lint, and production build.
