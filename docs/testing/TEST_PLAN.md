# Backend test plan

## Goals

Verify the important business boundaries before the prototype is connected to the API: the server owns prices and inventory; transfer self-report does not settle payment; only an admin can verify; members and guests can read only their own orders; and missing payment configuration fails closed.

## Automated suites

| Suite | Command | Coverage |
|---|---|---|
| TypeScript build | `npm run build` | Strict compilation of source and unit tests. |
| Unit | `npm test` | Discount price validation; payment-gated order confirmation; fulfillment sequence; unpaid cancellation eligibility. |
| API/database e2e | `MONGODB_TEST_URI=mongodb://127.0.0.1:27018 npm run test:e2e` | Health/catalog and CORS, admin auth/product/content writes, member/guest order access, checkout totals, QR/reference, idempotency, payment report/verification and response privacy, status transitions, stock reservation/release/race, notification outbox, session logout and missing-bank fail-closed behavior. |

The e2e script requires a disposable local MongoDB replica set. It rejects non-loopback Mongo hosts, uses uniquely named databases and drops those databases in `finally` cleanup. It starts the API on a free local port. Do not point it at staging or production.

## Manual release checks requiring owner credentials

1. Google OIDC round trip, exact callback URL, state/nonce rejection, account linking and admin allowlist behavior.
2. SMTP delivery, retry, recipient and rendered order email.
3. Actual QR provider output and beneficiary/account display against an owner-confirmed bank account; verify the encoded amount/reference with a banking app before accepting money.
4. YouTube channel identity, quota, search behavior, stale-cache UX and accepted category labels.
5. Browser CORS/cookie/CSRF behavior using the actual frontend and production domain(s).
6. Product, news, achievement, event and site singleton authoring with approved live images/content.
7. Frontend integration after replacing localStorage business mutations with the API.

## Important untested operational risks

- Google/SMTP/YouTube are not called by automated tests because the project has no owner credentials.
- No reservation timeout or automated release policy exists; unpaid inventory remains reserved until an allowed cancellation.
- Shipping cost and address source remain unconfirmed and are not calculated.
- The e2e suite runs a single-node replica set, not production failover or load.
- No stress/load, backup restore, dependency audit or deployment test is included.
