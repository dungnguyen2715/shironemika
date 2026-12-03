# REST API design

Base path: `/api/v1`. JSON over HTTPS. Responses use safe DTOs, never raw MongoDB documents. Business writes use documented DTOs and global validation. The browser session uses secure HttpOnly cookies; mutating browser routes require an allowed `Origin` and CSRF/origin policy from `SECURITY_DESIGN.md`.

## Endpoint inventory

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/health/live` | public | Process liveness. |
| GET | `/health/ready` | public/internal | API and MongoDB readiness. |
| GET | `/docs` | deployment-configured | Swagger/OpenAPI. Restrict or disable sensitive operational docs if desired. |
| GET | `/auth/google` | public | Begin Google Authorization Code login. |
| GET | `/auth/google/callback` | public + state validation | Exchange and validate OAuth response; set cookies and redirect. |
| POST | `/auth/register` | public, throttled | Optional email/password customer registration. |
| POST | `/auth/login` | public, throttled | Email/password login. |
| POST | `/auth/refresh` | refresh cookie | Rotate refresh token and access cookie. |
| POST | `/auth/logout` | authenticated | Revoke session and clear cookies. |
| GET | `/auth/me` | customer/admin | Safe signed-in profile. |
| GET | `/content/site` | public | Read current site content singleton. |
| GET | `/content/news` | public | Published news list. |
| GET | `/content/news/:id` | public | Published news item. |
| GET | `/content/achievements` | public | Published achievement list. |
| GET | `/content/events` | public | Published event list. |
| GET | `/content/events/:id` | public | Published event detail. |
| GET | `/stream` | public | Read-only YouTube channel/content cache; type/category/title filters. |
| GET | `/products` | public | Active catalog with category/search/sort/pagination. |
| GET | `/products/:id` | public | Active product detail. |
| POST | `/orders/checkout` | guest/customer | Recompute prices, reserve stock, create order/payment instructions idempotently. |
| GET | `/orders/:id` | member owner/admin or scoped guest cookie | Read safe order/payment summary. |
| POST | `/orders/:id/payment-submissions` | member owner or scoped guest cookie | Record buyer says transfer was submitted; never mark paid. |
| GET | `/me/orders` | customer | Paginated own order history. |
| GET | `/admin/overview` | admin | Dashboard counts, paid merchandise subtotal and low stock. |
| GET/POST | `/admin/products` | admin | List/create products. |
| PATCH/DELETE | `/admin/products/:id` | admin | Update/archive product. |
| POST | `/admin/products/:id/inventory-adjustments` | admin | Atomic stock adjustment with reason and audit record. |
| GET/PUT | `/admin/content/site` | admin | Read/update singleton profile content. |
| POST/PATCH/DELETE | `/admin/content/news[/:id]` | admin | Create/update/archive news. |
| POST/PATCH/DELETE | `/admin/content/achievements[/:id]` | admin | Create/update/archive milestone. |
| POST/PATCH/DELETE | `/admin/content/events[/:id]` | admin | Create/update/archive event. |
| GET | `/admin/orders` | admin | Filtered/paginated orders and payment status. |
| GET | `/admin/orders/:id` | admin | Full operational order/payment detail. |
| PATCH | `/admin/orders/:id/status` | admin | Validated fulfillment transition with reason. |
| POST | `/admin/orders/:id/payment-verification` | admin | Manual verification command; amount/reference required. |
| GET | `/admin/customers` | admin | Paginated customer/member list and summary. |
| GET | `/admin/customers/:id` | admin | Customer and purchase summary. |
| GET | `/admin/notifications` | admin | Failed/pending notification operations. |
| POST | `/admin/notifications/:id/retry` | admin | Retry one failed notification. |

Square-bracket paths indicate optional route parameter segments in the inventory, not literal brackets. There is no `/cart`, `/discounts`, `/categories`, `/uploads`, `/videos/admin` or `/payments/gateway` endpoint because those features are absent from or excluded by the prototype.

## Query conventions

- Lists: `page=1`, `limit=20` (maximum 100), `order=asc|desc`; products accept `sort=createdAt|price|name.vi|name.en`, and unknown sort fields are rejected.
- Product: `category=albums|standee|prints|keychains`, `q=<bounded text>`, `inStock=true|false`.
- Stream: `tab=home|videos|shorts|live|playlists`, `category=...`, `q=...`, `pageToken=...`; category classification remains proposed until accepted.
- Admin orders: `fulfillmentStatus`, `paymentStatus`, `q` for exact order number/customer query, page/limit.
- List response: `{ data: [...], meta: { page, limit, total, pages } }`. External YouTube may use a provider page token instead of numbered pages.
- Customer order/payment views omit staff notes, database actor IDs and bank transaction references. Admin order details include the verification evidence needed for reconciliation.

## Status codes

`200` reads, updates, archives and logout; `201` POST writes/commands; `400` invalid DTO/query; `401` missing/invalid login; `403` authenticated but forbidden; `404` inaccessible/unknown resource (avoid exposing another user's order existence); `409` stock/idempotency/state conflict; `429` throttled; `503` required provider/configuration unavailable; `500` unexpected internal error with request ID. Current endpoints return JSON bodies; no endpoint currently uses `204`.

Swagger is enabled in development and can be disabled with `SWAGGER_ENABLED=false`; production defaults it off unless explicitly enabled.

## OpenAPI requirements

Swagger includes DTO schemas, examples, auth cookie security scheme, admin/customer requirements, pagination, endpoint descriptions, validation errors and conflict cases. No secrets or live bank information are embedded in Swagger examples.
