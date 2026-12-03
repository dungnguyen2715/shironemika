# Backend setup and handoff

## What is implemented

The separate `backend/` project is a NestJS modular monolith using Mongoose. It implements versioned auth, public content, products, checkout/orders, manual payment verification, owner email outbox, read-only YouTube cache, protected admin operations, health checks and Swagger. Data contracts and business rules are in [`api/API_DESIGN.md`](api/API_DESIGN.md), [`analysis/BUSINESS_RULES.md`](analysis/BUSINESS_RULES.md) and [`architecture/SECURITY_DESIGN.md`](architecture/SECURITY_DESIGN.md).

The React prototype remains local-storage driven. This backend does not yet connect the React pages to live API data. Follow [`api/FRONTEND_API_MAPPING.md`](api/FRONTEND_API_MAPPING.md) for that integration.

## Local prerequisites

- Node.js 20.19 or later and npm (required by the installed Mongoose 9 package).
- MongoDB running as a replica set. MongoDB transactions need replica-set support; the checked-out configuration uses a single local replica member for development. See the [Mongoose transaction guide](https://mongoosejs.com/docs/transactions.html).
- Google OAuth web client, SMTP credentials, bank/QR details, and YouTube credentials only for the corresponding external integrations.

Example local replica set (in a dedicated development directory):

```sh
mkdir -p /tmp/shironemika-mongo
mongod --replSet rs0 --bind_ip 127.0.0.1 --port 27017 --dbpath /tmp/shironemika-mongo --nounixsocket
```

In another terminal, initialize it once:

```sh
mongosh "mongodb://127.0.0.1:27017/admin" --eval 'rs.initiate({_id:"rs0",members:[{_id:0,host:"127.0.0.1:27017"}]})'
```

Wait for the node to become primary, then set `MONGODB_URI=mongodb://127.0.0.1:27017/shironemika?replicaSet=rs0` in `backend/.env`.

## Configure and run

From the repository root:

```sh
cp backend/.env.example backend/.env
```

Change the placeholder `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` to different random values of at least 32 characters. For example, use `openssl rand -base64 48` twice. The example file is safe to commit; `.env` is ignored by Git.

Minimum local development setup:

1. Set `MONGODB_URI` to the replica-set URL above.
2. Configure `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and the exact registered callback `http://localhost:3001/api/v1/auth/google/callback` for Google sign-in.
3. Put Mika’s verified Google email in `ADMIN_EMAILS` to grant the first admin role at sign-in. Public registration only creates customers.
4. Set `FRONTEND_ORIGINS` to the exact frontend origin and keep `COOKIE_SECURE=false` only for local HTTP development. `COOKIE_SAME_SITE=lax` works for same-site deployment; use `none` only for cross-site HTTPS frontend/API hosting.
5. Leave bank variables blank until the real beneficiary and QR provider are confirmed. All five bank variables are required; `PAYMENT_QR_URL_TEMPLATE` must be HTTPS and include `{amount}` and `{memo}`. The API returns `503 PAYMENT_NOT_CONFIGURED` before writing an order or reserving stock when these values are missing.
6. Set `MIKA_NOTIFICATION_EMAIL` and SMTP values to enable the retryable order email outbox. Without SMTP, orders still commit and notification records stay pending.
7. Set `YOUTUBE_API_KEY` and `YOUTUBE_CHANNEL_ID` to enable live read-only Stream data. Without them, the endpoint returns cached data as stale when available or `503` when empty.

Then:

```sh
cd backend
npm install
npm run build
npm start
```

The API base is `http://localhost:3001/api/v1`. Health endpoints are `/health/live` and `/health/ready`. Swagger is at `/docs`; it is enabled in development by default and can be disabled with `SWAGGER_ENABLED=false`. Production defaults Swagger off.

Nest’s Mongoose integration follows the [NestJS database guide](https://docs.nestjs.com/techniques/database). Production must use a supported replica set, HTTPS, exact CORS origins, secure cookies, managed secrets and a reviewed backup/restore process.

## Initial data

There is no production data importer or demo seed command. A new database has no site-content singleton or catalog entries. Use the admin content/product APIs to create owner-approved content after signing in as an allowlisted admin. Prototype fixture data includes fabricated contact details, events and images and must not be treated as approved production copy. No demo customers, orders, bank details or settlement evidence are seeded.

## Testing

Unit tests cover discount pricing and fulfillment transitions:

```sh
npm test
```

The e2e script expects a local Mongo replica set on port `27018` by default. It only accepts loopback `MONGODB_TEST_URI`, creates uniquely named throwaway databases and drops each database during cleanup:

```sh
MONGODB_TEST_URI=mongodb://127.0.0.1:27018 npm run test:e2e
```

Run it only with a disposable local replica set. It starts a local API process and exercises checkout, order scoping, payments and stock updates. The current test cases and results are in [`testing/TEST_PLAN.md`](testing/TEST_PLAN.md) and [`testing/TEST_REPORT.md`](testing/TEST_REPORT.md).

## Confirm before production

- Bank name/BIN/account beneficiary, approved HTTPS QR provider/template, and how long unpaid stock may be reserved.
- Google OAuth project credentials, allowed callback and owner/admin email allowlist.
- Mika’s notification email, SMTP sender and delivery policy.
- YouTube channel ID, API key/quota and confirmed category taxonomy.
- Address/province/ward source and any future shipping fee rules. The current prototype only contains a mock address list and does not calculate delivery fees.
- Approved production site/news/event/product content and image hosting. Upload management is not implemented.
- Deployment URL/origins, HTTPS and database backup/restore procedure.

After configuration, connect the React UI using the mapping document. Its local mock login, localStorage product/order mutations and public admin route must not remain the production data path.
