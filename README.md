# Shirone Mika

This repository is organized as a small monorepo:

- `frontend/` — React, TypeScript and Vite site. Its feature pages and components live under `frontend/src/features`; shared UI, prototype fixtures, context and utilities live under `frontend/src/shared`.
- `backend/` — NestJS API with domain modules under `backend/src/modules`.
- `docs/` — prototype audit, requirements, architecture, database and API contracts, setup and test reports.

The React prototype still uses local fixture data. It has not been connected to the API yet.

## Install and run

From the repository root:

```sh
npm run install:all
npm run dev
```

The frontend starts with Vite. To run the API, first configure `backend/.env` and a local MongoDB replica set using [backend setup](docs/BACKEND_SETUP.md), then run:

```sh
npm run backend:dev
```

## Build and checks

```sh
npm run build
npm run typecheck
npm run backend:test
```

The backend end-to-end suite needs a disposable local MongoDB replica set on port `27018`:

```sh
MONGODB_TEST_URI=mongodb://127.0.0.1:27018 npm run backend:test:e2e
```

See [backend setup](docs/BACKEND_SETUP.md) and the [test report](docs/testing/TEST_REPORT.md) for configuration details and remaining integration work.
