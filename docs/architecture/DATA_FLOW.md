# Data flow and system diagrams

See `SYSTEM_DESIGN.md` for the system boundary and `MODULE_DESIGN.md` for module ownership.

## Authentication sequence

```mermaid
sequenceDiagram
  participant B as Browser
  participant A as NestJS Auth
  participant G as Google OIDC
  participant M as MongoDB
  B->>A: GET /auth/google
  A->>A: Generate state and nonce; short-lived HttpOnly cookie
  A-->>B: 302 Google authorization URL
  B->>G: Authenticate and consent
  G-->>A: Callback code + state
  A->>A: Compare state; exchange code; verify ID token issuer/audience/signature/nonce
  A->>M: Upsert by Google subject; set role only from server config
  A->>M: Store hashed refresh session
  A-->>B: Secure access/refresh cookies; redirect to frontend
```

## Checkout sequence

```mermaid
sequenceDiagram
  participant B as React checkout
  participant O as Orders service
  participant P as Product/payment models
  participant M as MongoDB replica set
  participant N as Notification outbox
  B->>O: POST /orders/checkout + IDs/quantities + address + idempotency key
  O->>O: Validate DTO and contact; ignore client totals
  O->>M: Start transaction
  O->>P: Read active product price and stock
  O->>O: Compute snapshot, discount and subtotal
  O->>M: Conditional stock decrement; fail if stock would be negative
  O->>M: Create order, payment instruction/status and notification outbox
  O->>M: Commit transaction
  O-->>B: Order, guest capability if applicable, QR instructions and status
  N-->>M: Send email asynchronously; record delivered/failed
```

## Payment verification sequence

```mermaid
sequenceDiagram
  participant B as Guest/customer
  participant A as API
  participant M as Mika/admin
  participant DB as MongoDB
  B->>A: POST own order transfer-submitted
  A->>A: Verify member ownership or scoped guest capability
  A->>DB: Record report; payment = pending_verification
  M->>A: PATCH admin order payment verification with amount/reference
  A->>A: Require admin; compare observed and expected amount; validate transition
  alt Amount and reference match
    A->>DB: Record verifier/time/ref; payment = paid; audit event
  else Mismatch
    A->>DB: Record mismatch note; remain pending_verification
  end
  A-->>M: Safe updated DTO and audit history
```

## Public content / admin management flow

```mermaid
flowchart LR
  V[Public browser] -->|GET published DTO| C[Content API]
  C --> D[(MongoDB content docs)]
  A[Mika browser] -->|authenticated PUT/POST/PATCH| G[JWT + admin guard]
  G --> S[Content/Product service]
  S -->|validate localized fields / business rules| D
  D --> S -->|safe response| A
```

## Order lifecycle

Order fulfillment and payment are independent dimensions. Suggested fulfillment: `pending_payment -> pending -> confirmed -> packing -> shipped -> completed`, with audited admin cancellation from allowed states. Payment: `unpaid -> pending_verification -> paid`, or remain pending on mismatch. There is no in-site refund state because returns/refunds are handled offline. `pending_payment` is the proposed pre-transfer reservation state; its expiry rule is not confirmed.
