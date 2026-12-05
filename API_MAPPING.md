# API mapping: frontend ↔ backend

## Audit snapshot

- FE: React 19, TypeScript, Vite, React Router 7; source under `frontend/src/`.
- BE: NestJS 11, TypeScript, Mongoose/MongoDB; source under `backend/src/`, REST prefix `/api/v1`.
- Collections registered by Mongoose: `users`, `guest_customers`, `sessions`, `site_contents`, `news`, `achievements`, `events`, `products`, `orders`, `payments`, `notification_logs`, `stream_cache`, and `audit_logs`.
- Swagger describes 50 operations in `backend/openapi.json`.
- FE now calls the existing BE routes through `frontend/src/shared/api/`. This status records source integration and isolated API tests separately from live production data verification.

## Integration conventions

- Base URL is `VITE_API_BASE_URL` (default `/api/v1`); Vite's `/api` proxy target is configurable with `VITE_API_PROXY_TARGET`.
- The client sends `credentials: 'include'` for HttpOnly cookie sessions, has a 15-second timeout, typed HTTP/network errors, single-flight refresh for authenticated requests, and paginated-list helpers.
- Success payloads use `{ data }`; paginated lists use `{ data, meta: { page, limit, total, pages } }`. Error payloads use `{ error: { code, message, requestId } }`.
- Checkout sends only product IDs/quantities. The server calculates prices and stock reservation. FE generates a new idempotency key and an in-memory guest capability key for each checkout attempt; neither key is written to local storage.
- Persistent browser state is limited to theme, language, cart contents, and the last guest order ID pointer. Session cookies remain HttpOnly.
- Configure `FRONTEND_ORIGINS` on BE to include the browser origin. Do not place live credentials in the repository.

## FE screen to API mapping

