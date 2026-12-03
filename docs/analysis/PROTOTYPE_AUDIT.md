# Prototype audit

**Evidence basis:** React source in `frontend/src/` and the client brief in `PROJECT_BRIEF.md`. Findings are labelled Confirmed (directly implemented or stated), Inferred (reasonable mapping), Proposed (backend choice), or Unknown (requires an operational decision). This is an audit of the checked-in prototype, not a claim that it is production-ready.

## Repository and implementation shape

- Confirmed: Vite + React 19 + TypeScript + React Router. Routes are declared in `frontend/src/app/App.tsx`: `/`, `/about`, `/events`, `/events/news/:newsId`, `/events/:eventId`, `/stream`, `/shop`, `/shop/:productId`, `/checkout`, `/account`, and `/mika-studio-admin`. Unknown routes return the landing page.
- Confirmed: The prototype frontend has no API client, server authentication, or external API calls. The repository now contains a separate NestJS API under `backend/`, but the frontend is not connected to it. Frontend scripts are `dev`, `build`, `typecheck`, and `preview`.
- Confirmed: `AppContext` initializes business data from `frontend/src/shared/data/mockContent.ts` and `frontend/src/shared/data/mockShop.ts`, keeps it in React state, and persists the entire mutable demo state in browser localStorage under `shironemika_prototype_v3`. Theme and language use separate keys. This state is per browser and is not shared or authoritative.
- Confirmed: `frontend/src/shared/data/mockStream.ts` supplies 12 hardcoded video/short/live/playlist records. Their titles, counts, dates, thumbnail links and many URLs are fixtures; the stream page does not call YouTube. One video URL resembles a known placeholder. Do not migrate these as verified YouTube records.
- Confirmed: `frontend/src/shared/data/mockLocations.ts` contains a hand-written subset of eight province/city names and sample wards. It does not call the administrative-boundary API mentioned by the brief.
- Confirmed: `frontend/public/mock/` contains local illustration assets. They are not a user upload workflow or managed media library.

## Page and workflow findings

| Area / source | Implemented prototype behavior | Backend implication / status |
|---|---|---|
| Landing — `frontend/src/features/home/pages/LandingPage.tsx` | Reads editable hero, introduction, social links and character details from `siteContent`; links to About, Stream and Shop; displays first two mock stream fixtures and product content. Most decorative 3D/canvas choreography is presentation code. | Serve one public site-content document and public product/video summaries. Keep visual effects and language/theme selection client-side. Confirmed editable CMS content; featured-video ordering is currently a fixture. |
| About — `frontend/src/features/about/pages/AboutPage.tsx`, `frontend/src/features/about/components/*` | Page is composed from editorial sections; reads site profile, goals, direction, milestones and latest events/news from context. Socials and contact email are links/copy actions. | CMS site profile, achievements, events and news are real content entities. Local mock images remain static assets unless a future upload/storage requirement is approved. |
| Events/news — `frontend/src/features/events/pages/EventsPage.tsx`, `EventDetailPage.tsx` | Filters tabs through URL query, sorts event/news by date, renders detail and related items from context. Unknown identifiers render a not-found state. | Public list/detail reads and admin CRUD. Date/category/status/localized text are UI-facing fields. No pagination or API loading state exists. |
| Stream — `frontend/src/features/stream/pages/StreamPage.tsx` | Home/Videos/Shorts/Live/Playlists tabs; title search in the selected language; client-side category chips; empty result state; outbound YouTube links. Channel metadata is a hardcoded object. No loading/error/pagination/sorting state. | Read-only integration. No admin stream management. API/cache must provide accurate channel/video metadata and preserve outbound links. Category labels are fixture taxonomy and automatic thumbnail classification is not implemented. |
| Shop — `frontend/src/features/shop/pages/ShopPage.tsx`, `ProductDetailPage.tsx` | Seven physical products from fixtures; four fixed categories; category-only filter; product detail has image selection, quantity clamp, add-to-cart/buy-now and related products. Stock/price/discount are read from local state. No search or sort UI. | Public catalog and detail endpoints; categories remain an enum. Product has no variants in the current model. Backend must validate price, discount and available stock. |
| Cart — `frontend/src/shared/context/AppContext.tsx`, `frontend/src/shared/components/CartDrawer.tsx` | Cart is local state keyed by product ID; quantity is clamped against local stock; subtotal is calculated in browser at effective price; cart is persisted in the same localStorage state. No guest/customer server cart. | Keep cart client-side for the prototype. Checkout submits product IDs and quantities only; server re-reads catalog prices/stock. Cart prices are display hints, never trusted. |
| Checkout/payment — `frontend/src/features/checkout/pages/CheckoutPage.tsx` | Requires name, phone, email, province, ward and street address; validates phone as 9–11 digits and a basic email shape. Delivery has only `standard`; shipping fee is explicitly arranged later and omitted from subtotal. QR graphic, Vietcombank label/account number, memo and subtotal are mock values. Clicking “I completed transfer” creates an order, stores `pending_verification`, reduces local stock immediately, logs a customer self-report and empties the cart. It does not verify money. | Must create a durable order and calculate total on server, generate unique order reference/payment instructions from configured beneficiary details, atomically reserve/deduct stock, then treat customer’s button as a submission only. Manual Mika verification is the only confirmed settlement path. The current payment graphic and account details must never be used in production. |
| Account — `frontend/src/features/account/pages/AccountPage.tsx`, `frontend/src/shared/context/AppContext.tsx` | Google button signs into a fixed demo customer. Email login looks up an existing mock email and ignores the entered password; registration saves name/email/phone but no password. Orders are filtered by current mock user ID or matching email. | Neither login flow is authentication. Implement Google OIDC and real password hashing if email/password remains in scope. Return only the signed-in customer’s orders; verified Google email may support explicit guest-order claiming, but the claim process is not yet specified. |
| Admin — `frontend/src/features/admin/pages/AdminPage.tsx`, `frontend/src/features/admin/components/*` | Route is not guarded. Tabs show overview, CMS, products, orders and customers. Actions update localStorage only. Product CRUD and stock +/- are present; content CRUD covers homepage/about/news/achievements/events; order status and payment status can be freely changed in selects; customer view is read-only. Reset demo data is destructive to browser state. | All admin routes require server authorization. Add explicit status transition and inventory/payment audit rules. Product deletion must archive products referenced by historical orders. Overview revenue currently sums non-cancelled subtotals even when unpaid, so it is not accounting revenue. |

