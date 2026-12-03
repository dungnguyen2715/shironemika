# Business rules

| ID | Rule | Evidence/status |
|---|---|---|
| BR-01 | Shop sells physical albums, standees, prints and keychains; no product variants, preorders, limited-stock campaign, voucher or multi-vendor behavior in the current scope. | Confirmed — `PROJECT_BRIEF.md`, product fixtures. |
| BR-02 | Product has one base price and optional discount price. A discount price must be a positive integer lower than base price. | Confirmed data shape; strict validation Proposed. |
| BR-03 | The server calculates effective price, line totals and order merchandise subtotal from current product records. Client totals are display-only. | Required by master prompt; Proposed implementation. |
| BR-04 | No shipping price is shown or collected in current checkout. Mika contacts buyer to agree delivery fee separately. Do not add shipping to the QR expected amount. | Confirmed — Checkout UI and translations. |
| BR-05 | Guest checkout is allowed; name, Vietnamese phone, email, province/city, ward and detailed street address are required. | Confirmed — checkout form and brief. |
| BR-06 | Prototype phone check strips non-digits and accepts 9–11 digits; backend repeats normalized validation. | Confirmed prototype; implementation validation Proposed. |
| BR-07 | Buyer cart is local and may be stale. Checkout revalidates product availability and quantities; quantity is a positive bounded integer. | Confirmed local model; safe server rule Proposed. |
| BR-08 | A submitted cart contains no trusted product price, discount, stock or total fields. | Required by master prompt. |
| BR-09 | Successful checkout creates an order with historical name, SKU, category, selected product text, unit price, discount, quantity, subtotal and delivery-address snapshot. | Snapshot required by master prompt; SKU/category addition Proposed (SKU absent in prototype). |
| BR-10 | Payment method is manual bank transfer via QR; PayPal/card is out of scope. The QR/account details currently shown are explicit mock placeholders. | Confirmed — `CheckoutPage.tsx`, translations and brief. |
| BR-11 | The buyer's “completed transfer” action only records a self-report. It never marks the payment paid. | Confirmed current resulting status is `pending_verification`; trust-boundary requirement. |
| BR-12 | Only Mika can verify payment as paid after matching an external bank record. Record expected amount, observed amount, verified actor/time and bank reference/evidence note. | Confirmed manual verification; proposed audit fields. |
| BR-13 | Order status, payment status and fulfillment state remain separate. | Required by master prompt; design choice. |
| BR-14 | Stock cannot go below zero. Checkout must atomically claim stock and create order; admin stock adjustments are audited. | Required by master prompt; transaction requires replica set. |
| BR-15 | Prototype deducts stock when order is created after buyer self-reports transfer, with no restore on cancellation. Production timing/expiry and unpaid abandonment policy are Unknown. Proposed safe baseline: reserve/deduct on checkout-order creation and restore only after a valid cancellation/release. | Confirmed behavior + Unknown timing + Proposed. |
| BR-16 | Guest and account orders are visible to their owner only; matching a raw email does not authorize access. | Required by security prompt; current prototype matches email and is unsafe. |
| BR-17 | Google login is required by the UI. Verified provider identity is keyed by Google subject; do not store Google access tokens. | Confirmed desired UI; proposed OIDC design. |
| BR-18 | Account guest-order linking after Google signup is Unknown. Do not auto-link on email alone without verified claim flow. | Open question in brief. |
| BR-19 | Stream data is read-only from YouTube; no stream CRUD, upload, embedded playback or livestream schedule. Cards link out to YouTube. | Confirmed brief and current anchors. |
| BR-20 | Search and category/type filter are needed; current prototype searches title and filters locally. No prototype pagination or sorting exists. | Confirmed source; pagination is backend efficiency proposal. |
| BR-21 | YouTube channel statistics/video content are not admin-authored. Cache may be stored only as an operational optimization with source/freshness timestamps. | Confirmed source ownership; caching Proposed. |
| BR-22 | Admin product deletion cannot erase order history. Archive product and preserve order snapshots. | Proposed data lifecycle derived from required order history. |
| BR-23 | Email notification after order goes to Mika only; it contains the details needed to process the order. | Confirmed brief; sender/provider is Unknown. |
| BR-24 | No money refund/return workflow is performed on website; issues are handled through direct contact. | Confirmed brief. |
| BR-25 | Only one admin, Mika, is supported initially; role assignment must be server-side allowlist/bootstrap, not public registration. | Confirmed brief; exact Google account is Unknown. |
| BR-26 | Vietnamese and English text is stored for CMS-authored content. Theme and language preference remain client-only. | Confirmed mock types and brief. |

## Release-blocking operational confirmations

Before real-money production use, Mika must supply/confirm bank name/BIN, account number and account holder; approve QR generation source; decide unpaid-order reservation expiry; select SMTP sender and credentials; configure Google OAuth client/redirect URIs and admin email; provide YouTube channel ID/API key; select address data source; and approve production origins/hosting. The current fake transfer account must not be reused.
