# MongoDB index strategy

Indexes are selected for actual dashboard, authentication, catalog and order access paths. Avoid indexing every field; each index increases write cost and storage. Keep only verified query patterns after observing production metrics.

| Collection | Index | Kind | Query / constraint | Cost or notes |
|---|---|---|---|---|
| users | `{ email: 1 }` | unique | Normalize and prevent duplicate password/Google accounts by primary email. | Required. Google account link must still use verified subject. |
| users | `{ googleSubject: 1 }` | unique sparse | OIDC callback lookup. | Sparse allows email-only user; do not index Google token. |
| sessions | `{ refreshTokenHash: 1 }` | unique | Refresh token rotation/replay lookup. | Hash has high cardinality. |
| sessions | `{ expiresAt: 1 }` | TTL at 0 seconds | Clean expired sessions. | Application checks expiry; TTL deletion is asynchronous. |
| sessions | `{ userId: 1, revokedAt: 1 }` | compound | List/revoke a user's active sessions. | Keep if logout-all/session support is implemented. |
| site_contents | `{ key: 1 }` | unique | Singleton `default` read/update. | Required, one document. |
| news | `{ publishState: 1, date: -1, _id: -1 }` | compound | Public published news list and admin date list. | Admin may use separate filter; small collection. |
| achievements | `{ publishState: 1, date: -1, _id: -1 }` | compound | Public milestone order. | Supports sort without scanning all records. |
| events | `{ publishState: 1, date: -1, _id: -1 }` | compound | Public archive sorted by date. | Keep eventStatus/category separate from publishState. |
| products | `{ status: 1, category: 1, createdAt: -1, _id: -1 }` | compound | Catalog category/page and admin listing. | Use a separate status-only index only if metrics require it. |
| products | `{ sku: 1 }` | unique sparse | Admin SKU lookup; field may be absent until assigned. | Optional migration until Mika supplies SKUs. |
| products | `{ name.vi: "text", name.en: "text", description.vi: "text", description.en: "text" }` | text, proposed | Simple catalog search if activated. | Text index can only have one per collection and adds write cost. Source has no search UI; could defer until approved. |
| orders | `{ orderNumber: 1 }` | unique | Customer/admin order detail lookup. | Display ID is not a secret. |
| orders | `{ idempotencyScope: 1, idempotencyKey: 1 }` | unique | Replay protection at checkout. | Scope is member ID or hashed guest session, never raw token. |
| orders | `{ userId: 1, createdAt: -1, _id: -1 }` | compound | Customer own order history. | Guest orders have no userId. |
| orders | `{ fulfillmentStatus: 1, createdAt: -1, _id: -1 }` | compound | Admin order filter/overview. | Could combine with payment only after measured query patterns. |
| orders | `{ customer.email: 1, createdAt: -1 }` | compound | Admin customer purchase summary / support lookup. | PII index; access is admin-only. Not used for customer authorization. |
| payments | `{ orderId: 1 }` | unique | One payment per order and order detail join. | Required. |
| payments | `{ status: 1, createdAt: -1 }` | compound | Admin pending-verification queue. | Required for manual check workflow. |
| payments | `{ transferMemo: 1 }` | unique | Human bank statement matching. | Reference generation must handle collision/retry. |
| notification_logs | `{ eventKey: 1 }` | unique | Idempotent outbox creation. | Required. |
| notification_logs | `{ status: 1, nextAttemptAt: 1 }` | compound | Worker claim/retry. | Use bounded polling; no extra queue service initially. |
| stream_cache | `{ key: 1 }` | unique | Cache record upsert. | Use key scoped by channel/filter/page token. |
| stream_cache | `{ expiresAt: 1 }` | TTL at 0 seconds | Dispose replaceable stale cache items. | TTL timing is approximate; service still checks fetchedAt. |
| audit_logs | `{ targetType: 1, targetId: 1, createdAt: -1 }` | compound | Admin order/product history. | Append-heavy; keep bounded details. |
| audit_logs | `{ actorId: 1, createdAt: -1 }` | compound | Audit actions by Mika. | Retention/archiving policy to be set. |

## Search decision

The current shop offers category filter only; no product search control is present. Do not add Elasticsearch. Start with MongoDB text index only if product search is confirmed. For YouTube, use provider search/playlist discovery and a bounded cache; do not create Mongo text index before the video cache is large enough or query evidence requires it. A future Atlas Search option is a managed-platform decision, not an MVP dependency.
