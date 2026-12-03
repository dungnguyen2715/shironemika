# User roles and permissions

Confirmed actors from the prototype and project brief: visitor/guest, customer (registered), and Mika as the single manager. No other role is evidenced.

## Actor goals and data boundary

| Role | Goals | Read | Create | Update/delete | Forbidden |
|---|---|---|---|---|---|
| Guest | Browse the brand, stream and store; place an order without signup. | Published site content, products, stream cache, own guest order through an unguessable guest access token. | Checkout order; report that transfer was initiated. | Own guest contact details only before final order submission (future API policy). | Any other guest/customer order; user profiles; admin data/actions; payment verification. |
| Customer | Browse and buy; see own order history. | Public content/catalog; own profile and orders. | Checkout order; optional account registration. | Own profile fields supported by UI; self-report payment on own order. | Other customers/orders; prices/stock/payment result; admin content/catalog/order operations. |
| Admin (Mika) | Manage content/products/inventory, customers and orders. | All operational data required by current dashboard, including PII and order/payment history. | Content, product, inventory adjustment and order admin actions. | Published site content, events, news, achievements, product status/price/stock, payment verification and fulfillment status. | Password hashes, raw refresh tokens, OAuth client secrets; creating additional roles in the MVP. |

## Role-permission matrix

| Capability | Guest | Customer | Admin |
|---|:---:|:---:|:---:|
| Read published site content/events/news/achievements | ✓ | ✓ | ✓ |
| Read published product list/detail | ✓ | ✓ | ✓ |
| Read YouTube cache | ✓ | ✓ | ✓ |
| Place checkout order | ✓ | ✓ | ✓ (admin also may shop, but this has no special privilege) |
| Read order detail/history | guest capability token only | own orders | all orders |
| Report transfer submitted | own guest capability token | own order | no need; may annotate admin verification |
| Verify payment / set fulfillment state | — | — | ✓ |
| View customer directory / purchase summaries | — | — | ✓ |
| Create/edit/archive product and inventory | — | — | ✓ |
| Edit public site content/events/news/achievements | — | — | ✓ |
| Assign role / manage admin users | — | — | — (bootstrap sole Mika admin from configuration) |

## Authorization rules

1. Role and user ID come from a validated server session, never request fields or client localStorage.
2. Every customer order read uses the authenticated user ID; matching an email supplied by the caller is insufficient.
3. Guest access uses a high-entropy one-time-visible capability, stored hashed, scoped to exactly one order, and never accepted as a payment-verification credential.
4. Admin endpoints require both authentication and `role=admin`; the hidden route name does not protect an endpoint.
5. Admin creation is limited to a configured, verified Google identity for Mika. Public registration always creates a customer.
6. Payment verification and order status writes are separate, audited commands with explicit transition validation.
