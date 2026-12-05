# API mapping: frontend ↔ backend

## Audit snapshot

- Frontend: React 19, TypeScript, Vite, React Router 7. Source and routes are under `frontend/src/`.
- Backend: NestJS 11, TypeScript, Mongoose, MongoDB. Source is under `backend/src/`; REST prefix is `/api/v1`.
- Frontend currently has no HTTP client or API calls. Business state, demo authentication, orders, products and CMS edits are loaded from fixture files and persisted to `localStorage` by `AppContext`.
- Backend Swagger currently describes 41 paths and 50 operations in `backend/openapi.json`.
- Frontend and backend are not yet integrated. Every row below starts as `NOT INTEGRATED` unless noted otherwise.

## Database collections

Mongoose registers `users`, `guest_customers`, `sessions`, `site_contents`, `news`, `achievements`, `events`, `products`, `orders`, `payments`, `notification_logs`, `stream_cache` and `audit_logs`. The runtime database must be seeded with approved site content and products before those public screens can show business data. The repo has no production seed command.

## Integration conventions

- Base URL: `VITE_API_BASE_URL`; browser calls must use `credentials: 'include'` because the backend issues HttpOnly cookies. The browser must not store bearer or refresh tokens.
- Success responses are JSON wrappers. Lists generally use `{ data, meta: { page, limit, total, pages } }`; detail and command responses generally use `{ data }`.
- Backend errors use `{ error: { code, message, requestId } }`. The frontend must preserve HTTP status/code and show an actionable message without exposing secrets.
- Public/admin list APIs accept pagination. The current UI has no pagination controls; integration should request pages until exhausted or add controls only where the existing screen can accommodate them.
- Checkout requires a fresh `Idempotency-Key`; guest checkout also requires a high-entropy `X-Guest-Order-Key`. Reuse the same keys only when retrying the same pending request. Never persist the guest key in `localStorage`.
- Browser write requests need an allowed `Origin`; configure `FRONTEND_ORIGINS` for the running frontend origin.

## FE screen to API mapping

| FE screen / function | Current FE source and behavior | Existing BE API | Data mapping / issue | Status |
|---|---|---|---|---|
| Home `/` | `frontend/src/features/home/pages/LandingPage.tsx`; reads local site content and products, uses local media/visual assets | `GET /content/site`, `GET /products`, optionally `GET /stream?tab=home` | Site DTO mostly matches. Product list is paginated. Home featured stream/media ordering is not a persisted backend field; retain static visual assets, but do not present fixture video records as live API data. | NOT INTEGRATED |
| About `/about` | `frontend/src/features/about/pages/AboutPage.tsx` and components; local site content, achievements, events and news | `GET /content/site`, `/content/achievements`, `/content/events`, `/content/news` | Localized content fields align. API dates serialize as ISO strings. | NOT INTEGRATED |
| Events/news `/events`, `/events/:id`, `/events/news/:id` | `frontend/src/features/events/pages/*`; context arrays and client sorting | `GET /content/events`, `GET /content/news`, `GET /content/events/:id`, `GET /content/news/:id` | FE uses `EventItem.status`; API DTO uses `eventStatus`. Add an explicit mapper. API returns published entries only and uses `id` strings. | NOT INTEGRATED |
| Stream `/stream` | `frontend/src/features/stream/pages/StreamPage.tsx`; hardcoded channel/video records in `mockStream.ts` | `GET /stream?tab=&q=&category=&pageToken=` | API returns `{data:{channel,items,nextPageToken},meta:{fetchedAt,stale}}`; item title is a string and views are numeric, while FE expects localized title and string views. Map fields for presentation and surface stale/error state. YouTube credentials are required for live data. | NOT INTEGRATED |
| Shop `/shop`, `/shop/:id` | `frontend/src/features/shop/pages/*`; local fixture products and client filters | `GET /products`, `GET /products/:id` | API IDs are Mongo ObjectId strings; map nullable `discountPrice` to optional FE values. API includes `effectivePrice`. Product images accept approved `/mock/...` or HTTPS URLs; there is no upload endpoint. | NOT INTEGRATED |
| Cart drawer | `frontend/src/shared/components/CartDrawer.tsx`; local product IDs/quantities and local subtotal | No cart API by design | Keep cart local. Treat subtotal as display-only; send only product IDs and quantities to checkout. Reconcile removed products and changed stock/prices from the server catalog. | LOCAL BY DESIGN |
| Checkout/payment | `frontend/src/features/checkout/pages/CheckoutPage.tsx`; currently creates a local order only after the buyer clicks “I transferred”; QR/bank details are fake | `POST /orders/checkout`, `GET /orders/:id`, `POST /orders/:id/payment-submissions` | Create the order when moving from address form to payment so the server supplies amount, transfer memo, bank snapshot and order ID. The final button only submits the buyer report; it must not set `paid`. Backend blocks checkout when bank/QR config is missing. Delivery fee is not calculated by the API. | NOT INTEGRATED |
| Account/auth | `frontend/src/features/account/pages/AccountPage.tsx`; demo Google login, email lookup ignores password, registration is local | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `POST /auth/refresh`, `POST /auth/logout`, browser redirect through `GET /auth/google`, `GET /me/orders` | Backend uses HttpOnly session cookies. Register requires name/email/password and optional phone. FE currently defaults to demo credentials; clear them. The OAuth callback returns to the configured frontend URL. | NOT INTEGRATED |
| Customer order history | Account page filters local orders by user ID or email | `GET /me/orders`; `GET /orders/:id` for a specifically authorized order | Member history must be scoped by the session, never by a caller-supplied email. Guest access is restricted to the per-order cookie set by checkout. | NOT INTEGRATED |
| Admin route/overview | `frontend/src/features/admin/pages/AdminPage.tsx`; route is currently public and uses local demo reset | `GET /admin/overview` | Backend enforces admin role. Overview returns server-calculated counts and paid merchandise subtotal; replace local revenue calculation. The local reset action has no production endpoint. | NOT INTEGRATED |
| Admin site/news/achievements/events | `frontend/src/features/admin/components/AdminContentManager.tsx`; local CRUD | `GET/PUT /admin/content/site`; `GET/POST/PATCH/DELETE /admin/content/{news,achievements,events}` | `DELETE` archives entries. FE event `status` maps to API `eventStatus`. Create uses POST; edit uses PATCH. Preserve draft/published status. | NOT INTEGRATED |
| Admin products/stock | `frontend/src/features/admin/components/AdminProductManager.tsx` and `AdminOverview.tsx`; local CRUD and direct stock increments | `GET/POST /admin/products`, `PATCH/DELETE /admin/products/:id`, `POST /admin/products/:id/inventory-adjustments` | Product PATCH deliberately excludes stock. Every stock adjustment requires a nonzero delta and audit reason; current plus/minus controls have no reason input. DELETE archives. Product image upload is not implemented. | NOT INTEGRATED |
| Admin orders/payment | `frontend/src/features/admin/components/AdminOrderManager.tsx`; local unrestricted status/payment dropdowns | `GET /admin/orders`, `GET /admin/orders/:id`, `PATCH /admin/orders/:id/status`, `POST /admin/orders/:id/payment-verification` | FE order shape is flat (`orderStatus`, `customerName`, `addressDetail`, `paymentStatus`); API shape is nested (`fulfillmentStatus`, `customer`, `shippingAddress`, `payment`) with `statusHistory`. Map explicitly. Fulfillment update requires a reason. Payment verification is a separate command requiring amount, bank reference and note; the current UI has no fields for that evidence. | NOT INTEGRATED |
| Admin customers | `frontend/src/features/admin/components/AdminCustomerManager.tsx`; derives orders/spend by matching email | `GET /admin/customers`, `GET /admin/customers/:id` | Use backend member/guest summaries and detail history; do not reconstruct totals by email. API distinguishes `accountType: member|guest`, not FE `provider`. | NOT INTEGRATED |

