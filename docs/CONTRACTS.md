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
- Status-tab counts and the sidebar new-order count use `GET /orders` with `limit=1` and read `meta.total`; they refresh every 30 seconds. The visible list refreshes every 20 seconds.
- Orders are sorted by placedAt descending, then id descending.

### GET /orders/:id

- Permission: `VIEW_ORDERS`.
- Returns the order record with branch, customer, preparer, items and product snapshots, delivery/trip/driver summary, and chronological order events with actors.
- `addressSnapshot` is the persisted checkout snapshot: `{ zone: { governorate, city, name }, label, street, buildingNumber, floor, apartment, landmark, latitude, longitude }`. Optional building/floor/apartment/landmark values may be null.
- Each item allocation includes `id`, `quantity`, `status`, `damagedQuantity`, and `inventory.batch.batchNumber` plus `inventory.batch.expiryDate`; the detail page displays the batch and expiry data.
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

## Development-only mock

- The mock uses fictional accounts, tokens, customers, branches, products, and orders only. It never reads production credentials or data.
- Routes: GET /branches, POST /auth/login, GET /auth/session, GET /orders, GET /orders/:id, PATCH /orders/:id/prepare, PATCH /orders/:id/ready.
- The mock enforces the same role permissions, branch visibility, pagination, status filtering, 404 and 409 transition rules for the supported flows.
- Mock monetary values are decimal strings and list responses use the backend `{ data, meta }` shape.
- The mock is local development only and is not a production API contract.

## Delivery dispatch

### GET /delivery/drivers/eligible

- Authentication: Bearer token.
- Permission: `MANAGE_DELIVERY`.
- Query: required positive integer `branchId`.
- Branch scope: the actor must be allowed to manage the requested branch; COMPANY_OWNER may select any active branch.
- Success: array of `{ id: number, name: string, phone: string | null }`, unique by user and sorted by name.
- Eligibility: active user and role, active on-duty assignment at the branch, active `DELIVERY_AGENT` job title, and no trip in `PLANNED`, `IN_PROGRESS`, or `RETURNING`.
- Errors: 400 invalid query; 401 unauthenticated; 403 missing permission or out-of-scope branch; 404 missing/inactive branch.

### POST /delivery/trips

- Authentication: Bearer token.
- Permission: `MANAGE_DELIVERY`.
- Request: `{ branchId: number, driverId: number, orderIds: number[] }`; order IDs must be unique, non-empty, and no more than 10.
- Success: created trip with `id`, `branchId`, `driverId`, `status: PLANNED`, driver summary, and deliveries ordered by `stopOrder`.
- Orders must belong to the branch, be `READY_FOR_DELIVERY`, and have a `WAITING_DRIVER` delivery with no trip.
- A driver must satisfy the eligible-driver rule at transaction time.
- Conflicts return 409; invalid payloads return 400.
- The development mock uses fictional drivers and orders only and mirrors the eligibility and assignment state transitions.


## Delivery returns

### GET /orders?status=RETURNING

- Permission: `VIEW_ORDERS`.
- Uses the existing paginated `{ data, meta }` order-list response and branch-scope rules.
- The list item does not include delivery failure details; the dashboard loads `GET /orders/:id` for each visible return to read the delivery failure reason, notes, failed timestamp, assigned driver, and item allocations.

### GET /orders/:id — return detail fields

- The existing order detail response includes `delivery.failureReason`, `delivery.failureNotes`, `delivery.failedAt`, `delivery.trip.driver`, and item `allocations`.
- Each allocation includes its `id`, `quantity`, `status`, `damagedQuantity`, and related inventory/batch data.

### PATCH /delivery/orders/:orderId/receive-return

- Permission: `PROCESS_DELIVERY_RETURNS`.
- No request body.
- Requires a failed delivery and a returning order/trip. COMPANY_OWNER may process across branches without a UserBranch assignment; every other role requires an active on-duty assignment for the trip branch.
- The assigned driver cannot receive their own returned delivery.
- Success returns `{ message, delivery, orderId }`.

### PATCH /delivery/orders/:orderId/inspect-return