## Data classification

| Data | Current source of truth | Production disposition |
|---|---|---|
| Hero/about/profile/social values | `initialSiteContent`, mutable browser state | MongoDB single site-content document, admin-managed and localized. |
| News, achievements, events | Mock arrays, mutable browser state | Separate small content collections for public reads and admin CRUD. |
| Products and stock | `initialProducts`, mutable browser state | MongoDB products; atomic stock operation. Product images are URLs/paths, not binary data. |
| Cart | Browser localStorage | Keep ephemeral client-side; submit IDs/quantities for authoritative checkout. |
| Customer and order records | Mock arrays, mutable browser state | MongoDB users, orders and payment verification records. Do not seed demo identities/orders in production. |
| Stream/channel | Mock arrays/object | YouTube Data API source; cache in MongoDB with freshness metadata, no admin ownership. |
| Theme, language, selected tab/search | Browser/client-only | Remain client-side. |
| Locations | Incomplete local array | Use a maintained administrative dataset/provider only after source and update responsibility are selected. |

## Prototype gaps and inconsistencies to resolve at integration

1. Account page requests a password but mock login ignores it and mock registration does not store it.
2. Admin is publicly accessible in the prototype; it has no authentication or permissions.
3. The bank QR is deliberately a generated pattern, not a scannable payment QR; displayed beneficiary details are marked mock.
4. Payment self-report and verified payment are separate in the fixture status, but the admin dropdown can set any payment/order combination without an audit reason or transition rule.
5. Order totals exclude shipping because Mika sets that separately. Checkout is therefore a merchandise subtotal, not a delivered/charged-to-card total.
6. The prototype reduces stock at order creation without concurrency protection, expiry, or restoration on cancellation.
7. A guest record is inserted into the customer array by email; later account linking is effectively email matching with no proof of inbox ownership.
8. Demo order history and YouTube fixtures are not production truth. Keep them out of production seeds.

## Decisions carried forward

- Proposed: modular monolith, NestJS REST API, Mongoose, one MongoDB database, React cart kept client-side.
- Proposed: Google OAuth Authorization Code flow and optional email/password, with a single customer/admin role model; no separate manager role because the brief names Mika as the sole manager.
- Proposed: embed immutable item, customer and shipping snapshots in each order; keep payment verification separate from fulfillment status.
- Unknown: real YouTube channel ID/API credentials, OAuth client, payment beneficiary and QR provider, exact guest order claim, unpaid reservation expiry, production host, allowed frontend origins, email sender credentials and backup/retention owner.