| FE screen/function | Existing BE endpoints | Mapping and handling | Current status |
|---|---|---|---|
| Home `/` | `GET /content/site`, `GET /products`, `GET /stream?tab=home` | Site and product data load through AppContext; product pagination is exhausted. Featured videos map string titles/numeric views/nullable thumbnails into the FE view model. Static stage art remains presentation assets. | Integrated in source; production content and browser rendering are not verified. |
| About `/about` | `GET /content/site`, `/content/achievements`, `/content/events`, `/content/news` | Reads persisted site fields and published lists; derives social links from API URLs. Empty records render empty content instead of fixture business data. | Integrated in source; production content and browser rendering are not verified. |
| Events/news `/events`, `/events/:id`, `/events/news/:id` | `GET /content/events`, `GET /content/news` | Lists are loaded page by page; details resolve from those server-backed lists. Maps BE `eventStatus` to FE `status`, normalizes date strings and nullable image fields. Detail URLs are not individually requested by FE. | Integrated in source; production content and browser rendering are not verified. |
| Stream `/stream` | `GET /stream?tab=&q=&category=&pageToken=` | Tab, search, category, next-page token and stale response metadata come from BE. UI shows loading, empty and error states. | Integrated in source; YouTube live credentials/data are not verified. |
| Shop `/shop`, `/shop/:id` | `GET /products` | The paginated catalog supplies both listing and detail screens; product mapping normalizes nullable discount/tag/dimension values. The standalone `GET /products/:id` route is not needed by the current FE flow. | Integrated in source; catalog route coverage in isolated E2E. |
| Cart drawer | No BE cart endpoint | Cart IDs and quantities stay local. Display subtotal is indicative; checkout sends IDs and quantities for authoritative price/stock validation. | Local by design. |
| Checkout/payment | `POST /orders/checkout`, `GET /orders/:id`, `POST /orders/:id/payment-submissions` | Order is created before payment instructions are shown. FE uses returned amount, memo, bank snapshot and QR URL; report action only records the buyer's transfer claim and does not mark payment paid. Order DTO is flattened at the API boundary. | Integrated in source; checkout/payment behavior covered by isolated BE E2E. Real bank configuration is intentionally unverified. |
| Account/auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/google` | Uses BE credentials and HttpOnly cookies; no demo login or browser-stored token. OAuth begins with a full-page redirect. | Integrated in source; email auth covered by isolated BE E2E. Google OAuth awaits owner credentials. |
| Customer order history | `GET /me/orders`, `GET /orders/:id` | Member history is scoped by the BE session. Guest order restoration uses the per-order HttpOnly cookie and a local order-ID pointer; DTO mapper preserves guest/member distinction. | Integrated in source; privacy boundaries covered by isolated BE E2E. |
| Admin route and overview | `GET /admin/overview` | FE checks the current session role before rendering the admin console; KPI totals come from BE. Unauthorized API access remains enforced by BE guards. | Integrated in source; unauthorized access and dashboard totals are covered by isolated E2E. |
| Admin site/news/achievements/events | `GET/PUT /admin/content/site`; `GET/POST/PATCH/DELETE /admin/content/{news,achievements,events}` | Create uses POST, edits use PATCH, delete archives. Event `status` maps to `eventStatus`; API errors are shown in the admin screen. | Integrated in source; admin news create is covered by isolated BE E2E. Other CMS operations and browser rendering remain unverified. |
| Admin products/stock | `GET/POST /admin/products`, `PATCH/DELETE /admin/products/:id`, `POST /admin/products/:id/inventory-adjustments` | Product edits exclude stock; audited stock changes require a reason. Images use an HTTPS or `/mock/` URL because BE has no upload service. | Integrated in source; admin product create is covered by isolated BE E2E. Update/archive and audited inventory adjustment remain untested. |
| Admin orders/payment | `GET /admin/orders`, `GET /admin/orders/:id`, `PATCH /admin/orders/:id/status`, `POST /admin/orders/:id/payment-verification` | Maps nested customer/address/payment/status-history response to the FE order type. Status changes require a reason. Payment verification collects exact received amount, bank transaction reference and note. | Integrated in source; checkout, payment and fulfillment covered by isolated BE E2E. |
| Admin customers | `GET /admin/customers`, `GET /admin/customers/:id?page=&limit=` | Uses BE member/guest summaries and paginated order history instead of matching arbitrary email addresses. Maps `accountType` to a display provider value. | Integrated in source; these customer endpoints have not been exercised by the current E2E script. |

## Compatibility decisions

| Concept | FE shape | BE shape | Mapping |
|---|---|---|---|
| Event state | `status` | `eventStatus` | Rename in `contentApi` on reads/writes. |
| Order state | `orderStatus` | `fulfillmentStatus` | Flatten in `toOrder`; send `{ status, reason }` to the existing command. |
| Order identity | flat fields | nested `customer`, `shippingAddress` | Flatten only in `mappers.ts`; no schema change. |
| Payment | `paymentStatus`, `transactions` | nested payment and status history | Map to display history; only admin verification can set paid. |
| Stream | localized title, string views, non-null presentation tone | plain title, numeric views, nullable date/thumbnail | Convert at the view boundary; no fixture video records. |
| Product optionals | optional discount/tag/dimensions | nullable fields | Convert `null` to `undefined`. |
| Customer kind | `provider` | `accountType: member\|guest` | Map at the admin API boundary. |
| Lists | arrays | paginated envelope | Fetch all pages where the existing screen displays one combined list; customer details retain page controls. |
| Guest order marker | FE `isGuest` | formerly omitted from order DTO | BE now includes a derived boolean; no private guest capability key is returned. |

## API functions without a current FE screen

- `GET /health/live` and `/health/ready` are operational probes.
- Admin notification list/retry routes have no notification-management screen in the current FE.
- Public `GET /content/events/:id` and `/content/news/:id` exist; the FE currently uses the paginated list for detail pages.

## Constraints and remaining integrations

- Public CMS and catalog pages require approved records. The repository has no production seed data; `/content/site` may report `CONTENT_NOT_SEEDED` on a fresh database.
- No address catalog endpoint exists. Checkout uses free-text province/ward fields rather than the old partial location fixture.
- No media upload/storage endpoint exists. Admin accepts an approved HTTPS asset URL or existing `/mock/` path.
- Real checkout requires owner-approved `BANK_*` and `PAYMENT_QR_URL_TEMPLATE`. No bank account or QR details are supplied in source.
- Google login, YouTube stream, and owner email notifications require their own external credentials/configuration.
- BE does not calculate delivery fees or automatically expire unpaid stock reservations; those business/operations policies remain unchanged.

## Implementation plan and outcome

1. Add a typed environment-based API client, credential handling, error parsing, refresh handling, and pagination helpers — done.
2. Connect public CMS, products, and stream; remove mock business records from their runtime paths and show request states — done in source.
3. Replace demo auth, connect member/guest order history, and protect the admin screen — done in source.
4. Connect checkout and transfer reporting to server-calculated order/payment instructions — done in source.
5. Connect admin overview, CMS, products/inventory, orders/payment verification, and customers — done in source.
6. Build and exercise the BE API with isolated local MongoDB fixtures — passed. A FE browser run against approved real/staging content remains outstanding; see `TEST_REPORT.md` and `REMAINING_TASKS.md`.
