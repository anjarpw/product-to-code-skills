# TASK-1.4 Prepare PostgreSQL: schema, first migration, roles and test harness

[EPIC-1 Inventory management](../index.md) › STORY-1 Setup › TASK-1.4

> As the development team, I want that the repository to be scaffolded with its domain model, contracts, database and sign-in in place, with every gate green, so that each story can be built test first, from the inside out.

- Requirement: none
- Use case: none · Endpoints: none
- Previous: [TASK-1.3](../STORY-01-setup/TASK-1.3-contracts.md) · Next: [TASK-1.5](../STORY-01-setup/TASK-1.5-backend-cross-cutting.md)

## Sub-tasks

- [ ] [SUB-1.4.1](#sub-141-define-the-drizzle-schema-for-skus-locations-stock_levels-stock_movements-users-and-user_locations) Define the Drizzle schema for skus, locations, stock_levels, stock_movements, users and user_locations
- [ ] [SUB-1.4.2](#sub-142-add-the-first-migration-from-step-4s-0001-create-schemaupsql-and-downsql-check-on_hand--0-unique-idempotency_key-type-and-the-indexes) Add the first migration, from step 4's 0001-create-schema.up.sql and .down.sql: CHECK (on_hand >= 0), unique (idempotency_key, type) and the indexes
- [ ] [SUB-1.4.3](#sub-143-create-the-application-database-role-with-no-update-or-delete-on-stock_movements) Create the application database role with no UPDATE or DELETE on stock_movements
- [ ] [SUB-1.4.4](#sub-144-add-the-development-seed-from-step-4s-dev-seedsql-including-users-and-location-assignments) Add the development seed from step 4's dev-seed.sql, including users and location assignments
- [ ] [SUB-1.4.5](#sub-145-set-up-the-integration-test-harness-a-fresh-database-per-run-with-migrations-applied-and-each-test-in-a-rolled-back-transaction) Set up the integration test harness: a fresh database per run with migrations applied, and each test in a rolled-back transaction

---

## SUB-1.4.1 Define the Drizzle schema for skus, locations, stock_levels, stock_movements, users and user_locations

**What to do**

In `apps/api/src/adapters/persistence/schema.ts`, define the Drizzle tables exactly as step 2's data model: skus, locations, stock_levels, stock_movements, users and user_locations. Include their columns, types, primary keys, the indexes listed, the unique code columns, the CHECK (on_hand >= 0) constraint and the unique (idempotency_key, type) constraint.

Do not generate a migration from it; the first migration comes from step 4 in the next sub-task. Here, only make sure the schema compiles.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.4 · skus, locations, stock_levels, stock_movements, users, user_locations, ADR-002
- **Where:** `apps/api/src/adapters/persistence/schema.ts`
- **Done when:** `drizzle-kit check` reports no difference with the migration, and the build, lint and tests still pass
- **Commit:** `SUB-1.4.1: Define the Drizzle schema for skus`

---

## SUB-1.4.2 Add the first migration, from step 4's 0001-create-schema.up.sql and .down.sql: CHECK (on_hand >= 0), unique (idempotency_key, type) and the indexes

**What to do**

Copy `step-4-deliverables/migrations/postgresql/0001-create-schema.up.sql` and `.down.sql` into `apps/api/drizzle/` as the first migration, and register it so Drizzle's migrator runs it. Check that `drizzle-kit check` reports no difference between this migration and the schema from SUB-1.4.1. If it does, fix the schema, not the migration.

Run up, down and up again on an empty local database.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.4 · ADR-003, ADR-007, stock_levels, stock_movements
- **Where:** `apps/api/drizzle/`
- **Done when:** Up, down and up again run cleanly on an empty database, and the build, lint and tests still pass
- **Commit:** `SUB-1.4.2: Add the first migration`

---

## SUB-1.4.3 Create the application database role with no UPDATE or DELETE on stock_movements

**What to do**

Add a migration that creates the application's database role, grants it what the app needs on every table, and grants only SELECT and INSERT on stock_movements (ADR-004). The app connects as this role; migrations run as the owner.

Add an integration test that connects as the app role and checks that an UPDATE and a DELETE on stock_movements fail with permission denied. That test runs once the harness exists, so write it here and enable it in SUB-1.4.5 if needed.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.4 · ADR-004, stock_movements
- **Where:** `apps/api/drizzle/`
- **Done when:** Integration test: an UPDATE on stock_movements as the app role fails with permission denied, and the build, lint and tests still pass
- **Commit:** `SUB-1.4.3: Create the application database role with no UPDATE or`

---

## SUB-1.4.4 Add the development seed from step 4's dev-seed.sql, including users and location assignments

**What to do**

Copy `step-4-deliverables/migrations/postgresql/seed/dev-seed.sql` into `apps/api/drizzle/seed/`, and add a `db:seed` script to `apps/api` that runs it on a migrated database. The seed includes users with each role and their location assignments, which is how staff get assigned until OI-2 is resolved.

Seed data is for development only: never run it in CI against shared databases or in production.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.4 · users, user_locations
- **Where:** `apps/api/drizzle/seed/`
- **Done when:** `npm run db:seed -w apps/api` loads it on a migrated database, and the build, lint and tests still pass
- **Commit:** `SUB-1.4.4: Add the development seed`

---

## SUB-1.4.5 Set up the integration test harness: a fresh database per run with migrations applied, and each test in a rolled-back transaction

**What to do**

Write the integration test setup in `apps/api/test/integration/setup.ts`: create a fresh database per test run, apply the migrations, connect as the app role, and wrap each test in a transaction that is rolled back. Tests that need two connections at once, such as the concurrency tests, must be able to opt out of the rollback and clean up after themselves.

Add one sample test that inserts and reads a SKU, and make sure it passes locally and in the CI job from SUB-1.1.8.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.4
- **Where:** `apps/api/test/integration/setup.ts`
- **Done when:** A sample integration test passes locally and in CI, and the build, lint and tests still pass
- **Commit:** `SUB-1.4.5: Set up the integration test harness`
