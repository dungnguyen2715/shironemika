# Backend architecture

## Runtime and layers

NestJS TypeScript API, modular monolith, URI prefix `/api/v1`, MongoDB via Mongoose. Each module keeps controllers transport-focused, services responsible for business rules, and injected Mongoose models as data access. Keep DTOs separate from persistence schemas and response DTOs. Use feature-level providers rather than a generic repository abstraction for every model.

Request path:

1. Express platform setup: Helmet, CORS allowlist, request ID, cookie parser and JSON size limit.
2. Global validation pipe: transform, whitelist and reject unknown fields.
3. Authentication guard validates access JWT from HttpOnly cookie (and optionally bearer for non-browser tools); role guard protects admin routes.
4. Controller parses validated DTO and calls a use-case service.
5. Service checks ownership and domain rules, reads/writes Mongoose documents and emits audit/outbox records.
6. Response mapper returns a safe API DTO; global exception filter emits the standard error envelope.

## Component diagram

```mermaid
flowchart TB
  subgraph HTTP[NestJS HTTP layer]
    MW[Helmet / CORS / request ID]
    VAL[Validation pipe]
    AUTH[JWT access guard]
    ROLE[Admin role guard]
    C[Controllers]
    ERR[Exception filter]
  end
  subgraph APP[Application / domain layer]
    AS[Auth service]
    CS[Content service]
    SS[Stream service]
    PS[Product service]
    OS[Order service]
    PAY[Payment service]
    NS[Notification outbox service]
  end
  subgraph DATA[Persistence adapters]
    MM[Mongoose models]
    DB[(MongoDB replica set)]
  end
  EXT[Google / YouTube / SMTP / QR image endpoint]
  MW --> VAL --> AUTH --> ROLE --> C
  C --> AS & CS & SS & PS & OS & PAY
  AS & CS & SS & PS & OS & PAY --> MM --> DB
  OS --> NS
  AS -. token exchange .-> EXT
  SS -. read/cache .-> EXT
  NS -. deliver .-> EXT
  C --> ERR
```

## Cross-cutting policy

- DTOs accept only documented fields. `price`, `discountPrice`, `stock`, `total`, `paymentStatus`, `orderStatus`, `role`, and `userId` are never accepted on customer checkout/account writes.
- Controllers return a DTO, not a Mongoose object. Schema `toJSON` transforms also remove password and token hashes as defense in depth.
- Services use explicit Mongoose sessions for checkout and cancellation stock release. No parallel operations inside one transaction.
- Password hashing, OAuth verification and refresh rotation belong to Auth. Order and Payment modules expose services to one another only through narrow methods.
- `AdminModule` is a composition/route boundary, not a second source of business rules. It delegates to existing product/content/order/payment services.
- The single admin identity is created/promoted only by a configured, verified email and/or Google subject. No admin creation API is exposed.

## API operations

Controllers are grouped by resource. Public read endpoints remain unauthenticated. Admin endpoints are always guarded. Customer order history uses the session subject in server query. Guest order capability is a separate scope and does not authenticate a user generally.

## Observability and resilience

JSON logs include request ID, route template, status, elapsed time and safe actor ID. Do not log passwords, cookies, authorization headers, guest capabilities, Google codes, bank evidence contents or full address by default. Health endpoint reports process and database readiness without exposing connection data. Provider failures map to explicit service-unavailable responses or a marked stale YouTube cache. Email failure does not roll back a committed order; it creates a retryable notification record.
