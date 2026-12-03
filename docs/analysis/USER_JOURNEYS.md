# User journeys and business workflows

The solid behaviors below are Confirmed by `frontend/src/` and `PROJECT_BRIEF.md`. The backend processing shown is Proposed to make the same flow safe. Unknown operating policy is called out in `BUSINESS_RULES.md`.

## Browse and checkout

```mermaid
flowchart TD
  G[Guest or customer] --> C[Browse catalog]
  C --> D[Open product detail]
  D --> V{Stock available?}
  V -- no --> O[Show out of stock]
  V -- yes --> Q[Select quantity]
  Q --> A[Add to local cart]
  A --> F[Enter contact and address]
  F --> X{Server validates items, price, stock and fields?}
  X -- no --> E[Return field or stock error]
  X -- yes --> T[Create order and atomically reserve stock]
  T --> R[Return amount, unique reference and configured QR instructions]
  R --> P[Customer transfers outside the site]
  P --> S[Customer reports transfer submitted]
  S --> M[Payment remains pending manual verification]
  M --> Z[Mika verifies bank record and advances order]
```

**Trigger/input:** customer submits product IDs/quantities and name, phone, email, province, ward, address. Current UI cart stays in browser. **Rules:** backend re-reads active products, effective prices and stock; ignores client price/subtotal; shipping remains unpriced and excluded; one idempotency key per checkout attempt. **Writes:** order snapshot, payment instruction state and stock reservation in one Mongo transaction. **Errors:** malformed contact, inactive product, insufficient stock, duplicate/replayed request, DB transaction failure, or payment configuration missing. The last case must fail before displaying a false QR.

## Guest order access and customer account

```mermaid
sequenceDiagram
  participant C as Customer browser
  participant A as NestJS API
  participant G as Google OIDC
  participant M as MongoDB
  C->>A: GET /auth/google (begin OAuth)
  A->>A: Create state/nonce; set short-lived secure cookie
  A-->>C: Redirect to Google
  C->>G: Consent and authenticate
  G-->>A: Callback with code and state
  A->>A: Verify state, exchange code, validate Google ID token
  A->>M: Find/link user by verified identity; assign configured admin only
  A->>M: Create/rotate hashed refresh session
  A-->>C: Set HttpOnly session cookies; redirect to account
```

Google sign-in is proposed from the real Account page button. The prototype's fixed mock login is not evidence of an existing OAuth integration. Email/password login is present only as UI; implementation supports it as a proposed real account path. Guest order claiming is **Unknown**; do not silently attach orders by email. A verified-email challenge or explicit one-time claim policy is needed.

## Admin content/product management

```mermaid
flowchart TD
  A[Admin signs in] --> G[Guard authenticates and checks admin role]
  G --> R{Valid admin?}
  R -- no --> D[401 or 403; no write]
  R -- yes --> I[Submit validated admin DTO]
  I --> B[Service enforces business rule and records actor]
  B --> DB[(MongoDB content/product document)]
  DB --> O[Return safe response DTO]
```

Admin product changes include category, localized title/description, price, optional lower discount price, stock, media URLs and active/archive state. Content actions map to homepage/About, news, achievements and events. Product archive preserves old order snapshots. Media upload is not implemented or required by the source.

## Payment verification and order lifecycle

```mermaid
stateDiagram-v2
  [*] --> pending_payment: checkout order + stock reservation
  pending_payment --> pending_verification: customer reports transfer
  pending_verification --> confirmed: Mika verifies amount/reference
  confirmed --> packing: Mika begins packing
  packing --> shipped: Mika dispatches
  shipped --> completed: delivery finished
  pending_payment --> cancelled: admin cancels / reservation rule
  pending_verification --> cancelled: admin cancels with reason
```

Payment has its own lifecycle: `unpaid -> pending_verification -> paid`; Mika alone sets `paid`, recording expected/observed amount, verifier, timestamp and transaction reference/evidence note. A mismatch stays pending and is resolved manually. Fulfillment is `pending -> confirmed -> packing -> shipped -> completed`; cancellation is an audited admin action. The combined labels above show the two timelines together, not a single status field. Refund/return is outside the website scope.

## Email notification

Confirmed requirement: after order placement, email Mika the order, customer contact, item snapshot, subtotal and payment state; no customer email is required. Proposed: store an outbox/notification record with the order and deliver asynchronously; mark sent/failed and support safe retry. SMTP/provider and sender are Unknown. Do not put bank credentials, passwords, tokens or unnecessary identity data in the notification.
