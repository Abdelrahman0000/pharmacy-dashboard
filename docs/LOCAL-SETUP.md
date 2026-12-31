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

The mock server listens on `127.0.0.1:4000` and prints `DEV-ONLY FICTIONAL DATA`. It serves only `GET /branches`.

Open a second terminal:

```bash
npm run dev
```

Vite serves the app at `http://localhost:5173` and proxies `/api/*` to the mock server by default. Open `http://localhost:5173/__kit` to inspect the development-only component kit.

## Quality checks

```bash
npm run check-tokens
npm run typecheck
npm run lint
npm run build
```

To use a local backend instead of the mock, set `VITE_DEV_API_TARGET` in `.env` to its local origin. Never point development or CI at the production backend for write operations.

## Playbook

Follow the approved Pharmora Dashboard Execution Playbook. P1 adds the reusable design system only; no business screens or feature routes belong in this phase.

P4 delivery mock accounts: `manager@pharmora.local` for dispatch and trip assignment; `driver@pharmora.local` for assigned-driver actions. The mock OTP is `123456`. These accounts and records are fictional and local only.
