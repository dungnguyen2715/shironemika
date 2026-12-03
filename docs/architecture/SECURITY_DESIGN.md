# Security design

Threat controls are required before production. The UI-only admin path and mock payment details are not security mechanisms or usable production credentials.

| Threat | Control |
|---|---|
| Fake user or admin role from frontend | Derive actor/role only from verified server session; admin guard on every protected controller. Bootstrap one Mika admin from a verified configured identity; no public role assignment. |
| Google OAuth CSRF/account mix-up | Authorization Code flow; cryptographically random state and nonce bound to short-lived secure cookie; verify code exchange, ID-token signature, issuer, audience, expiry, nonce and verified email. Allow only exact redirect URIs. Do not persist access token. |
| Password theft/reuse | Optional email/password only if kept in scope; bcryptjs adaptive hash (cost tuned in deployment); generic login errors, minimum length, rate limits, no plaintext/logging. No password reset route until email verification/transactional email policy is ready. |
| Session replay/theft | Short access JWT in HttpOnly, Secure, SameSite cookie; rotating opaque refresh token stored only as hash; every access request checks the referenced session record so logout/revocation takes effect immediately; narrow cookie path/domain. HTTPS. |
| CSRF and permissive CORS | Exact origin allowlist, credentials only for configured frontend; validate Origin on unsafe browser methods; SameSite cookie; CSRF token if frontend and API are cross-site. Never wildcard credentials. |
| NoSQL injection / mass assignment | DTO class validation, whitelist and forbid unknown fields; construct filter objects from validated values (never pass request query/body to Mongoose); avoid `$where` and raw operators. |
| XSS/content injection | Treat CMS/user text as text; no raw HTML rendering; encode output; sanitize any future rich text; external media URLs allow only HTTP(S) allowlisted schemes and safe hosts. |
| Brute force / abuse | Rate limits on auth, checkout and guest order access; normalized validation; bounded page size/search length; body size cap; production reverse proxy trusted configuration. |
| Price/discount tampering | Checkout request contains product ID and quantity only; re-read current active product and recompute discount and subtotal server-side. |
| Stock race / duplicate checkout | Idempotency key unique per actor/session; replica-set transaction; conditional stock decrement (`stock >= requested`); rollback order/payment if any line fails; deterministic replay response. |
| Payment spoofing | Customer action records report only; admin-only paid transition; match expected/observed amount and memo/reference; append-only audit; no trusting QR return/success URL. |
| Unauthorized order access | Member query uses authenticated user ID; guest uses high-entropy order-scoped capability with stored hash; never query by caller email alone; minimize confirmation-page PII. |
| Sensitive data leak | Response DTO excludes hashes, tokens, database IDs, internal verification references and staff notes from customer views; logs redact cookies, auth, email/address as appropriate; owner email notification contains only the operational order data. |
| Untrusted file upload | Not in current feature set. If added, require size/MIME/content checks, generated object keys, malware scan and private storage; do not accept arbitrary filesystem paths. |
| Secret leakage | `.env` ignored, `.env.example` uses placeholders, deployment secret store, key rotation; never commit OAuth client secret, Mongo URI, JWT signing key, SMTP or bank credentials. |
| Audit/data integrity | Immutable order item/address snapshots; append-only order events; admin stock/payment changes include actor and reason. Database backups and restore drill are operational prerequisites. |

## Cookie and CORS deployment notes

Use one same-site origin or a development proxy when possible. If frontend/API are split across sites, set `COOKIE_SAME_SITE=none` (which forces Secure cookies), use explicit CSRF protection and exact CORS origins. For local HTTP development, allow insecure cookies only under a development configuration and never in production. Validate trusted proxy settings so secure-cookie and client-IP logic cannot be spoofed.

## Data minimization

Keep only the guest/member name, phone, email and shipping address needed to fulfill the order. Do not store Google access/refresh tokens. Refresh-session records store a hash. Payment records store amount, memo, matched transaction reference, verification actor/time and a minimal evidence note; bank statement uploads are not implemented. Apply retention policy from `DATA_LIFECYCLE.md` once legal/operational retention is confirmed.
