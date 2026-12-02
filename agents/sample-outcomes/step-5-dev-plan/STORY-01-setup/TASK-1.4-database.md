# TASK-1.4 Backend: prepare PostgreSQL with the Drizzle schema, the first migrations with their CHECK constraints, the transaction runner, the Testcontainers harness and a development seed

[EPIC-1 Café point of sale](../index.md) › STORY-1 Setup › TASK-1.4

> As the development team, I want that the monorepo to be scaffolded with its domain model, contracts, database, sign-in and both client shells in place, with every quality gate green, so that each feature story can be built test first, from the inside out.

- Requirement: none
- Use case: none · Endpoints: none
- Previous: [TASK-1.3](../STORY-01-setup/TASK-1.3-contracts.md) · Next: [TASK-1.5](../STORY-01-setup/TASK-1.5-backend-cross-cutting.md)

## Sub-tasks

- [ ] [SUB-1.4.1](#sub-141-write-the-catalogue-drizzle-schema) Write the catalogue Drizzle schema
- [ ] [SUB-1.4.2](#sub-142-write-the-sales-drizzle-schema) Write the sales Drizzle schema
- [ ] [SUB-1.4.3](#sub-143-write-the-sessions-drizzle-schema) Write the sessions Drizzle schema
- [ ] [SUB-1.4.4](#sub-144-generate-the-first-migration) Generate the first migration
- [ ] [SUB-1.4.5](#sub-145-add-the-constraints-migration) Add the constraints migration
- [ ] [SUB-1.4.6](#sub-146-implement-drizzletransactionrunner) Implement DrizzleTransactionRunner
- [ ] [SUB-1.4.7](#sub-147-create-the-integration-test-harness) Create the integration test harness
- [ ] [SUB-1.4.8](#sub-148-add-the-development-seed) Add the development seed

---

## SUB-1.4.1 Write the catalogue Drizzle schema

**What to do**

In `apps/api/src/domains/catalogue/adapters/persistence/schema.ts` define the tables `categories` (id uuid primary key, name text, created_at and updated_at timestamptz) and `skus` (id uuid primary key, code text unique, name text, selling_price bigint in mode `number`, barcode text nullable, category_id uuid nullable referencing `categories.id`, active boolean default true, created_at, updated_at), with an index on `category_id`. Expression and partial indexes (`lower(name)`, unique barcode where not null) and the CHECK constraints come in SUB-1.4.5, because the schema DSL cannot express them all. Schema types stay in this folder (CONV-004).

- **Refs:** EPIC-1 › STORY-1 › TASK-1.4 · categories, skus, ENT-001, ENT-002, ADR-006, ADR-007, CONV-004
- **Where:** `apps/api/src/domains/catalogue/adapters/persistence/schema.ts`
- **Done when:** the build passes with the schema exported, and the build, lint and tests still pass
- **Commit:** `SUB-1.4.1: Write the catalogue Drizzle schema`

---

## SUB-1.4.2 Write the sales Drizzle schema

**What to do**

In `apps/api/src/domains/sales/adapters/persistence/schema.ts` define the sequence `sale_number_seq` (ADR-020) and the tables `sales` (id, sale_number bigint unique from the sequence, status, subtotal, discount_kind, discount_value, discount_amount default 0, total, started_at, paid_at, cancelled_at), `sale_lines` (id, sale_id referencing `sales.id` on delete restrict, position, sku_id referencing `skus.id`, sku_code, sku_name, category_name nullable, unit_price, quantity integer, discount_kind, discount_value, discount_amount default 0, line_total, net_amount nullable) with unique `(sale_id, position)` and an index on `sku_id`, and `payments` (id, sale_id unique on delete restrict, method, amount_paid, amount_tendered, change_amount, recorded_at) with an index on `method`. Amounts are bigint in mode `number` (ADR-007); times are timestamptz (ADR-016).

- **Refs:** EPIC-1 › STORY-1 › TASK-1.4 · sales, sale_lines, payments, ENT-003, ENT-004, ENT-005, ADR-007, ADR-016, ADR-020
- **Where:** `apps/api/src/domains/sales/adapters/persistence/schema.ts`
- **Done when:** the build passes with the schema exported, and the build, lint and tests still pass
- **Commit:** `SUB-1.4.2: Write the sales Drizzle schema`

---

## SUB-1.4.3 Write the sessions Drizzle schema

**What to do**

In `apps/api/src/session/adapters/persistence/schema.ts` define the `sessions` table owned by the session adapter, outside the domain data model (ADR-013): token_hash text primary key, created_at, last_seen_at and expires_at timestamptz. It holds no password and no plain token.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.4 · ADR-012, ADR-013
- **Where:** `apps/api/src/session/adapters/persistence/schema.ts`
- **Done when:** the build passes with the schema exported, and the build, lint and tests still pass
- **Commit:** `SUB-1.4.3: Write the sessions Drizzle schema`

---

## SUB-1.4.4 Generate the first migration

**What to do**

Create `apps/api/drizzle.config.ts` (dialect postgresql, the three schema files, output `apps/api/migrations`, credentials from `DATABASE_URL`) and add the scripts `db:generate` (`drizzle-kit generate`) and `db:migrate` (`drizzle-kit migrate`). Generate the first migration for `categories`, `skus`, `sale_number_seq`, `sales`, `sale_lines`, `payments` and `sessions`, and commit the SQL with its meta journal. Never use `drizzle-kit push` against a shared database. If step 4 migrations exist (OI-16), compare them with the generated SQL and resolve any difference before committing.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.4 · categories, skus, sales, sale_lines, payments, ADR-006, ADR-020
- **Where:** `apps/api/drizzle.config.ts`, `apps/api/migrations/`, `apps/api/package.json`
- **Done when:** `npm run db:migrate --workspace apps/api` applies the migration to an empty local PostgreSQL, and the build, lint and tests still pass
- **Blocked by:** [OI-16](../index.md#open-issues), [OI-2](../index.md#open-issues)
- **Commit:** `SUB-1.4.4: Generate the first migration`

---

## SUB-1.4.5 Add the constraints migration

**What to do**

Add a hand-written migration (`drizzle-kit generate --custom`) with what the DSL cannot express, each with a why comment (CONV-016): unique `lower(categories.name)`; unique `skus.barcode` where not null; index `lower(skus.name)`; text length checks; `selling_price BETWEEN 0 AND 100000000`; on `sales`: status in (open, paid, cancelled), `subtotal >= 0`, discount kind and value ranges (basis points 1-10000, amount at least 1, both null together), `discount_amount BETWEEN 0 AND subtotal`, `total = subtotal - discount_amount`, paid_at set exactly when paid, cancelled_at set exactly when cancelled, `sale_number` default `nextval('sale_number_seq')`, index `(status, started_at)` and partial index on `paid_at` where status is paid; on `sale_lines`: `unit_price >= 0`, `quantity BETWEEN 1 AND 999`, `discount_amount BETWEEN 0 AND unit_price * quantity`, `line_total = unit_price * quantity - discount_amount`; on `payments`: method in (cash, card, qr_ewallet), `amount_tendered >= amount_paid`, `change_amount = amount_tendered - amount_paid`, tendered and change only for cash.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.4 · categories, skus, sales, sale_lines, payments, ADR-007, NFR-003, CONV-016
- **Where:** `apps/api/migrations/`
- **Done when:** both migrations apply to an empty PostgreSQL and `\d sales` lists the checks, and the build, lint and tests still pass
- **Blocked by:** [OI-16](../index.md#open-issues)
- **Commit:** `SUB-1.4.5: Add the constraints migration`

---

## SUB-1.4.6 Implement DrizzleTransactionRunner

**What to do**

In `apps/api/src/infrastructure/database/` create the Drizzle client over a `pg` Pool built from `AppConfig.DATABASE_URL`, `DrizzleTransactionRunner` implementing TransactionRunner, the health check query (`select 1`) and `database.module.ts`, and import the module in `app.module.ts`. The runner keeps the open transaction in an AsyncLocalStorage, and repositories read it through a small `DbProvider` interface in `apps/api/src/shared/adapters/persistence/`, so adapters never import infrastructure (boundary rule `adapters-not-infrastructure`). Outside `run`, `DbProvider` returns the pool. Integration tests of commit and rollback come with the harness in SUB-1.4.7.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.4 · ADR-006, ADR-008, CONV-003, CONV-010
- **Where:** `apps/api/src/infrastructure/database/`, `apps/api/src/shared/adapters/persistence/`, `apps/api/src/app.module.ts`
- **Done when:** the API starts against a local PostgreSQL and `npm run depcruise` passes, and the build, lint and tests still pass
- **Commit:** `SUB-1.4.6: Implement DrizzleTransactionRunner`

---

## SUB-1.4.7 Create the integration test harness

**What to do**

In `apps/api/test/support/` create the Testcontainers setup (`@testcontainers/postgresql` 11.x): a Vitest global setup that starts one PostgreSQL per run and applies the migrations, a helper that truncates the tables between tests, a helper that opens a second connection for concurrency tests, and an app factory that builds the Nest app for supertest (CONV-014). Add `*.int-spec.ts` tests: the migrations apply; DrizzleTransactionRunner commits and rolls back; the constraints refuse a `sale_lines` row with quantity 0, a `sales` row whose total is not subtotal minus discount_amount, and a second `payments` row for the same sale.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.4 · CONV-014, ADR-006, ADR-008, sales, sale_lines, payments
- **Where:** `apps/api/test/support/`, `apps/api/test/infrastructure/`
- **Done when:** `npm run test:integration --workspace apps/api` passes with Docker running, and the build, lint and tests still pass
- **Commit:** `SUB-1.4.7: Create the integration test harness`

---

## SUB-1.4.8 Add the development seed

**What to do**

Add `apps/api/src/infrastructure/database/seed.ts` and the script `db:seed`, inserting with `on conflict do nothing` so it can run twice: categories Drinks and Pastries; SKUs DRK-01 Iced Tea at 12,000 IDR in Drinks, PST-01 Croissant at 20,000 IDR in Pastries, and WTR-01 Mineral Water at 5,000 IDR with no category. The end-to-end tests and Maestro flows of every story arrange their data on top of this seed (ACC-001, ACC-012, ACC-034). It holds no secrets and no personal data.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.4 · categories, skus, ACC-001, ACC-012, ACC-034
- **Where:** `apps/api/src/infrastructure/database/seed.ts`, `apps/api/package.json`
- **Done when:** `npm run db:seed --workspace apps/api` run twice leaves exactly 2 categories and 3 SKUs, and the build, lint and tests still pass
- **Commit:** `SUB-1.4.8: Add the development seed`
