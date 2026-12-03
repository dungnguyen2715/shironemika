# Seed data plan

## Production

- Do not insert prototype customers, order histories, passwords, bank details or mock payment evidence into production.
- Bootstrap the first admin through deployment configuration: exact verified Google email and/or Google subject. The app does not create an admin through public registration.
- Create the singleton site-content document and initial catalog/CMS content from owner-approved production data. The checked-in mock copy contains `.mock` contact email, placeholder art, fabricated metrics and sample events; it is not approved production content.
- Do not seed `stream_cache`; synchronize it from the configured YouTube channel.
- Require actual bank beneficiary details through secret/config management before exposing checkout. Do not fall back to the fake Vietcombank name/account or fake QR graphic.

## Development/demo

- An opt-in seed script may load the seven catalog fixtures and site/event/news/achievement content from `frontend/src/shared/data/mockShop.ts` and `frontend/src/shared/data/mockContent.ts` into a development database. Mark all records as demo and keep the connection URI development-only.
- Do not create demo orders or customer identities by default. If visual testing needs them, use an explicitly named `seed:demo-orders` command and non-routable example emails.
- Make seed operations idempotent by stable fixture identifiers and never reset an existing database implicitly.
- Never seed passwords, OAuth identity, live transfer instructions, settlement status or real customer information.

## Migration

MongoDB has no automatic relational migration plan in this design. Keep ordered, reviewed TypeScript migration scripts for production changes; each script must be idempotent, logged and have a backup/rollback strategy. For schema changes, deploy compatible readers first, backfill, then remove old fields in a later release. Do not rely on Mongoose `syncIndexes()` as a production migration; create/drop indexes deliberately and monitor impact.
