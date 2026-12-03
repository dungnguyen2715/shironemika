# Frontend ↔ backend mapping

This maps actual React routes/actions to an integration contract. Calls shown below are proposed production APIs; none currently exist. Theme/language and cart remain local. Response DTOs expose `id` strings and localized content, not `_id`, `__v`, hashes or internal fields.

## Page/action mapping

| Page/component | Action / current state | API and method | Auth / data / server rules |
|---|---|---|---|
| `/` LandingPage | Load `siteContent`, products and two featured videos from fixtures/context | `GET /content/site`, `GET /products?limit=...`, `GET /stream?tab=home` | Public; featured order should be explicit/configurable only if requested. Static canvas/assets stay local. |
| `/about` AboutEditorialChronicle | Profile, achievements, latest events, news, contact/socials | `GET /content/site`, `/content/achievements`, `/content/events`, `/content/news` | Public published records; preserve current localized field names. |
| `/events` | Tabs all/events/news and newest-first | `GET /content/events`, `GET /content/news` | Public; date sort; current list is small. |
| `/events/:eventId`, `/events/news/:newsId` | Detail and related items | matching public `GET` plus lists if related links needed | 404 when missing/archived. |
| `/stream` StreamPage | Channel header, tabs, title search, category chips, outbound link | `GET /stream?tab=&q=&category=&pageToken=` | Public and read-only. UI must add loading/error/stale states; no upload/edit actions. |
| `/shop` ShopPage | Category chips/list | `GET /products?category=&page=&limit=` | Public; current category enum; server returns `price`, `discountPrice`, calculated `effectivePrice`, `stock`, `images`. |
| `/shop/:productId` | Detail/image gallery, quantity, add/buy now | `GET /products/:id`; cart remains local | Add uses current stock only as a display hint. |
| CartDrawer | Update/remove/subtotal | No API | Local state; subtotal is provisional. Checkout is authoritative. |
| `/checkout` form submit | Name, phone, email, province, ward, street | `POST /orders/checkout` (on continue to QR) | Guest/customer; server validates all input, reads product IDs/quantities, computes VND subtotal, reserves inventory, returns order and payment instructions. UI must keep returned order ID/reference; no client total. |
| Checkout QR step CTA | “I completed transfer” | `POST /orders/:id/payment-submissions` | Guest scoped cookie or member owner. Records report only, status remains `pending_verification`; never trusts caller amount. |
| Checkout confirmation | Display order ID, payment state, delivery note | response from checkout/submit, optionally `GET /orders/:id` | Guest access cookie or member. Avoid exposing full address on success screen. |
| `/account` Google button | Current fixed demo sign-in | Navigate to `GET /auth/google`, callback redirect | Google OIDC; success sets secure cookies. UI then fetches `/auth/me`. Add error-return route. |
| `/account` email form | Current login/register mocks | `POST /auth/login`, `POST /auth/register` | Optional real email/password. Password validation, generic errors, no credentials in localStorage. |
| `/account` profile/order list/detail | Current local matching by ID/email | `GET /auth/me`, `GET /me/orders`, `GET /orders/:id` | Customer receives only own orders. Guest order association by email alone is removed. |
| `/mika-studio-admin` overview | Current counts/recent orders/stock | `GET /admin/overview` | Admin-only. Clarify “revenue” as paid merchandise subtotal; current UI includes all non-cancelled orders and must be corrected/labeled. |
| Admin > Content | Save site/About; news/achievement/event CRUD | `GET/PUT /admin/content/site`; collection CRUD paths in API design | Admin only; validate both locales, date/status, URLs. Archive instead of hard delete for public records. |
| Admin > Products | Create/edit/delete, stock +/- | Admin product endpoints and `POST .../inventory-adjustments` | Admin only; stock mutation requires reason and audit. Product archive preserves snapshots. |
| Admin > Orders | List/detail/status/payment update | `GET /admin/orders`; `PATCH /admin/orders/:id/status`; `POST /admin/orders/:id/payment-verification` | Admin only; separate commands, state transitions and audit reason. UI should not expose “paid” as an unrestricted select option. |
| Admin > Customers | List/detail purchase history | `GET /admin/customers`, `GET /admin/customers/:id` | Admin only; minimize PII in list; no guest-access grant via email match. |
| Admin reset demo | Reset localStorage mock state | No production endpoint | Development-only fixture reset; must not become an exposed data-wipe endpoint. |

## Critical contracts

### 1. Google login

Begin by navigating the browser to `GET /api/v1/auth/google`. The backend creates state/nonce, redirects to Google and validates the callback. It sets HttpOnly cookies and redirects to the configured React account route. The frontend then calls `GET /api/v1/auth/me` with credentials. Failure returns to a configured error route with a non-sensitive code. Never send Google access token or role from React.

### 2. Product listing

Request: `GET /api/v1/products?category=prints&page=1&limit=20&sort=createdAt&order=desc`.

