# API Contracts

No production API endpoint is consumed by the application in P0.

## Development-only mock

- Method: `GET`
- Path through Vite: `/api/branches`
- Mock server path: `/branches`
- Environment: local development only, port 4000 by default
- Response: `{ "data": [{ "id": number, "name": string }] }`
- Data: fictional identifiers and branch labels generated solely for local bootstrap verification
- Production contract: not established; inspect the backend controller, DTO, service, and tests before any feature uses this endpoint.