## Other FE hardcoded data and service gaps

- `frontend/src/shared/data/mockLocations.ts` supplies a short province/ward list. BE checkout accepts strings but has no address catalog endpoint. No authoritative address source has been selected.
- `frontend/src/shared/data/mockMedia.ts` and local `/mock` images are presentation/static assets, not API records. BE has no media upload/storage endpoint.
- Payment requires owner-approved `BANK_*` and `PAYMENT_QR_URL_TEMPLATE` configuration. Google login, YouTube stream and owner email notifications each require their own credentials/configuration.
- Existing documents state checkout has no delivery fee and no automatic unpaid-order expiration/reservation release. Integration must preserve that current backend behavior and report these as operational follow-ups.

## Compatibility findings to handle in FE mappers

| Concept | FE shape | BE shape | Required mapping |
|---|---|---|---|
| Event status | `status` | `eventStatus` | Rename in both directions for admin writes. |
| Order fulfillment | `orderStatus` | `fulfillmentStatus` | Convert response and send `{status, reason}` to fulfillment endpoint. |
| Order customer/address | Flat order fields | Nested `customer` and `shippingAddress` | Map at API boundary; do not alter backend business rules. |
| Payment | `paymentStatus`, local transactions | Nested `payment.status`, `payment.history` and `statusHistory` | Map for display; only admin verification endpoint can set paid. |
| Stream item | Localized title, string views, required thumbnail tone | String title, numeric views, nullable dates/thumbnail URL | Map values and provide display-only formatting. |
| Customer kind | `provider: google|email|guest` | `accountType: member|guest` in admin summary | Map to a neutral account kind; auth profile does not report provider. |
| List responses | Plain in-memory arrays | `data` array plus `meta` | Unwrap and paginate. |

## Planned integration order

1. Add the FE environment-based API client, credentials, typed errors and response helpers.
2. Connect public content, product catalog and YouTube stream; remove business fixtures from those runtime paths and add loading/error/empty feedback.
3. Replace demo account behavior with cookie-session auth, account order history and an admin route guard.
4. Connect checkout and payment-report flow using server prices and idempotency keys.
5. Connect admin overview, content, catalog/stock, orders/payment verification and customer summaries; add only the inputs required by existing audited backend commands.
6. Verify with builds and the existing isolated backend test setup; document unavailable live services/data instead of marking them complete.
