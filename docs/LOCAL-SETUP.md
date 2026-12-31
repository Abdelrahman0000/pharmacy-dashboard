# Local Setup

## Requirements

- Node.js 22 or newer
- npm

## Install

```bash
npm ci
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

## Run the development mock

Open a terminal:

```bash
npm run mock-api
```

The mock server listens on `127.0.0.1:4000` and prints `DEV-ONLY FICTIONAL DATA`. It serves fictional authentication, branch, order, dispatch and delivery workflows only; it never calls the production API.

Open a second terminal:

```bash
npm run dev
```

Vite serves the app at `http://localhost:5173` and proxies `/api/*` to the mock server by default. Open `http://localhost:5173/__kit` to inspect the development-only component kit. Sign in with one of these mock accounts (password for all: `Pharmora123`): `manager@pharmora.local` for dispatch, `driver@pharmora.local` for assigned-driver actions, `employee@pharmora.local` for read-only orders, `multi@pharmora.local`, or `owner@pharmora.local`.

## Quality checks

```bash
npm run check-tokens
npm run typecheck
npm run lint
npm run build
```

To use a local backend instead of the mock, set `VITE_DEV_API_TARGET` in `.env` to its local origin. Never point development or CI at the production backend for write operations.

## Playbook

Follow the approved Pharmora Dashboard Execution Playbook and the owner amendment that the dashboard has no automated tests or test runner. P4 is blocked from production merge until backend PRs #31 and #32 are merged, deployed, and the core job-title seed has been run.