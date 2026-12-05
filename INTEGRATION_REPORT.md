# FE–BE Integration Report

**Date:** 2026-12-05 (Asia/Ho_Chi_Minh)
**Scope:** `frontend/` and `backend/` in this workspace.

## Result

The existing FE screens now call the existing BE APIs for public CMS/catalog/stream data, account and order flows, checkout/payment reporting, and admin operations. API and data-shape mismatches are handled in `frontend/src/shared/api/` rather than spread through components. The BE API passed isolated end-to-end tests using a temporary local MongoDB replica set.

This report does not mark the integration fully complete against production: the database has no approved production seed content, external credentials are not configured for verification, and the FE has not been browser-tested against approved real/staging data. Those are recorded in `REMAINING_TASKS.md`.

## What changed

- Added an environment-based FE API client with JSON envelopes, typed error status/code/request IDs, a 15-second request timeout, cookie credentials, refresh coalescing, and paginated list helpers.
- Connected site content, news, achievements, events, products, stream, account auth, member/guest orders, checkout, transfer reporting, admin overview, content/product CRUD, inventory adjustments, order fulfillment/payment verification, and admin customer summaries.
- Added response mappers for event state, nullable product/content fields, stream items, nested order/address/payment DTOs, and member/guest customer summaries.
- Replaced local demo authentication and persisted business records with backend calls. Browser storage is now used only for theme, language, cart state, and a guest order ID pointer; auth tokens and guest capability keys are not persisted there.
- Added request loading, retry/error, success, and empty feedback in public/admin screens. The product/event detail views read the API-backed paginated context lists.
- Changed checkout to use server prices, stock reservation, order/payment instructions, idempotency, and transfer reporting. Removed the generated demo QR and hardcoded bank details. Checkout now accepts province/ward as text because the BE has no authoritative address catalog.
- Replaced unrestricted stock/payment actions with the BE's audited inventory and payment verification commands. Status updates collect a reason and payment verification collects amount, reference, and note.
- Added `isGuest` to the BE order response DTO and use YouTube's returned `customUrl` for the channel handle. No database schema was changed.
- Regenerated `backend/openapi.json`; it contains 50 operations.

## Main files changed

- API layer: `frontend/src/shared/api/client.ts`, `auth.ts`, `admin.ts`, `content.ts`, `orders.ts`, `products.ts`, `stream.ts`, and new `mappers.ts`.
- Shared state and models: `frontend/src/shared/context/AppContext.tsx`, `frontend/src/shared/types/index.ts`.
- Screens: home, about, account, admin, checkout, events, shop, and stream under `frontend/src/features/`.
- API presentation: `frontend/src/app/App.tsx`, `frontend/src/shared/components/ArtPlaceholders.tsx`.
- BE response adjustments: `backend/src/modules/orders/orders.service.ts`, `backend/src/modules/stream/stream.service.ts`.
- Configuration examples: `frontend/.env.example` and the existing `backend/.env.example` documents local defaults and optional service config. Live secrets were not added.

## APIs connected

- Public: `GET /content/site`, `/content/news`, `/content/achievements`, `/content/events`, `GET /products`, and `GET /stream`.
- Account: register, login, current session, refresh, logout, Google OAuth redirect, and member order history.
- Commerce: checkout, owned order detail, and payment-submission report.
- Admin: overview, orders/status/payment verification, customer summaries/details, CMS content, products, and inventory adjustments.

See `API_MAPPING.md` for per-screen mapping, response conversions, and endpoints that do not have a corresponding FE screen.

## Verification and known limits

- FE and BE typecheck, production build, and backend unit tests passed in this run.
- Backend E2E passed against isolated loopback MongoDB databases; tests used temporary fixture records and removed them afterward. See `TEST_REPORT.md`.
- The live Atlas database was not read or modified for this integration. No database schema migration or production seed was applied.
- Fresh databases need owner-approved content/products. Payment checkout intentionally fails closed until real bank/QR settings are configured.
- Google OAuth, YouTube, SMTP, real bank QR, media upload, and address lookup are not live-verified because those services/configuration are unavailable.
- Vite emits a chunk-size warning for the existing 3D-heavy frontend bundle; build still succeeds.
