# Collections and fields

MongoDB `_id` values are ObjectIds unless stated. `createdAt` and `updatedAt` are UTC dates. The tables describe the production design; source fields confirmed in the prototype are distinguished from backend proposals in the Notes column.

## users

| Field | Type | Required | Validation / notes |
|---|---|---:|---|
| `_id` | ObjectId | yes | Mongo-generated. |
| `name` | string | yes | Trimmed, 1–120 chars. |
| `email` | string | yes | Trimmed, normalized lowercase, valid email; unique. |
| `phone` | string | no | 9–11 digits when present; checkout buyer snapshot is required separately. |
| `role` | enum string | yes | `customer` or `admin`; default `customer`; never from public DTO. |
| `googleSubject` | string | no | Unique sparse Google OIDC `sub`; not email. |
| `passwordHash` | string | no | bcrypt hash only; required for email/password signup, omitted for Google-only user. |
| `status` | enum string | yes | `active` / `disabled`; default active. |
| `createdAt`, `updatedAt` | Date | yes | Mongoose timestamps. |

## sessions

| Field | Type | Required | Validation / notes |
|---|---|---:|---|
| `userId` | ObjectId ref users | yes | Indexed. |
| `refreshTokenHash` | string | yes | Unique hash; raw refresh token only in HttpOnly cookie. |
| `expiresAt` | Date | yes | TTL cleanup; every use also checks expiry in application. |
| `revokedAt` | Date/null | no | Set on logout/rotation/reuse detection. |
| `createdAt`, `lastUsedAt` | Date | yes | UTC dates. |

## site_contents (singleton)

| Field | Type | Required | Validation / notes |
|---|---|---:|---|
| `key` | string | yes | Always `default`, unique. |
| `heroEyebrow`, `heroTagline`, `heroStatusBadge`, `aboutIntro`, `aboutLoreTitle`, `aboutLore`, `aboutGoalsTitle`, `aboutGoals`, `aboutDirection` | `{ vi: string, en: string }` | yes | Required locale strings, bounded length. |
| `heroTitle`, `heroJapaneseName` | string | yes | Bounded string. |
| `characterMeta` | embedded object | yes | `debutDate`, `birthday`, `height`, `oshiMark`, localized `fanName`, `languages`, `affiliation`. |
| `contactEmail` | string | yes | Valid email; current `.mock` address is demo only. |
| `contactNote` | localized object | yes | Bounded text. |
| `socials` | embedded object | yes | `youtube`, `x`, `facebook`, `tiktok` valid URL strings. |
| `createdAt`, `updatedAt` | Date | yes | Singleton update timestamps. |

## news / achievements / events

Shared fields: `_id`, localized fields, `publishState` enum `draft|published|archived`, `createdBy`/`updatedBy` ObjectId ref users, `createdAt`, `updatedAt`. Public APIs query `published` only. Publish state is separate from the event's historical status.

| Collection | Additional required fields | Optional fields | Validation |
|---|---|---|---|
| `news` | `date: Date`, `tag: LocalizedText`, `title: LocalizedText`, `summary: LocalizedText` | — | Nonempty locales; ISO calendar date. Prototype has no news body field, so do not invent one. |
| `achievements` | `date: Date`, `title`, `description` localized | `imageLabel`, `imageUrl` | Optional URL must be HTTP(S) or approved local path; bounded text. |
| `events` | localized `name`, `date`, localized `location`, `category` (`online|offline|festival`), `eventStatus` (`upcoming|completed`), localized `description` | `imageLabel`, `imageUrl` | Event status is not publication state. |

## products

| Field | Type | Required | Validation / notes |
|---|---|---:|---|
| `_id` | ObjectId | yes | Prototype uses string IDs; API adapts to `id` string. |
| `sku` | string | proposed | Unique normalized SKU for admin operations; not present in prototype. Make optional only until owner assigns catalog SKUs. |
| `category` | enum | yes | `albums|standee|prints|keychains`, matching `ProductCategory`. |
| `name`, `description` | LocalizedText | yes | Both `vi` and `en` required. |
| `price` | integer VND | yes | Positive safe integer. |
| `discountPrice` | integer VND | no | Positive and strictly lower than `price`; never set by checkout DTO. |
| `stock` | integer | yes | Nonnegative. Means available sellable stock after active orders reserve/decrement. |
| `images` | string array | yes | At least one URL/path; bounded count. Binary media not embedded. |
| `accentTag` | LocalizedText | no | UI badge only. |
| `dimensions` | string | no | Display value from prototype. |
| `status` | enum | yes | `active|archived`; default active. Archive instead of physical deletion. |
| `createdBy`, `updatedBy` | ObjectId ref users | yes | Admin actor. |
| `createdAt`, `updatedAt` | Date | yes | Mongoose timestamps. |

