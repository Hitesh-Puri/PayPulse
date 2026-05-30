# PayPulse - Merchant Payments Console

A merchant-facing payments analytics and transaction console, built as a **single-spa micro-frontend** system with a **NestJS BFF**. It demonstrates clean component architecture, robust API-integration patterns, a reusable design system, performance optimizations, observability, and i18n on a realistic fintech use case.

## Architecture

```
root-config (single-spa)  ->  orchestrates MFEs by route
  /dashboard     -> mfe-dashboard     (KPIs + charts)
  /transactions  -> mfe-transactions  (virtualized, real-time feed)
  /payouts       -> mfe-payouts       (settlement + retry)
  /statement     -> mfe-statement     (Next.js SSR statement)

apps/bff (NestJS)         ->  aggregates/normalizes payment-provider data,
                              cursor pagination, caching, retry/circuit-breaker

packages/
  ui-kit         design system + Storybook (presentation)
  api-client     typed fetch + React Query hooks (API layer)
  i18n           locales (en/ja/hi) + Intl money/date formatters
  observability  Sentry init + perf helpers
  config         shared eslint/tsconfig presets
```

Separation of concerns is physical: **presentation** (`ui-kit`), **business logic** (MFE hooks), and **API layer** (`api-client` + `bff`) live in separate packages.

## Prerequisites

- Node >= 20
- pnpm 9+ (via Corepack `corepack enable` or `npm i -g pnpm`)

## Getting started

```bash
pnpm install

# Run the BFF (port 4000)
pnpm --filter @paypulse/bff dev

# Run all MFEs + root-config in parallel
pnpm dev

# Storybook for the design system
pnpm storybook
```

Then open the root-config shell at http://localhost:9000.

### Ports

| Service          | Port |
| ---------------- | ---- |
| bff              | 4000 |
| root-config      | 9000 |
| mfe-dashboard    | 9001 |
| mfe-transactions | 9002 |
| mfe-payouts      | 9003 |
| mfe-statement    | 3001 |
| Storybook        | 6006 |

## Docker

```bash
docker compose up --build
```

## CI/CD

GitHub Actions (`.github/workflows/ci.yml`): install -> lint -> typecheck -> build, then per-app Docker image builds on `main`.

## Scripts

| Command           | Description                          |
| ----------------- | ------------------------------------ |
| `pnpm dev`        | Run all apps in parallel (Turborepo) |
| `pnpm build`      | Build all packages/apps              |
| `pnpm lint`       | Lint all workspaces                  |
| `pnpm typecheck`  | Type-check all workspaces            |
| `pnpm storybook`  | Launch the design-system Storybook   |

> Note: Automated testing (Jest / RTL) is intentionally deferred for this iteration and can be layered in without architectural changes.
