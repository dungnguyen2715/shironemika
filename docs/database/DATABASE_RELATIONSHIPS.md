# Database relationships

```mermaid
erDiagram
  USERS ||--o{ SESSIONS : owns
  USERS ||--o{ ORDERS : places
  USERS ||--o{ CONTENT_RECORDS : authors
  USERS ||--o{ AUDIT_LOGS : performs
  PRODUCTS ||--o{ ORDERS : referenced_by_snapshot
  ORDERS ||--|| PAYMENTS : has_one
  ORDERS ||--o{ NOTIFICATION_LOGS : emits
  PRODUCTS ||--o{ AUDIT_LOGS : stock_changes
  ORDERS ||--o{ AUDIT_LOGS : lifecycle_changes
  SITE_CONTENTS ||--|| SITE_CONTENTS : singleton
```

The ER-style view above shows references only. Embedded snapshots are represented separately:

```mermaid
flowchart LR
  U[(users)] -->|ObjectId reference, optional for guest| O[(orders)]
  P[(products)] -->|productId reference for traceability| O
  O -->|embedded immutable buyer + address + item + statusHistory snapshots| O
  O -->|ObjectId, unique one-to-one| PAY[(payments)]
  O -->|ObjectId reference, outbox event| N[(notification_logs)]
  O -->|ObjectId reference, audit target| A[(audit_logs)]
  P -->|cached source IDs, no ownership reference| S[(stream_cache)]
```

`SITE_CONTENTS` has a unique fixed key of `default`; the self-arrow indicates singleton identity, not a recursive user relationship. `CONTENT_RECORDS` in the first diagram is shorthand for `news`, `events` and `achievements`; each stores `createdBy`/`updatedBy` ObjectId references.

## Embedded fields versus references

| Relationship | Storage | Reason |
|---|---|---|
| User → sessions | reference | Sessions expire/revoke independently and need user invalidation. |
| User → orders | optional reference | Member history query; guest orders have no user. Buyer details are separately snapshotted in order. |
| Product → order line | product ObjectId reference plus embedded snapshot | Reference aids admin analysis; snapshot preserves exact historic title/SKU/price/discount if product is edited or archived. Never hydrate historical price from Product. |
| Order → payment | separate one-to-one payment collection | Payment has distinct status, query, verification actor/history and operational retention. Unique `orderId` enforces the MVP cardinality. |
| Order → status history | embedded bounded append-only events | Usually read with order; history size is low for a single small store. |
| Payment → verification history | embedded bounded events | Read with payment; prevents separate transaction collection for current low-volume manual payment workflow. |
| CMS item → localized strings/images | embedded values/URLs | Form and public page consume content atomically; static/media binary is not needed in DB. |
| Product → category | enum string | Only four fixed product categories, no category CRUD. |
| Notification → order | reference | Avoid duplicate sensitive order data; renderer fetches the immutable snapshot. |
| Stream cache → YouTube | external source ID fields | Cache is disposable; YouTube remains owner/source of truth. |
