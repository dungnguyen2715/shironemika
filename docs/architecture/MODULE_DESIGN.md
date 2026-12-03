# NestJS module design

| Module | Responsibility | Controllers / services | Collections | Dependencies |
|---|---|---|---|---|
| App / Config | Configuration, database, global pipes/filters/guards, health, Swagger | `HealthController` | none | Config, Mongoose, Common |
| Common | Auth decorators, guards, error envelope, logging/interceptors, shared DTO helpers | cross-cutting providers | none | Config |
| Auth | Google OIDC, email/password, access/refresh sessions, logout, current user | `AuthController`, `AuthService`, `SessionService` | users, sessions | Users, JWT, Google Auth Library |
| Users | Customer profile, safe customer/admin directory views and configured bootstrap identity | `UsersController`, `UsersService` | users, orders | Auth, Orders (read service) |
| Content | Public site singleton, news, achievements, events; protected content editing | `ContentController`, `ContentService` | site_contents, news, achievements, events | Auth guard |
| Stream | YouTube Data API client, query mapping, cache and freshness/fallback | `StreamController`, `StreamService`, provider adapter | stream_cache | Config; no admin dependency |
| Products | Public catalog/detail and admin CRUD/archive/stock adjustments | `ProductsController`, `ProductsService` | products | Auth / Admin guard |
| Orders | Checkout validation, idempotency, snapshots, inventory transaction, own/guest/admin order reads and lifecycle | `OrdersController`, `OrdersService` | orders, products, payments, notification_logs | Products, Payments, Notifications |
| Payments | Payment instruction builder; buyer transfer self-report; manual admin verification | `PaymentsController`, `PaymentsService` | payments, orders | Auth, Config |
| Notifications | Order email outbox, provider transport, failure/retry bookkeeping | `NotificationsService`, worker/processor | notification_logs | Config, SMTP adapter |
| Admin | Route composition/authorization boundary for Mika's dashboard | No independent domain controller required where feature controllers are clearer | none | Users, Content, Products, Orders, Payments |

## Intentionally omitted modules

- No Cart module/collection: the prototype cart is local and only checkout needs server validation.
- No Category module: four categories are a fixed product enum in the brief.
- No Inventory collection: a single stock count belongs on a product; transactional `$inc` and adjustment log prevent negative stock.
- No Discounts module: only one product-level discount price is evidenced; no voucher or promotion rules exist.
- No Uploads/MediaAssets: no upload action or storage service exists; CMS takes URL/static asset references.
- No payment gateway module or bank webhook: none is selected or authorized by the brief.

## Dependency direction

HTTP controllers depend on application services. Domain services may use model providers and narrow exported provider methods. Products does not import Orders. Orders owns the checkout transaction and updates Product stock through the model within that transaction; it creates Payment and notification records in the same transaction. Notifications performs delivery after commit. Auth issues identity, but content and products do not depend on OAuth provider internals.
