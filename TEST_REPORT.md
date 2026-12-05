# FE–BE Integration Test Report

**Date:** 2026-12-05 (Asia/Ho_Chi_Minh)
**Environment:** Local workspace. E2E used a temporary loopback MongoDB replica set and disposable databases; it did not use Atlas or real external services.

## Build and static checks

| Command | Result | Details |
|---|---|---|
| `npm run typecheck` | PASS | Frontend TypeScript and backend TypeScript checks both passed. |
| `npm run build` | PASS | FE Vite production build and BE TypeScript build both passed. Vite warns that the existing 3D-heavy bundles exceed 500 kB after minification (largest chunk about 946 kB). |
| `npm run backend:test` | PASS | 3 backend unit tests passed; 0 failed. |
| `npm --prefix backend run openapi:export` | PASS | Generated `backend/openapi.json` with 50 operations. |
| `git diff --check` | PASS | Source and staged documentation diffs were clean before their commits. |

## API end-to-end checks

Command run in this task: `MONGODB_TEST_URI=mongodb://127.0.0.1:27018 npm run backend:test:e2e`.

| Area | Result |
|---|---|
| Health, product catalog, CORS preflight including guest checkout header | PASS |
| Admin route authorization, sign-in, product/content create | PASS |
| Guest checkout, server-side discount/amount, transfer memo and QR URL, idempotent retry/conflict | PASS |
| Guest/member order access boundaries and private payment/admin notes | PASS |
| Buyer transfer report remains pending; invalid amount rejected; verified amount accepted by admin | PASS |
| Fulfillment transition validation, unpaid cancellation, stock release, dashboard/payment filtering | PASS |
| Concurrent checkout cannot oversell; committed order writes notification outbox record | PASS |
| Checkout without configured bank/QR fails closed with 503 and makes no order/payment/stock change | PASS |

The E2E runner seeds only random test records in separate temporary databases and drops those databases at teardown. It makes no requests to Google, YouTube, SMTP, or banking services.

## Coverage gaps in the current E2E script

- Public site/CMS list and detail reads, achievements/events, YouTube stream with a valid key, member order-list UI, and admin customer list/detail are not exercised end to end.
- Admin product update/archive and audited inventory-adjustment commands are connected in FE but are not currently covered by the E2E script.
- The script verifies selected BE routes directly; it does not mount the React app or assert browser-rendered records.

## UI verification limits

- The FE typechecks and builds, and the FE API service/mappers match the exercised BE DTO contracts.
- Browser smoke test through Vite proxy to the BE on port 3002: PASS for `/shop` product rendering, adding the API-backed product to cart, guest checkout, server-supplied payment instructions, and payment-submission confirmation. A disposable MongoDB fixture product and test-only bank settings were used; the order was created only in the temporary DB and removed during cleanup.
- The UI displayed the expected `CONTENT_NOT_SEEDED` message because the disposable database had no site-content fixture. No approved production/staging content was supplied, so rendering real business records remains unverified.
- The browser smoke test did not cover account/member history, admin screens, Google OAuth, YouTube, or SMTP. These and real bank QR generation remain unverified because they need additional test records or owner-approved external configuration.
- Google OAuth, YouTube stream, owner notifications, bank transfer QR generation with real details, media upload, and real delivery/address handling remain unverified because required owner-approved configuration/endpoints are absent.
- No failing build, unit, or backend E2E case is currently known. Remaining work is listed in `REMAINING_TASKS.md`.
