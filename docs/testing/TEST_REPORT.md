# Backend test report

**Date:** 2026-12-03
**Scope:** New `backend/` service and the requested transactional checkout/security behavior. The React prototype was audited but not changed.

## Results

- `npm test` — passed: 3 unit tests, 0 failures; strict TypeScript build completed.
- `npm run typecheck` — passed.
- `npm run test:e2e` — passed against a temporary MongoDB single-node replica set on `127.0.0.1:27018`.
- JavaScript syntax check for `scripts/e2e-smoke.mjs` — passed.

The e2e run verified public catalog and health routes, guest-header CORS preflight, blocked unauthenticated admin access, login and registration, admin product/content writes, guest-order capability scoping, signed-in user isolation, server-calculated discounted checkout amount, transfer memo/QR parameters, idempotent replay and conflicting replay, buyer report remaining `pending_verification`, customer DTOs omitting staff notes and bank references, mismatched manual verification rejection, correct admin payment settlement, invalid status jump rejection, confirmation after payment, unpaid cancellation with stock return, dashboard paid subtotal, payment filtering, notification outbox writes, immediate access-token invalidation after logout, and competing checkouts not overselling inventory. A second configuration with bank details removed returned `503` and left stock/orders/payments unchanged.

The test harness uses isolated throwaway database names and removes those databases on completion. No real bank, email or Google service was called.

## Fixes made during verification

- Replaced numeric validators on text fields with string-length validators.
- Declared the nullable session timestamp explicitly for Mongoose schema construction.
- Converted hydrated product/content writes and payment/order transaction results to plain response DTOs so Mongoose internals cannot leak into JSON serialization.
- Made session revocation effective immediately in the access-token guard.
- Aligned credentialed CORS and cookie policy with guest checkout and cross-site deployment settings.
- Removed duplicate index declarations and deprecated Mongoose `new: true` options.

## Remaining verification

Owner credentials and approved configuration are still needed for Google OAuth, SMTP and YouTube checks. Real QR details/provider, production browser origins, unpaid-order expiration, and deployment/restore testing remain release tasks. The frontend is not yet connected to these endpoints.
