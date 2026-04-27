# Architecture

**Package:** `next-app-template` v0.0.1

**Stats:** 555 files · 1961 symbols · 2437 imports.

## Top-level layout

| Directory | Files | LOC |
|---|---:|---:|
| `lib/` | 254 | 27028 |
| `components/` | 145 | 19430 |
| `app/` | 123 | 12259 |
| `prisma/` | 13 | 1683 |
| `docs/` | 7 | 1449 |
| `(root)` | 6 | 272 |
| `server/` | 3 | 186 |
| `config/` | 2 | 74 |
| `scripts/` | 2 | 273 |

## Hub files (most-connected)

These files sit at the center of the import graph. Changes here tend to ripple widely.

| File | Imported by | Imports | Total |
|---|---:|---:|---:|
| [`components/admin/analytics/shared/index.ts`](../components/admin/analytics/shared/index.ts) | 13 | 0 | 13 |
| [`prisma/seeds/client.ts`](../prisma/seeds/client.ts) | 11 | 0 | 11 |
| [`components/admin/reports/columns/report.utils.ts`](../components/admin/reports/columns/report.utils.ts) | 11 | 0 | 11 |
| [`prisma/seed.ts`](../prisma/seed.ts) | 0 | 10 | 10 |
| [`components/pos/orders/components/OrderDetailsDrawer.tsx`](../components/pos/orders/components/OrderDetailsDrawer.tsx) | 1 | 9 | 10 |
| [`lib/shared/types/order.types.ts`](../lib/shared/types/order.types.ts) | 9 | 0 | 9 |
| [`components/pos/orders/components/create/steps/MenuSelectionStep.tsx`](../components/pos/orders/components/create/steps/MenuSelectionStep.tsx) | 2 | 4 | 6 |
| [`prisma/bootstrap.prod.ts`](../prisma/bootstrap.prod.ts) | 0 | 5 | 5 |
| [`lib/shared/types/session.types.ts`](../lib/shared/types/session.types.ts) | 1 | 4 | 5 |
| [`app/(admin)/admin/tenants/page.tsx`](../app/(admin)/admin/tenants/page.tsx) | 0 | 5 | 5 |

## Entrypoints (summary)

- [`app/layout.tsx`](../app/layout.tsx) — no-incoming-imports
- [`prisma/bootstrap.prod.ts`](../prisma/bootstrap.prod.ts) — no-incoming-imports
- [`prisma/seed.ts`](../prisma/seed.ts) — no-incoming-imports
- [`scripts/backfill-auth-identifiers.ts`](../scripts/backfill-auth-identifiers.ts) — no-incoming-imports
- [`server/index.ts`](../server/index.ts) — no-incoming-imports
- [`components/pos/POSHeader.tsx`](../components/pos/POSHeader.tsx) — no-incoming-imports
- [`components/admin/reports/CancelledOrdersTable.tsx`](../components/admin/reports/CancelledOrdersTable.tsx) — no-incoming-imports
- [`components/admin/reports/EmployeeTable.tsx`](../components/admin/reports/EmployeeTable.tsx) — no-incoming-imports
- [`components/admin/reports/ExpenseDetailTable.tsx`](../components/admin/reports/ExpenseDetailTable.tsx) — no-incoming-imports
- [`components/admin/reports/PaymentBreakdownTable.tsx`](../components/admin/reports/PaymentBreakdownTable.tsx) — no-incoming-imports

_See [entrypoints.md](./entrypoints.md) for full detail._

## Documentation index

- [`README.md`](../README.md) — **Next.js & HeroUI Template** — This is a template for creating applications using Next.js 14 (app directory) and HeroUI (v2).
- [`docs/multi-tenant-architecture.md`](../docs/multi-tenant-architecture.md) — **Multi-Tenant RFC POS System Architecture** — ```sql -- Core tenant table CREATE TABLE tenants ( id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name VARCHAR(255) NOT NULL, slug VARCHAR(1
- [`docs/phase-3-assessment.md`](../docs/phase-3-assessment.md) — **📊 Phase 3 Completion Assessment** — ---
- [`docs/production-bootstrap-and-railway.md`](../docs/production-bootstrap-and-railway.md) — **Production Bootstrap and Railway** — Production should use Railway Postgres with Prisma, custom JWT auth, and a one-time non-destructive bootstrap command. Supabase is not part 
- [`docs/pwa-strategy.md`](../docs/pwa-strategy.md) — **PWA Strategy — RFC POS** — This document captures the multi-phase plan for turning RFC POS into a Progressive Web App. Phase 1 and 2A are implemented. Phase 2B and 2C 
- [`docs/receipt-and-kot-printing.md`](../docs/receipt-and-kot-printing.md) — **🧾 Receipt & KOT Printing** — Add bill receipt printing and KOT (Kitchen Order Ticket) generation to the POS system. The application owns all formatting — printers are ou
- [`docs/flags/TIMEZONE_AUDIT.md`](../docs/flags/TIMEZONE_AUDIT.md) — **Timezone Guide & Audit — RFC POS** — **Last updated:** 2026-03-21 **Context:** Next.js server on Railway (Virginia, US East), PostgreSQL on Railway, operations in Pakistan (UTC+
- [`docs/flags/inventory-order-concurrency.md`](../docs/flags/inventory-order-concurrency.md) — **Red Flags: Inventory, Orders & Concurrency** — Audit of the order-to-stock pipeline, product management, and concurrency safety across the system.
