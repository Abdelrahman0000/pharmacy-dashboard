# API Contracts

## Authentication

### POST /auth/login

- Request: `{ "email": string, "password": string }`
- Email is normalized by the backend; password minimum length is 8.
- Success: `{ "user": object, "accessToken": string }`
- Invalid credentials: HTTP 400, `{ "statusCode": 400, "message": "Invalid email or password" }`
- Rate limiting is enforced by the backend. The client displays the server message.

### GET /auth/session

- Authentication: `Authorization: Bearer <accessToken>`
- Success: `{ "user": { "id": number, "name": string, "email": string, "phone": string | null }, "role": { "name": string }, "permissions": string[], "branchScope": "ALL" | "ASSIGNED", "branches": { "id": number, "name": string, "isOnDuty": boolean }[], "jobTitle": { "id": number, "name": string } | null }`
- Missing, invalid, expired, or inactive account token: HTTP 401.
- Supported dashboard roles: EMPLOYEE, BRANCH_MANAGER, MULTI_BRANCH_MANAGER, COMPANY_OWNER. CUSTOMER is rejected by the dashboard schema.
- COMPANY_OWNER receives branchScope ALL and an empty branches array.

## Branches

### GET /branches

- Public GET endpoint returning an array of active branch records.
- Dashboard validates each item with Zod and consumes only id and name.
- The response is used to populate the branch selector for COMPANY_OWNER. Assigned staff use branches returned by GET /auth/session.

## Development-only mock

- Mock routes: GET /branches, POST /auth/login, GET /auth/session.
- The mock uses fictional staff accounts and tokens only. It never reads production credentials or data.
- GET /branches returns an array of fictional branch records.
- Invalid mock login: HTTP 400 with a Nest-style message body. Missing mock session token: HTTP 401.
- The mock is local development only and is not a production API contract.
