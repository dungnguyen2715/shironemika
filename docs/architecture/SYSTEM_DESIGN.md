# System design

## Chosen shape

**Proposed:** one React SPA, one NestJS modular monolith, one MongoDB replica set. NestJS owns identity, catalog prices, stock, orders, payment verification, public content and protected admin writes. React owns presentation, theme/language preference and the temporary cart. Google, YouTube, an email relay and a QR-image provider are external systems; only Google and YouTube are confirmed integrations, while bank and email credentials remain unconfigured.

```mermaid
flowchart LR
  U[Guest / Customer / Mika] --> FE[React + Vite SPA]
  FE -->|REST /api/v1 + secure cookies| API[NestJS modular monolith]
  API --> DB[(MongoDB replica set\nusers, sessions, products, orders, payments, content, cache, logs)]
  API -. OAuth authorization .-> G[Google OIDC]
  API -. read-only, cached .-> Y[YouTube Data API]
  API -. order notification .-> E[SMTP / email provider]
  API -. configured transfer instructions .-> B[Bank QR image provider]
```

## Architecture decision record

| Concern | Options considered | Decision | Reason and effect |
|---|---|---|---|
| Service shape | Modular monolith; microservices | Modular monolith | Current project is one brand, one store and one admin. A single deployable unit is easier to run and keeps order/stock/payment writes transactional. Module boundaries keep later extraction possible. Microservices would add deployment, monitoring and cross-service consistency cost without a source-backed need. |
| MongoDB integration | Native Node driver; Mongoose; SQL/ORM | Mongoose through `@nestjs/mongoose` | Models, validation, indexes and Nest model injection fit this document-oriented data. It is maintained in the Nest ecosystem. Avoid duplicating a relational ORM mapping on these snapshots/content documents. |
| Cart persistence | Mongo cart; browser-only cart | Browser-only until checkout | This exactly matches the prototype; no cross-device cart behavior is evidenced. Submit IDs and quantities, then recompute server-side. |
| Content | hardcoded client fixture; one generic CMS framework; small domain documents | Site singleton plus News/Achievement/Event collections | Matches the actual admin forms and public pages. Do not add page-builder or media-asset service. |
| Stream | browser YouTube calls; backend on every view; cache | Backend read-only adapter and Mongo cache | Hides API key, controls quota, gives common shape and last-success fallback. No stream admin interface. |
| Payment | gateway; bank QR with manual check; automatic reconciliation | Configured bank transfer and manual verification | Only this payment method is in the brief. No bank API is confirmed; QR instructions do not prove payment. |
| Transactions | several independent writes; compensating writes; Mongo transaction | transaction for order + payment + stock | Prevents order/stock/payment partial commit and oversell. Production/local DB must be a replica set or compatible managed cluster. |
| Identity | demo/local state; Google OAuth; password; both | Google OAuth plus email/password as supported by current account form | Google is explicitly desired; password field and register tab exist. Both use one backend session/role model. Google credentials/tokens are not saved as provider API access tokens. |

## System ownership and data flow

- React calls only the versioned API for business data. It never determines role, price, discount, order status, payment verification or stock authority.
- NestJS is the source of truth for users, product visibility/price/stock, submitted orders, snapshots, payment records, CMS state and API authorization.
- YouTube remains the source of truth for channel/video metadata. MongoDB cache includes fetched timestamp and may fall back to last known data on provider outage.
- Bank ledger remains authoritative for settlement; Mika records the manual verification result in the API. No customer confirmation or success-page view changes `paid`.
- SMTP is a delivery mechanism, not a data store. An outbox record makes failed notifications visible and retryable.

## Run and scale shape

Deploy the SPA and API behind HTTPS. For production, use Atlas or another supported MongoDB replica set because checkout transactions require replica-set transaction support. Keep one API process initially; later scale stateless API replicas and use shared MongoDB sessions/cache. No Redis, search engine, worker fleet or microservice is required for the MVP. YouTube refresh and notification outbox can begin as a small in-process scheduled worker; if multiple API replicas are deployed, use a Mongo lease/claim query or a dedicated worker so jobs are not duplicated.

**Unknown:** host, availability target, recovery point/time, backup owner, domain, staging/production split, allowed frontend origins and expected traffic. The production owner must set these before launch.
