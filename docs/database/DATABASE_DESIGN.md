# MongoDB database design

## Design goals

Design is based on actual prototype access patterns: public content reads; product catalog/detail; checkout by product ID; customer order history; admin customer/order views; CMS CRUD; and read-only Stream cache. MongoDB is used as a document store, not mapped into normalized relational tables.

## Collections

1. `users` — customer identity, role, profile and password hash (never provider tokens).
2. `sessions` — rotating hashed refresh-session records with expiry.
3. `site_contents` — one localized singleton for editable homepage/about/profile/social values.
4. `news`, `achievements`, `events` — small, public CMS lists with draft/published/archive state.
5. `products` — catalog, localized copy, image URLs, current price/discount and available stock.
6. `orders` — fulfillment state, immutable customer/address/item snapshots, idempotency key and status history.
7. `payments` — one bank-transfer verification record per order, expected/paid amount and manual audit history.
8. `notification_logs` — email outbox delivery state keyed by order event; payload is reconstructed from the order.
9. `stream_cache` — channel/video/playlist metadata copied from YouTube with fetched/stale timestamps.
10. `audit_logs` — append-only admin/payment/inventory changes and actor/reason.

`carts`, `categories`, `variants`, `discounts`, `media_assets` and separate `inventory` are intentionally absent: current cart is local, categories are fixed, product variants and vouchers are excluded, images are paths/URLs, and one product has one stock counter.

## Embedding/reference choices

- **Embed** all localized strings inside their owning CMS/product document; they are read together by the UI and edited as one form.
- **Embed** item, customer and address snapshots, plus fulfillment status events, in `orders`. These are immutable transaction facts and support history even after product/user edits or archive.
- **Reference** `orders.userId` to `users` for registered order history; leave it absent for a guest. Do not use an email reference as authorization.
- **Reference** `payments.orderId` to `orders` and enforce one payment record per order. Payment verification has its own access pattern and audit state.
- **Reference** `sessions.userId` to `users`; session records have TTL expiration and are independently revoked/rotated.
- **Reference** notification and audit records to orders/products/users with ObjectIds while snapshotting the operational actor/type/reason. Avoid duplicate order payload blobs.
- **Cache** YouTube source data with source IDs and freshness; cache is replaceable and never editable by Admin.

## Consistency boundaries

Checkout must atomically validate/decrement each product stock count and create its order, payment and notification outbox record. Use a MongoDB transaction and conditional update filter `stock >= quantity`; the transaction aborts if any item is absent, inactive or short. A replica set is required (including local development). Admin cancellation that restores available stock must similarly atomically transition the order and restore each eligible item once. Stock updates by Mika are atomic `$inc` operations and recorded in `audit_logs`.

The browser's subtotal is never accepted. Product price and discount are read under the checkout transaction, then copied into order items. Payment expected amount equals the item subtotal; delivery cost is negotiated separately and omitted, per brief.

## Money and time

Money uses integer Vietnamese dong (`Number` with safe-integer validation); no fractional currency is needed. Store timestamps as BSON UTC dates. Present localized date/time in React; do not persist locale-formatted strings like the current mock's `2026-12-02 10:08`.

## Transaction deployment condition

Use MongoDB Atlas or another transaction-capable replica set for any environment running checkout. Standalone `mongod` cannot satisfy this consistency requirement. Transaction callbacks must run operations sequentially, not with `Promise.all`. If the eventual host cannot provide replica sets, revisit the design before accepting payments rather than silently switching to partial writes.