- Permission: `PROCESS_DELIVERY_RETURNS`.
- Request: `{ items: [{ allocationId: number, damagedQuantity: number, notes?: string }] }`.
- Every allocation must be included exactly once; `damagedQuantity` must be between zero and the allocation quantity; notes are limited to 500 characters.
- Success records inspection, releases allocations, removes damaged quantities from inventory, records damaged stock movements, and changes the order to `CANCELLED`.
- The backend performs the final validation and transaction; the UI must not assume success.
- COMPANY_OWNER may inspect across branches without a UserBranch assignment; every other role requires an active on-duty assignment for the trip branch.


## Delivery driver workflow

### PATCH /delivery/trips/:id/start

- Authentication: Bearer token; the actor must be the assigned active DELIVERY_AGENT and on duty at the trip branch.
- No request body.
- Only the assigned driver's PLANNED trip can start. The backend moves the trip to IN_PROGRESS, picks up its stops, and sends six-digit OTP messages.
- The response includes the updated trip and OTP email failure information. The dashboard validates the response before updating the order detail.

### PATCH /delivery/orders/:orderId/confirm

- Authentication: Bearer token; assigned active DELIVERY_AGENT only.
- Request: { "otp": string } where otp contains exactly six digits.
- Success: { invalidOtp: false, message, orderId, saleId, invoiceNumber, deliveredAt }.
- Invalid OTP returns HTTP 401 with message "Invalid OTP". This is not an expired login session and must not clear the stored token.

### PATCH /delivery/orders/:orderId/fail

- Authentication: Bearer token; assigned active DELIVERY_AGENT only.
- Request: { reason: "CUSTOMER_ABSENT" | "CUSTOMER_REFUSED" | "ADDRESS_UNREACHABLE" | "CONTACT_FAILED" | "OTHER", notes?: string }.
- Notes are limited to 500 characters. A failed delivery enters the return workflow and requires authorized branch return processing.

### PATCH /delivery/orders/:orderId/resend-otp

- Authentication: Bearer token; assigned active DELIVERY_AGENT only.
- No request body.
- A resend is limited by the backend 60-second cooldown; HTTP 429 includes the remaining wait.

### PATCH /delivery/orders/:orderId/collect-cash

- Authentication: Bearer token; assigned active DELIVERY_AGENT only.
- No request body. Only a delivered cash-on-delivery order with pending payment can be collected.
- Success: { message, amount: Decimal string, collectedAt, orderId, paymentStatus: "COLLECTED" }.

### PATCH /delivery/trips/:id/return

- Authentication: Bearer token; assigned active DELIVERY_AGENT only.
- No request body. Only an IN_PROGRESS trip whose stops have all been delivered or failed can return to the branch.
- The backend is authoritative for stop-state validation.

### PATCH /delivery/trips/:id/complete

- Authentication: Bearer token; assigned active DELIVERY_AGENT only.
- No request body. Only a RETURNING trip can be completed; delivered cash-on-delivery orders must have their payment collected, and failed deliveries must pass return inspection first.


## Stock requests (P6)

### GET /inventory/requests
- Permission: VIEW_STOCK_REQUESTS.
- Query: optional branchId, status (PENDING, APPROVED, REJECTED), type (STOCK_IN, STOCK_OUT), page (default 1), limit (default 10, maximum 100).
- Success: { data: StockRequest[], pagination: { total, page, limit, totalPages } }. Staff are restricted to assigned active branches; COMPANY_OWNER can view all branches.

### POST /inventory/stock-in
- Permission: CREATE_STOCK_IN_REQUEST.
- Request: { branchId, quantity, batchId } for an existing batch OR { branchId, quantity, productId, batchNumber, expiryDate } for a new batch. expiryDate is YYYY-MM-DD. Creates PENDING only; inventory changes on approval.

### POST /inventory/stock-out
- Permission: CREATE_STOCK_OUT_REQUEST.
- Request: { branchId, batchId, quantity }. Creates PENDING only; inventory changes on approval.

### POST /inventory/requests/:id/approve
- Permission: APPROVE_STOCK_REQUESTS. No body. Only PENDING requests can be approved; approval posts the movement and updates stock.

### POST /inventory/requests/:id/reject
- Permission: REJECT_STOCK_REQUESTS. Request: { reason: string }; non-whitespace reason required. Only PENDING requests can be rejected.

- Product options use GET /products/all (VIEW_ALL_PRODUCTS); batch options use GET /batches (VIEW_BATCHES). Product search is client-side. The current API has no stock-balance read endpoint, so the dashboard must not display an available-quantity figure.
