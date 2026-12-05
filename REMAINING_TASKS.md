# Remaining FE–BE Integration Tasks

## Required before production use

- Seed the production database with approved site content, news, achievements, events, and products. The repository does not contain production seed records; fresh public CMS reads can return `CONTENT_NOT_SEEDED`, and the FE will show its empty/error state.
- Configure owner-approved bank and QR settings (`BANK_*`, `PAYMENT_QR_URL_TEMPLATE`) in the deployment secret store before accepting checkout. The BE intentionally returns 503 before creating an order when payment instructions are not configured.
- Configure Google OAuth client/callback values and verify the complete redirect/cookie flow with the registered production origins.
- Configure YouTube API key and channel ID, then verify search/filter/pagination against the real channel.
- Configure SMTP and verify notification delivery/retry through the existing admin notification endpoints; the current FE has no notification-management screen.
- Provide approved HTTPS media URLs. The BE has no upload/storage API; admin forms can accept URLs but cannot upload files.
- Decide whether to add an authoritative address catalog and delivery-fee calculation. Current checkout has free-text province/ward values, and BE does not calculate a shipping fee.
- Decide and implement an operational policy for expiring unpaid orders and releasing their reserved stock. Current BE behavior has no automatic timeout.

## Verification still needed

- Extend the isolated BE E2E smoke script for public CMS reads, member order-list reads, admin customer summaries/details, and admin product update/archive/inventory adjustment. See coverage gaps in `TEST_REPORT.md`.
- Add browser smoke coverage for account/member history, admin/CMS, and inventory flows against isolated test data. Shop → cart → guest checkout → payment report was verified locally; production/staging data remains unverified.
- Repeat that smoke test using only approved staging data after bank, OAuth, YouTube, SMTP, media, and allowed-origin configuration has been supplied.
- Review the Vite bundle-size warning for the existing 3D scene chunks; it does not fail the current build.

## API surface without a current FE workflow

- Admin notification list/retry routes have no management UI in the current FE.
- Public `GET /content/events/:id` and `GET /content/news/:id` routes are not called individually; FE detail pages use the paginated public lists.
- Product detail uses the full paginated product catalog. The standalone `GET /products/:id` route is available but not needed by that flow.
