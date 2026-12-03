# API error handling

## Error envelope

All errors use:

    {
      "error": {
        "code": "INSUFFICIENT_STOCK",
        "message": "One or more items are no longer available in the requested quantity.",
        "details": [{"field": "items.0.quantity", "code": "stock_changed"}],
        "requestId": "..."
      }
    }

`message` is safe for display or localization; `code` is stable for UI behavior. Do not return stack traces, Mongo error strings, secrets or documents.

## Expected codes

| HTTP | Code | Frontend handling |
|---:|---|---|
| 400 | `VALIDATION_FAILED` | Show field-specific validation; preserve form values. |
| 400 | `INVALID_QUERY` | Reset invalid filter or show a simple retry message. |
| 401 | `AUTH_REQUIRED` / `INVALID_CREDENTIALS` | Sign in or show a generic credential error. |
| 403 | `FORBIDDEN` / `CSRF_FAILED` | Stop mutation; do not retry automatically. |
| 404 | `NOT_FOUND` | Render existing not-found state. For foreign orders, avoid confirming existence. |
| 409 | `INSUFFICIENT_STOCK` | Refresh product/cart and ask customer to adjust. |
| 409 | `IDEMPOTENCY_CONFLICT` | Fetch result from original attempt; never create a second order. |
| 409 | `INVALID_STATUS_TRANSITION` | Refresh admin view and display current state. |
| 409 | `PAYMENT_AMOUNT_MISMATCH` | Keep pending and require Mika to recheck. |
| 429 | `RATE_LIMITED` | Respect `Retry-After`; do not repeat checkout/auth rapidly. |
| 503 | `PAYMENT_NOT_CONFIGURED` | Do not present a QR or claim checkout can complete; show support message. |
| 503 | `YOUTUBE_UNAVAILABLE` | Show cached/stale content if returned, otherwise retry state. |
| 500 | `INTERNAL_ERROR` | Show request ID and safe retry guidance; no duplicate write without same idempotency key. |

Validation errors should be deterministic and bounded. The React API layer should accept both JSON and bodyless success responses for future compatibility and must handle network timeout after an order write by retrying with the same `Idempotency-Key`. Current API routes return JSON.
