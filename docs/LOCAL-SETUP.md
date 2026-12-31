# Local Setup

## Requirements

- Node.js 22 or newer
- npm

## Install

```bash
npm install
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

Vite serves the app at `http://localhost:5173` and proxies `/api/*` to the mock server by default.

Verify the mock directly:

```bash
curl http://127.0.0.1:4000/branches
```

Verify the Vite proxy while the development server is running:

```bash
curl http://localhost:5173/api/branches
```

## Quality checks

```bash
npm run check-tokens
npm run typecheck
npm run lint
npm test
npm run build
```

To use a local backend instead of the mock, set `VITE_DEV_API_TARGET` in `.env` to its local origin. Never point development, tests, or CI at the production backend for write operations.

## Playbook

Follow the approved Pharmora Dashboard Execution Playbook. P0 is bootstrap only; do not add business screens or begin P1 in this phase.
