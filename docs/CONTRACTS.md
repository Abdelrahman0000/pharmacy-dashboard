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
\n
## Stock requests

Contract source: `pharmacy-backend` main, commit `2589699f2317fed7a3eeba9f13a447d39643cd66`.

### GET /inventory/requests

- Authentication: Bearer token; permission: `VIEW_STOCK_REQUESTS`.
- Query: optional `branchId` (positive integer), `status` (`PENDING | APPROVED | REJECTED`), `type` (`STOCK_IN | STOCK_OUT`), `page` (default 1), `limit` (default 10, maximum 100).
- Staff are scoped to their active assigned branches. COMPANY_OWNER may view all branches. An out-of-scope branch filter returns HTTP 403.
- Success: `{ data: StockRequest[], pagination: { total, page, limit, totalPages } }`. The actual field is `pagination`, not `meta`.
- Each request includes branch, batch with product, product, requester, and nullable processor summaries.

### POST /inventory/stock-in

- Permission: `CREATE_STOCK_IN_REQUEST`.
- Request: `{ branchId: number, quantity: number, batchId?: number }` OR `{ branchId: number, quantity: number, productId: number, batchNumber: string, expiryDate: "YYYY-MM-DD" }`.
- Exactly one batch form must be provided. New-batch details must be complete; expiry date must be in the future and the product must be active and available in the branch.
- Creates a `PENDING` request. Inventory is changed only after approval.

### POST /inventory/stock-out

- Permission: `CREATE_STOCK_OUT_REQUEST`.
- Request: `{ branchId: number, batchId: number, quantity: number }`.
- Creates a `PENDING` request. Approval performs the stock deduction; insufficient unreserved stock is rejected by the backend.

### POST /inventory/requests/:id/approve

- Permission: `APPROVE_STOCK_REQUESTS`.
- No request body. Only a pending request can be approved; repeated or stale approval returns HTTP 409.
- Approval performs the corresponding stock-in or stock-out transaction and creates the inventory movement. The UI must refresh the request list after success.

### POST /inventory/requests/:id/reject

- Permission: `REJECT_STOCK_REQUESTS`.
- Request: `{ reason: string }`, required non-empty text.
- Only a pending request can be rejected; repeated or stale rejection returns HTTP 409.

### GET /products/all

- Permission: `VIEW_ALL_PRODUCTS`.
- Returns an array of staff product records including `id`, `name`, `isActive`, and product attributes. The endpoint has no search query; the dashboard filters the returned list locally.

### GET /batches

- Permission: `VIEW_BATCHES`.
- Returns visible batch records with `id`, `productId`, `batchNumber`, `expiryDate`, and product details.
- The response does not include branch inventory quantity or unreserved quantity. For stock-out and transfer selection, the dashboard uses `GET /inventory/stock-levels?branchId={id}&page={n}&limit=100` instead; it filters to positive `availableQuantity` (`quantity - reservedQuantity`) and prevents submitting a quantity above the currently reported amount. The backend remains authoritative and revalidates stock during processing.


## Inventory movements

Contract source: `pharmacy-backend` main, commit `a7381fa95e42c9854716f1c996d171ca4ad9d81f`.

### GET /inventory/movements

- Authentication: Bearer token; permission: `VIEW_INVENTORY_MOVEMENTS`.
- Query: optional `branchId`, `batchId`, `type` (`STOCK_IN | STOCK_OUT | STOCK_RETURN | SALE | DAMAGED | SALE_CANCEL | TRANSFER_IN | TRANSFER_OUT`), `startDate`, `endDate` (calendar dates in `YYYY-MM-DD`), `page` (default 1), `limit` (default 10, maximum 100).
- Date boundaries are interpreted in `Africa/Cairo`; start date is inclusive and end date includes the whole calendar day.
- Non-owner users are restricted to their active assigned branches. COMPANY_OWNER can view all branches. An out-of-scope branch filter returns HTTP 403.
- Success: `{ data: StockMovement[], pagination: { total, page, limit, totalPages } }`.
- Each row includes movement id, inventoryId, saleId, createdById, type, quantity, quantityBefore, quantityAfter, createdAt, `createdBy` (`id`, `name`, nullable for historical or unattributed movements), and inventory.branch + inventory.batch + inventory.batch.product.

## Pending backend contracts for dashboard gaps

The following contracts are implemented on open backend pull requests and must not be treated as available on production until merged and deployed.

### Delivery trip history — backend PR #38

- `GET /delivery/trips?branchId={id}`: authenticated delivery manager; returns scoped trips with branch, driver, ordered deliveries, and safe order summaries. OTP hashes are omitted.

### Branch schedules — backend PR #39

- `GET /branches/:id/schedule`: read the selected branch's weekly and date-specific schedule.
- `PUT /branches/:id/schedule`: atomically replace the schedule with entries containing exactly one of `dayOfWeek` (0–6) or `date` (`YYYY-MM-DD`), `isClosed`, optional opening/closing minute values, and optional note. Access is limited to the company owner or a user assigned to the branch with `MANAGE_BRANCHES`.

### Owner access control — backend PR #43

- `GET /access-control/roles` and `GET /access-control/permissions`: list roles and permissions for the company owner.
- `PUT /access-control/roles/:id/permissions`: replace a role's permission IDs atomically; the company-owner role is protected.
- `GET /access-control/job-titles`, `POST /access-control/job-titles`, `PATCH /access-control/job-titles/:id`, and `DELETE /access-control/job-titles/:id`: owner-only job-title management.
- `GET /access-control/job-titles/active`: active job-title options for users with staff-management permissions; used by the employee and branch-manager create/edit forms.
- `GET /access-control/role-history?userId={id}`: latest 200 role-change records with old/new roles and actor.

### Operational reports — backend PR #43

- `GET /reports/summary?from=YYYY-MM-DD&to=YYYY-MM-DD&branchId={id}`: requires `VIEW_SALES`. Returns sales totals/count/average, returns totals/count, order counts by status, and sales totals by branch. Defaults to the latest 30 calendar days when dates are omitted.
