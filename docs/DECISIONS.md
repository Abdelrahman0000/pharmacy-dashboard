# Decisions

## P0 bootstrap

| Decision | Alternatives | Reason | Date |
| --- | --- | --- | --- |
| Initialize the empty repository with one README-only commit on `main`, then develop on `chore/bootstrap`. | Create the first full implementation commit on `main`; use an unrelated orphan branch. | Keeps `main` limited to repository initialization and makes the P0 work reviewable as a pull request. | 2026-12-31 |
| Use `npm install` in CI until a generated lockfile is committed. | Use `npm ci` without a lockfile. | `npm ci` requires a lockfile; P0 must remain installable before a verified lockfile is available. | 2026-12-31 |
| Mock `GET /branches` returns a small fictional `data` array. | Copy a production response. | P0 requires a development-only endpoint and forbids real user or production data. This mock response is not a production API contract. | 2026-12-31 |