No variants or category documents are defined; current products have no size/color selector.

## orders

| Field | Type | Required | Validation / notes |
|---|---|---:|---|
| `orderNumber` | string | yes | Unique, server-generated, nonsequential/unpredictable enough for display; not authorization. |
| `userId` | ObjectId ref users | no | Registered buyer only. |
| `guestAccessHash` | string | conditional | Hash of one-order capability; never return again except in checkout response. |
| `idempotencyKey` | string | yes | Scoped to actor/session/guest and unique; prevents duplicate creation. |
| `customer` | embedded snapshot | yes | `name`, normalized `email`, `phone`. |
| `shippingAddress` | embedded snapshot | yes | `province`, `ward`, `addressDetail`, `deliveryMethod: standard`; no calculated fee. |
| `items[]` | embedded snapshot | yes | `productId`, `sku`, localized `name`, `category`, `listUnitPrice`, `unitPrice`, `discountAmount`, `quantity`, `lineTotal`. |
| `subtotal` | integer VND | yes | Sum of immutable item line totals; shipping excluded. |
| `currency` | string | yes | `VND`. |
| `fulfillmentStatus` | enum | yes | `pending|confirmed|packing|shipped|completed|cancelled`. |
| `statusHistory[]` | embedded event | yes | `from`, `to`, `actorId`, `reason`, `at`; append only. |
| `cancelledAt` | Date | no | Set when a valid admin cancellation restores stock. |
| `createdAt`, `updatedAt` | Date | yes | UTC. |

## payments

| Field | Type | Required | Validation / notes |
|---|---|---:|---|
| `orderId` | ObjectId ref orders | yes | Unique; one manual-transfer payment per MVP order. |
| `method` | enum | yes | `bank_transfer_qr`; no card/gateway. |
| `status` | enum | yes | `unpaid|pending_verification|paid`. Customer cannot set `paid`. |
| `expectedAmount` | integer VND | yes | Snapshot of order subtotal; shipping excluded. |
| `amountPaid` | integer VND | no | Entered by Mika after bank check; validate before payment goes paid. |
| `transferMemo` | string | yes | Server-generated unique reference, copied into QR/instructions. |
| `bankInstructionSnapshot` | embedded object | yes | Configured bank display name, account number/holder and QR URL; actual values are environment-managed and must be confirmed. |
| `buyerReportedAt` | Date | no | Customer statement timestamp, not proof. |
| `verifiedBy` | ObjectId ref users | no | Admin only. |
| `verifiedAt` | Date | no | Set only on paid verification. |
| `transactionReference` | string | no | Bank reference recorded by Mika. |
| `verificationNote` | string | no | Minimal discrepancy/evidence note; no arbitrary statement upload in MVP. |
| `history[]` | embedded event | yes | Status, actor, amount, reference, note, timestamp. |
| `createdAt`, `updatedAt` | Date | yes | UTC. |

## notification_logs, stream_cache, audit_logs

| Collection | Key fields | Lifecycle / validation |
|---|---|---|
| `notification_logs` | unique `eventKey`, `orderId`, `type`, `to`, `status: pending|sending|sent|failed`, `attempts`, `nextAttemptAt`, `lastErrorCode`, `sentAt` | Outbox only; no duplicated full email payload or secrets. Retry with bounded backoff. |
| `stream_cache` | `key`, `kind`, `sourceId`, provider payload fields, `fetchedAt`, `expiresAt`, `lastErrorAt` | Replaceable source cache; TTL only where safe for cache expiry, not order/payment data. |
| `audit_logs` | `actorId`, `action`, `targetType`, `targetId`, `reason`, safe `before`/`after` summary, `createdAt`, `requestId` | Append only; do not log password/token/address/payment secret. Retain by ops policy, never TTL until approved. |
