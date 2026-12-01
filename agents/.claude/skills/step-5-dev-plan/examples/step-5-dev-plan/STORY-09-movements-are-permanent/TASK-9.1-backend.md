# TASK-9.1 Backend: keep the ledger append-only in the port, the API and the database role

[EPIC-1 Inventory management](../index.md) › STORY-9 Movements are permanent › TASK-9.1

> As a warehouse staff member or inventory manager, I avoid that a recorded movement to be edited or deleted when a mistake is found so that the history stays complete and traceable.

- Requirement: REQ-008 Movements are permanent
- Use case: none · Endpoints: none
- Previous: [TASK-8.2](../STORY-08-see-stock-and-history/TASK-8.2-frontend.md) · Next: [TASK-9.2](../STORY-09-movements-are-permanent/TASK-9.2-frontend.md)

## Sub-tasks

- [ ] [SUB-9.1.1](#sub-911-write-a-contract-test-movementrepository-offers-append-and-reads-only-with-no-update-or-delete) Write a contract test: MovementRepository offers append and reads only, with no update or delete
- [ ] [SUB-9.1.2](#sub-912-write-an-http-test-no-route-edits-or-deletes-a-movement) Write an HTTP test: no route edits or deletes a movement
- [ ] [SUB-9.1.3](#sub-913-write-an-integration-test-as-the-app-role-update-and-delete-on-stock_movements-fail) Write an integration test: as the app role, UPDATE and DELETE on stock_movements fail

---

## SUB-9.1.1 Write a contract test: MovementRepository offers append and reads only, with no update or delete

**What to do**

Add a type-level test that fails to compile if `MovementRepository` ever gains an update or delete method, for example by asserting that its keys are exactly the allowed ones. This keeps the append-only rule (ADR-004, ACC-020) visible in code review, not only in the database.

- **Refs:** EPIC-1 › STORY-9 › TASK-9.1 · REQ-008, ADR-004, ACC-020
- **Where:** `apps/api/src/application/ports/`, `apps/api/test/unit/`
- **Done when:** A type test fails to compile if an update or delete method is added, and the build, lint and tests still pass
- **Commit:** `SUB-9.1.1: Write a contract test`

---

## SUB-9.1.2 Write an HTTP test: no route edits or deletes a movement

**What to do**

Add an HTTP test that PATCH and DELETE on `/api/movements/{id}` answer 404, and that no controller declares such a route, for example by listing the registered routes. There is nothing to implement: the test protects against someone adding one later (ACC-020). A correction is always a new movement, such as an adjustment.

- **Refs:** EPIC-1 › STORY-9 › TASK-9.1 · REQ-008, ACC-020
- **Where:** `apps/api/src/adapters/http/`
- **Done when:** PATCH and DELETE on /api/movements/{id} answer 404, and no controller defines them, and the build, lint and tests still pass
- **Commit:** `SUB-9.1.2: Write an HTTP test`

---

## SUB-9.1.3 Write an integration test: as the app role, UPDATE and DELETE on stock_movements fail

**What to do**

Add an integration test that connects as the application role and checks that both an UPDATE and a DELETE on stock_movements fail with permission denied (ADR-004). Also check that recorded_by and recorded_at are set on every movement, which NFR-002 needs. If SUB-1.4.3 already added the first check, extend that test instead of duplicating it.

- **Refs:** EPIC-1 › STORY-9 › TASK-9.1 · REQ-008, ADR-004, stock_movements, NFR-002, ACC-020
- **Where:** `apps/api/test/integration/`
- **Done when:** Both statements fail with permission denied, and the build, lint and tests still pass
- **Commit:** `SUB-9.1.3: Write an integration test`
