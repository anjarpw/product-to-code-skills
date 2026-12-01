# TASK-8.1 Backend: serve stock levels and movements through GET /api/stock-levels and /api/movements, filtered and paged

[EPIC-1 Inventory management](../index.md) › STORY-8 See stock and history › TASK-8.1

> As a warehouse staff member, inventory manager or auditor, I want that stock on hand and movement history to be visible per SKU and location at any time so that I know what is available and who moved it.

- Requirement: REQ-007 See stock and history
- Use case: USC-007 · Endpoints: API-008, API-009
- Previous: [TASK-7.2](../STORY-07-adjust-after-a-physical-count/TASK-7.2-frontend.md) · Next: [TASK-8.2](../STORY-08-see-stock-and-history/TASK-8.2-frontend.md)

## Sub-tasks

- [ ] [SUB-8.1.1](#sub-811-write-failing-unit-tests-for-view-stock-and-history-usc-007-from-its-acceptance-criteria-mocking-stocklevelrepository-and-movementrepository-read-methods) Write failing unit tests for View stock and history (USC-007) from its acceptance criteria, mocking StockLevelRepository and MovementRepository (read methods)
- [ ] [SUB-8.1.2](#sub-812-implement-liststocklevels-and-listmovements-any-signed-in-user-filters-and-cursor-pages-default-50-at-most-200) Implement ListStockLevels and ListMovements: any signed-in user; filters and cursor pages (default 50, at most 200)
- [ ] [SUB-8.1.3](#sub-813-add-the-endpoint-get-apistock-levels-api-008-query-validated-200-with-stocklevelpage-and-the-errors-unauthenticated-invalid_filter) Add the endpoint GET /api/stock-levels (API-008): query validated, 200 with StockLevelPage, and the errors unauthenticated, invalid_filter
- [ ] [SUB-8.1.4](#sub-814-add-the-endpoint-get-apimovements-api-009-query-validated-200-with-movementpage-and-the-errors-unauthenticated-invalid_filter) Add the endpoint GET /api/movements (API-009): query validated, 200 with MovementPage, and the errors unauthenticated, invalid_filter
- [ ] [SUB-8.1.5](#sub-815-implement-the-repository-read-queries-with-filters-and-cursor-paging-using-the-sku_id-location_id-recorded_at-index) Implement the repository read queries with filters and cursor paging, using the (sku_id, location_id, recorded_at) index

---

## SUB-8.1.1 Write failing unit tests for View stock and history (USC-007) from its acceptance criteria, mocking StockLevelRepository and MovementRepository (read methods)

**What to do**

Create the unit tests for View stock and history in `apps/api/test/unit/stock/`, one test per acceptance criterion, using its Given-When-Then as arrange, act and assert:

- **ACC-018:** given stock of A-100 at three locations, when a user looks up A-100, then they see on hand per location and the total.
- **ACC-019:** given movements over several months, when a user filters history by SKU, location and dates, then they see matching movements, each with type, quantity, who and when.

Construct the use case with mocks of StockLevelRepository and MovementRepository (read methods), and assert both the result and the calls to the ports, for example that nothing is saved when a criterion says the request is refused. Commit them as expected failures with vitest's `test.fails`, so they fail only because the use case still throws NotImplementedError while the suite stays green. The use case sub-task turns them into normal tests. Do not implement anything in this commit.

- **Refs:** EPIC-1 › STORY-8 › TASK-8.1 · USC-007, ACC-018, ACC-019
- **Where:** `apps/api/test/unit/stock/`
- **Done when:** The new tests are committed as expected failures (`test.fails`) and fail only because the behaviour is missing, and the build, lint and tests still pass
- **Commit:** `SUB-8.1.1: Add expected-failure unit tests for View stock and history`

---

## SUB-8.1.2 Implement ListStockLevels and ListMovements: any signed-in user; filters and cursor pages (default 50, at most 200)

**What to do**

In `apps/api/src/application/`, replace the NotImplementedError in ListStockLevels and ListMovements. The rules: any signed-in user; filters and cursor pages (default 50, at most 200). Take the actor as the first argument and check it before loading anything; load what you need through the ports, let the domain decide, and save inside `TransactionRunner` when the use case changes data.

Turn the expected failures from SUB-8.1.1 into normal tests (`test.fails` to `test`) and make them pass without changing what they assert. If a test turns out to be wrong, fix it in a separate commit with a reason, not silently in this one.

- **Refs:** EPIC-1 › STORY-8 › TASK-8.1 · USC-007
- **Where:** `apps/api/src/application/`
- **Done when:** Every unit test from SUB-8.1.1 passes, and the build, lint and tests still pass
- **Commit:** `SUB-8.1.2: Implement ListStockLevels and ListMovements`

---

## SUB-8.1.3 Add the endpoint GET /api/stock-levels (API-008): query validated, 200 with StockLevelPage, and the errors unauthenticated, invalid_filter

**What to do**

In `apps/api/src/adapters/http/`, fill in the controller method for `GET /api/stock-levels` (API-008): validate the query with the filter schema from `packages/shared`, call the use case with the actor from the guard, and answer 200 with `StockLevelPage`. The controller holds no business rules; it converts input and output only (2.4).

Add HTTP tests with the use case faked, for the success and every error in the contract: 401 `unauthenticated`; 422 `invalid_filter`. Compare request and response with the `listStockLevels` operation in `step-4-deliverables/api/openapi.yaml`.

- **Refs:** EPIC-1 › STORY-8 › TASK-8.1 · API-008, USC-007, StockLevelPage
- **Where:** `apps/api/src/adapters/http/`, `step-4-deliverables/api/openapi.yaml` (`listStockLevels`)
- **Done when:** HTTP tests cover 200 and every listed error, and the build, lint and tests still pass
- **Commit:** `SUB-8.1.3: Add the endpoint GET /api/stock-levels (API-008)`

---

## SUB-8.1.4 Add the endpoint GET /api/movements (API-009): query validated, 200 with MovementPage, and the errors unauthenticated, invalid_filter

**What to do**

In `apps/api/src/adapters/http/`, fill in the controller method for `GET /api/movements` (API-009): validate the query with the filter schema from `packages/shared`, call the use case with the actor from the guard, and answer 200 with `MovementPage`. The controller holds no business rules; it converts input and output only (2.4).

Add HTTP tests with the use case faked, for the success and every error in the contract: 401 `unauthenticated`; 422 `invalid_filter`. Compare request and response with the `listMovements` operation in `step-4-deliverables/api/openapi.yaml`.

- **Refs:** EPIC-1 › STORY-8 › TASK-8.1 · API-009, USC-007, MovementPage
- **Where:** `apps/api/src/adapters/http/`, `step-4-deliverables/api/openapi.yaml` (`listMovements`)
- **Done when:** HTTP tests cover 200 and every listed error, and the build, lint and tests still pass
- **Commit:** `SUB-8.1.4: Add the endpoint GET /api/movements (API-009)`

---

## SUB-8.1.5 Implement the repository read queries with filters and cursor paging, using the (sku_id, location_id, recorded_at) index

**What to do**

Implement the repository read queries with filters and cursor paging, using the (sku_id, location_id, recorded_at) index. Work in `apps/api/src/adapters/persistence/`, and test in `apps/api/test/integration/` against PostgreSQL with the harness from SUB-1.4.5. Implement the read methods with the filters from the request, cursor paging (default 50, at most 200) and a stable order, using the (sku_id, location_id, recorded_at) index. Test paging across page boundaries and every filter.

Keep SQL details here: no Drizzle types leak into application or domain (2.6). If a test needs two connections at the same time, use the harness's opt-out from the per-test rollback.

- **Refs:** EPIC-1 › STORY-8 › TASK-8.1 · USC-007, stock_levels, stock_movements, NFR-005
- **Where:** `apps/api/src/adapters/persistence/`, `apps/api/test/integration/`
- **Done when:** The integration tests pass on PostgreSQL, and the build, lint and tests still pass
- **Commit:** `SUB-8.1.5: Implement the stock and movement read queries`
