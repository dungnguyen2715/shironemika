# Feature inventory

Legend: **UI** = implemented presentation/interaction; **Logic** = functional prototype logic; **Mock** = simulated or fixture-backed; **Backend** = server/API responsibility, with implementation and frontend integration varying by feature. Confirmed frontend behavior is tied to `frontend/src/` or `PROJECT_BRIEF.md`.

| ID | Feature | Actor | Current state | Evidence / gap | Backend scope |
|---|---|---|---|---|---|
| F-01 | Landing/profile/social links | Guest | UI + local mock data | `LandingPage.tsx`, `frontend/src/shared/context/AppContext.tsx`; editable values persist only in browser. | Public content read; admin update. |
| F-02 | About/profile/lore | Guest | UI + local mock data | `AboutEditorialChronicle.tsx`; fixed assets are local. | Public content read; admin update. |
| F-03 | News, achievements, events | Guest, Admin UI | UI + CRUD logic in localStorage | `EventsPage.tsx`, `EventDetailPage.tsx`, `AdminContentManager.tsx`. | Public read, admin CRUD. |
| F-04 | YouTube channel/video library | Guest | UI + static fixtures | `StreamPage.tsx`, `mockStream.ts`; no API call, refresh, cache, pagination or errors. | YouTube read/cache only. |
| F-05 | Video query/category filter | Guest | Functional client-side prototype | Title search uses current locale; category/type filters in memory. | API filter/search and pagination; keep taxonomy proposed until classified. |
| F-06 | Product catalog/detail | Guest | UI + mock fixtures | Seven products, four categories, no variants. | Public listing/detail. |
| F-07 | Product price/discount/stock | Guest, Admin UI | Local logic only | Effective price helper; UI does not persist outside browser. | Server-owned values and validation. |
| F-08 | Shopping cart | Guest/customer | Functional local state | Add/update/remove/clamp/subtotal; persisted in browser. | No cart collection in MVP; server checks submitted lines. |
| F-09 | Checkout contact/shipping | Guest/customer | Form validation only | Limited static province/ward set; delivery fee unset. | Validate again server-side; do not bill shipping. |
| F-10 | QR bank transfer | Guest/customer | Fake QR and mock beneficiary | CTA self-reports transfer, not financial proof. | Configured instruction and manual verification. |
| F-11 | Order creation/history | Guest/customer | Local mock order; local stock decrement | Order snapshot partial (name and unit price; no SKU/category/discount); no persistence on server. | Durable idempotent orders; member-scoped history and guest access. |
| F-12 | Google login | Customer | Fixed demo sign-in | No redirect or Google verification. | Google OIDC, state validation, session. |
| F-13 | Email registration/login | Customer | Mock email lookup / registration | Password input ignored and not stored. | Optional email/password authentication with secure hash. |
| F-14 | Customer list/history | Admin UI | Read-only mock rows | `AdminCustomerManager.tsx`; customer identities include mock guests. | Admin-protected list/details and order access. |
| F-15 | Product management | Admin UI | Local CRUD, stock controls | No SKU field, variants, upload or public/private status separate from existence. | CRUD, archive, inventory adjustment audit. |
| F-16 | Order/payment management | Admin UI | Unrestricted local selects | No reason, authorization, payment evidence, state validation or notifications. | Separate audited payment verification and fulfillment transitions. |
| F-17 | Email to Mika | Required in brief | Not implemented | No email library/service/config; no customer email requirement. | Owner order notification; durable status/logging and retry decision. |
| F-18 | Delivery address lookup | Mentioned in brief | Static, incomplete fixture | No external administrative API. | Provider/dataset to be chosen; provide adapter boundary. |
| F-19 | Locale/theme | Guest/customer/admin | Client-side working | Vietnamese default; English and theme persisted locally. | Keep client-side; CMS stores vi/en text. |
| F-20 | Admin authorization | Admin | Absent | `/mika-studio-admin` is a route only. | Server authentication + role guard; bootstrap admin from configured Google identity. |

## Explicitly out of scope for this implementation

Multi-vendor, seller accounts, preorders, product variants, vouchers, loyalty, affiliate, chat, livestream/video playback, stream scheduling, video uploads/management, customer-facing shipping calculation, PayPal/card checkout, automatic bank reconciliation, refunds/exchanges through the website, and customer order emails.

## Future improvements requiring confirmation

- Thumbnail-based content categorization and whether Mika can override a label (brief says auto-classification may be researched; prototype only has fixture categories).
- Guest order claim after account creation.
- Search over full historical YouTube channel content and refresh frequency.
- Address data provider and Vietnamese province/ward naming/versioning.
- Payment reservation expiry/cleanup policy and handling of abandoned checkouts.
- Upload storage workflow for future official artwork.
