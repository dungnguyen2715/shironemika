# Shirone Mika API

NestJS REST API for the Shirone Mika site and merch workflow. This is a separate service from the existing React prototype; the prototype still uses local mock data until the frontend integration plan in [`docs/api/FRONTEND_API_MAPPING.md`](../docs/api/FRONTEND_API_MAPPING.md) is implemented.

## Start locally

1. Use Node.js 20.19 or later and run MongoDB as a replica set. Checkout and cancellation use transactions; see [`docs/BACKEND_SETUP.md`](../docs/BACKEND_SETUP.md).
2. Copy `.env.example` to `.env`, generate distinct JWT secrets, and configure the Google client/admin email if you need sign-in.
3. Install and run:

   ```sh
   npm install
   npm run build
   npm start
   ```

The API listens on `http://localhost:3001/api/v1`. Swagger is at `/docs` when `SWAGGER_ENABLED=true`.

Checkout stays disabled until real bank name, BIN, account number/name and an HTTPS QR URL template are configured. Do not copy the prototype’s mock beneficiary values.

## Verification

```sh
npm test
MONGODB_TEST_URI=mongodb://127.0.0.1:27018 npm run test:e2e
```

The e2e script creates and drops uniquely named test databases on loopback only. See [`docs/testing/TEST_PLAN.md`](../docs/testing/TEST_PLAN.md) and [`docs/testing/TEST_REPORT.md`](../docs/testing/TEST_REPORT.md).