Response:

    {
      "data": [{
        "id": "...", "category": "prints",
        "name": {"vi": "...", "en": "..."},
        "description": {"vi": "...", "en": "..."},
        "price": 150000, "discountPrice": null, "effectivePrice": 150000,
        "stock": 30, "images": ["/mock/merch-print.jpg"], "dimensions": "..."
      }],
      "meta": {"page": 1, "limit": 20, "total": 1, "pages": 1}
    }

### 3. Product detail

Request: `GET /api/v1/products/:id`. Response is one Product DTO with the same fields and no audit actor, `__v`, or database metadata. Archived/unknown products return `404`.

### 4. Cart operations

No cart endpoint. Browser stores `[{ productId, quantity }]`. Checkout sends only those values. This preserves the current guest cart without inventing cross-device persistence.

### 5. Checkout/create order

Request headers: `Idempotency-Key: <random UUID generated once per submission>`, credentials when a customer is signed in, and `X-Guest-Order-Key: <high-entropy random value>` for a guest. Reuse both keys when retrying the same submission after a network timeout; keep the guest key in transient client state until checkout completes, not in persistent local storage. The API grants future guest access with an order-scoped HttpOnly cookie.

    {
      "items": [{"productId": "...", "quantity": 2}],
      "customer": {"name": "Minh Anh Nguyen", "phone": "0912345678", "email": "you@example.com"},
      "shippingAddress": {
        "province": "TP. Hồ Chí Minh", "ward": "Phường Bến Nghé",
        "addressDetail": "42 Lê Lợi", "deliveryMethod": "standard"
      }
    }

Server ignores unknown totals/prices (strict DTO rejects them), calculates each effective unit price, discount and subtotal, creates immutable snapshots and decrements stock atomically. Response includes `{ data: { id, orderNumber, fulfillmentStatus: "pending", payment: { status: "unpaid", expectedAmount, transferMemo, bank: { bankName, bankBin, accountNumber, accountName, qrUrl } }, items, subtotal, currency } }`. Guest access is granted in a scoped HttpOnly cookie; member ownership comes from the session. Do not show payment instructions unless real bank configuration exists.

The prototype currently shows a QR step before order creation; integration moves server order creation to the existing “Continue to QR” form action so a real unique reference/amount can be produced. The final “I completed transfer” action becomes the payment-submission endpoint.

### 6. Payment status / self-report

Request: `POST /api/v1/orders/:id/payment-submissions` with an empty body and scoped ownership. Response includes `payment.status = pending_verification`, `buyerReportedAt` and `expectedAmount`. It does not accept amount, transaction reference or `paid` from the browser. Repeating the command returns the existing state.

Admin verification: `POST /api/v1/admin/orders/:id/payment-verification` body `{ "amountPaid": 550000, "transactionReference": "bank-reference", "note": "Matched statement entry" }`. If amount does not match, return `409 PAYMENT_AMOUNT_MISMATCH` and leave status pending. Successful command adds verifier, timestamp and audit entry.

### 7. Customer order history

Request: `GET /api/v1/me/orders?page=1&limit=20`, session required. Response contains only orders whose `userId` equals the session user ID. Do not filter on request-provided email. Guest access uses the order-specific cookie set at checkout; it can view only the matching order and cannot verify payment.

### 8. Admin product management

Create request example: `POST /api/v1/admin/products` body `{ "category":"standee", "name":{"vi":"...","en":"..."}, "description":{"vi":"...","en":"..."}, "price":260000, "stock":24, "images":["/mock/merch-standee.jpg"] }`. Discount, dimensions and accent tag are optional. Backend rejects negative/fractional price/stock and discount >= base. Update is `PATCH /admin/products/:id`; delete button maps to archive (`DELETE` returns a JSON status response), not destructive removal.

### 9. Admin order management

`GET /admin/orders?fulfillmentStatus=pending&paymentStatus=pending_verification&page=1&limit=20` returns operational list DTOs. `PATCH /admin/orders/:id/status` body `{ "status":"packing", "reason":"Packed for shipment" }`. Invalid jumps return 409. Payment is a separate verification command; never patch payment status generically.

### 10. Admin customer management

`GET /admin/customers?page=1&limit=20` returns safe fields `{ id, name, email, phone, role, createdAt, orderCount, paidSubtotal }`. Detail endpoint may return paginated order summaries. Protect both with admin guard; never expose password hash, refresh hash or guest token.

## Frontend changes required for integration

1. Replace context mutation methods for business data with API calls; keep theme/language/local cart local.
2. Add API loading/error/stale states, including YouTube and public content outage behavior.
3. Create order when moving to QR; use returned QR/reference rather than local generated values; record buyer report on final CTA.
4. Add CSRF/credentials support and remove mock login/demo prefills.
5. Add server pagination where data is unbounded and update status controls to explicit actions.
6. Correct overview revenue metric to paid merchandise subtotal; order subtotal excludes shipping.
