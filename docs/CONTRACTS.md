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

## Orders

### GET /orders

- Permission: `VIEW_ORDERS`.
- Query: optional `status` (OrderStatus), `branchId` (positive integer), `page` (default 1), `limit` (default 20, maximum 100).
- Staff are restricted to active assigned branches by the backend. COMPANY_OWNER can access all branches. An out-of-scope branch filter returns HTTP 403.
- Success: `{ "data": OrderListItem[], "meta": { "total": number, "page": number, "limit": number, "totalPages": number } }`.
- Each list item contains id, orderNumber, status, service, paymentStatus, subtotal, deliveryFee, totalAmount, recipientName, recipientPhone, placedAt, prepareByAt, branch { id, name }, user { id, name, phone }, and _count { items }.
- Decimal monetary values are serialized as decimal strings; dates are ISO timestamps.
- Orders are sorted by placedAt descending, then id descending.

### GET /orders/:id

- Permission: `VIEW_ORDERS`.
- Returns the order record with branch, customer, preparer, items and product snapshots, delivery/trip/driver summary, and chronological order events with actors.
- A missing order or an order outside the user's branch scope returns HTTP 404 with a Nest-style message body.

### PATCH /orders/:id/prepare

- Permission: `MANAGE_ORDERS`.
- No request body.
- Only `PENDING` orders can transition to `PREPARING`; otherwise HTTP 409 with `Only PENDING orders can start preparation`.
- Records the preparing employee and an order event.

### PATCH /orders/:id/ready

- Permission: `MANAGE_ORDERS`.
- No request body.
- Only `PREPARING` orders can transition to `READY_FOR_DELIVERY`; otherwise HTTP 409 with `Only PREPARING orders can be marked as ready`.
- Creates the delivery record and an order event.

## Delivery dispatch

### GET /delivery/drivers/eligible

- Permission: `MANAGE_DELIVERY`.
- Query: required positive integer `branchId`.
- Success: an array of `{ id, name, phone }` records, sorted by driver name.
- Eligibility is evaluated by the backend: active user and role, active on-duty assignment to the requested branch, active `DELIVERY_AGENT` job title, and no `PLANNED`, `IN_PROGRESS`, or `RETURNING` trip.
- An out-of-scope branch returns HTTP 403; an inactive or missing branch returns HTTP 404.
- **Deployment dependency:** BE-2 is merged into backend `main` (merge commit `0d3aad63949643f8c960b56393ea60a3099cb5cf`), but its production deployment has not been verified. The dashboard must not be merged to production until this route is confirmed live.

### POST /delivery/trips

- Permission: `MANAGE_DELIVERY`.
- Request: `{ branchId: number, driverId: number, orderIds: number[] }`; between 1 and 10 distinct order IDs, all in the selected branch and in `READY_FOR_DELIVERY` with `WAITING_DRIVER` delivery state.
- Success: created trip with `id`, `branchId`, `driverId`, `status: "PLANNED"`, driver summary, and ordered delivery stops.
- Ineligible driver or invalid assignment returns HTTP 400. Unavailable, unready, or already assigned orders return HTTP 409.

### Driver actions

- Driver identity is not a role. The signed-in staff member must have active `DELIVERY_AGENT` job title, an active on-duty assignment for the trip branch, and own the trip.
- `PATCH /delivery/trips/:id/start`: no body; `PLANNED → IN_PROGRESS`; starts all assigned stops and sends OTP emails. The response is the trip with `otpEmailFailures`.
- `PATCH /delivery/trips/:id/return`: no body; `IN_PROGRESS → RETURNING`; all stops must be delivered or failed.
- `PATCH /delivery/trips/:id/complete`: no body; `RETURNING → COMPLETED`; every delivered stop must have its payment collected, and failed deliveries must first pass return inspection.
- `PATCH /delivery/orders/:orderId/confirm`: body `{ otp: string }`; six-digit OTP; success includes `orderId`, `saleId`, `invoiceNumber`, and `deliveredAt`. Invalid OTP returns HTTP 401 with `Invalid OTP` and does not mean the login session expired.
- `PATCH /delivery/orders/:orderId/fail`: body `{ reason: "CUSTOMER_ABSENT" | "CUSTOMER_REFUSED" | "ADDRESS_UNREACHABLE" | "CONTACT_FAILED" | "OTHER", notes?: string }`; notes are limited to 500 characters.
- `PATCH /delivery/orders/:orderId/resend-otp`: no body; resend cooldown is 60 seconds and HTTP 429 includes the remaining wait.
- `PATCH /delivery/orders/:orderId/collect-cash`: no body; only a delivered order with pending cash-on-delivery payment can be collected.

## Development-only mock

- The mock uses fictional accounts, tokens, customers, branches, products, and orders only. It never reads production credentials or data.
- Routes: GET /branches, POST /auth/login, GET /auth/session, GET /orders, GET /orders/:id, PATCH /orders/:id/prepare, PATCH /orders/:id/ready, GET /delivery/drivers/eligible, POST /delivery/trips, PATCH /delivery/trips/:id/{start,return,complete}, and PATCH /delivery/orders/:orderId/{confirm,fail,resend-otp,collect-cash}.
- The mock enforces the same role permissions, branch visibility, pagination, status filtering, trip ownership, delivery job-title checks, 400/401/403/404/409/429 responses, and dispatch/delivery state transitions for the supported flows.
- Mock monetary values are decimal strings and list responses use the backend `{ data, meta }` shape. The mock-only driver account uses `driver@pharmora.local` / `Pharmora123`; the mock OTP is `123456`.
- The mock is local development only and is not a production API contract.
