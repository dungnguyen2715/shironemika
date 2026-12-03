# Data lifecycle and retention

| Data | Update/delete policy | Expiry / archive |
|---|---|---|
| Users | Disable account rather than erase when linked to orders; correct profile fields through authenticated flow. | No TTL. Retention subject to confirmed privacy/legal policy. |
| Sessions | Rotate refresh hash on use; revoke on logout/reuse/disable. | TTL on `expiresAt` for cleanup; auth checks expiry in code. |
| Products | Archive when removed from public catalog; preserve referenced ID, SKU and snapshots on historical orders. | No TTL. Hard delete only for an unreferenced mistaken draft through controlled maintenance. |
| Orders and payments | Immutable order snapshots and append-only status/payment history; corrections are new audit events. | Never TTL. Retain with backups per approved policy. |
| Events/news/achievements/site content | Archive or unpublish; preserve editor/updated timestamps. | No TTL; keep ability to republish. |
| Inventory/audit | Append adjustment and status/verification audit rows; no destructive in-app edits. | No TTL until retention and export/archival policy is approved. |
| Notification outbox | Keep attempt state and safe error code; redact provider response. | Operational retention target proposed at 90 days after delivered; confirm before production. Not required to delete orders. |
| YouTube cache | Replace with newer source data; store fetched timestamp and bounded cache. | TTL target 24 hours as backstop; endpoint uses 15-minute freshness target (Proposed/configurable). Cache can be rebuilt from YouTube. |
| Bank payment instructions | Snapshot only bank display data and memo needed to show the order; never store bank API credentials. | Kept with payment/order history; do not TTL. |
| Guest access capability | Store hash only; rotate/revoke when guest access is changed. | Expiry policy proposed but unknown; choose alongside unpaid-order expiry. |
| Static images | Source-controlled files or approved external URLs. | Not in MongoDB. Replace files via deployment until an upload workflow is approved. |

MongoDB TTL deletion is asynchronous and intended only for sessions/cache/outbox housekeeping, never as an order retention mechanism. Set backups and restore targets from an operating agreement; project brief leaves these Unknown. Before enabling production, document who controls backup credentials, where encrypted backups live, restore frequency, and retention duration.
