# TASK-5.1 Backend: record an issue through POST /api/issues, refusing more than is on hand even under concurrent requests

[EPIC-1 Inventory management](../index.md) › STORY-5 Record stock out › TASK-5.1

> As a warehouse staff member, I avoid that a stock level to be below zero when stock is issued, even at the same moment by several people, so that stock is never promised when it is not there.

- Requirement: REQ-004 Record stock out
- Use case: USC-004 · Endpoints: API-005
- Previous: [TASK-4.2](../STORY-04-record-stock-in/TASK-4.2-frontend.md) · Next: [TASK-5.2](../STORY-05-record-stock-out/TASK-5.2-frontend.md)

## Sub-tasks

- [ ] [SUB-5.1.1](#sub-511-write-failing-unit-tests-for-issue-stock-usc-004-from-its-acceptance-criteria-mocking-stocklevelrepository-movementrepository-skurepository-and-clock) Write failing unit tests for Issue stock (USC-004) from its acceptance criteria, mocking StockLevelRepository, MovementRepository, SkuRepository and Clock
- [ ] [SUB-5.1.2](#sub-512-implement-stocklevelissue-subtracts-the-quantity-or-throws-insufficientstock-with-the-available-quantity) Implement StockLevel.issue: subtracts the quantity, or throws InsufficientStock with the available quantity
- [ ] [SUB-5.1.3](#sub-513-implement-recordissue-staff-assigned-to-the-location-only-refuse-an-inactive-sku-one-transaction-that-locks-the-stock-row) Implement RecordIssue: staff assigned to the location only; refuse an inactive SKU; one transaction that locks the stock row
- [ ] [SUB-5.1.4](#sub-514-add-the-endpoint-post-apiissues-api-005-issuerequest-validated-201-with-movementresult-and-the-errors-unauthenticated-not_assigned-insufficient_stock-sku_inactive-validation_failed) Add the endpoint POST /api/issues (API-005): IssueRequest validated, 201 with MovementResult, and the errors unauthenticated, not_assigned, insufficient_stock, sku_inactive, validation_failed
- [ ] [SUB-5.1.5](#sub-515-test-the-repository-layer-on-real-postgresql-with-two-issues-of-the-last-10-units-at-once) Test the repository layer on real PostgreSQL with two issues of the last 10 units at once

---

## SUB-5.1.1 Write failing unit tests for Issue stock (USC-004) from its acceptance criteria, mocking StockLevelRepository, MovementRepository, SkuRepository and Clock

**What to do**

Create the unit tests for Issue stock in `apps/api/test/unit/movements/`, one test per acceptance criterion, using its Given-When-Then as arrange, act and assert:

- **ACC-009:** given 140 units on hand, when staff issue 30, then 110 are on hand and an issue is recorded.
- **ACC-010:** given 10 units on hand, when staff issue 11, then it is refused, saying 10 are available, and nothing changes.

Construct the use case with mocks of StockLevelRepository, MovementRepository, SkuRepository and Clock, and assert both the result and the calls to the ports, for example that nothing is saved when a criterion says the request is refused. Commit them as expected failures with vitest's `test.fails`, so they fail only because the use case still throws NotImplementedError while the suite stays green. The use case sub-task turns them into normal tests. Do not implement anything in this commit.

- **Refs:** EPIC-1 › STORY-5 › TASK-5.1 · USC-004, ACC-009, ACC-010
- **Where:** `apps/api/test/unit/movements/`
- **Done when:** The new tests are committed as expected failures (`test.fails`) and fail only because the behaviour is missing, and the build, lint and tests still pass
- **Commit:** `SUB-5.1.1: Add expected-failure unit tests for Issue stock`

---

## SUB-5.1.2 Implement StockLevel.issue: subtracts the quantity, or throws InsufficientStock with the available quantity

**What to do**

In `apps/api/src/domain/`, replace the NotImplementedError in StockLevel.issue with the behaviour: subtracts the quantity, or throws InsufficientStock with the available quantity. Keep the rules inside the entity or aggregate, so no use case can change state around them (CONV-002), and throw the domain errors from `apps/api/src/domain/errors.ts` with their context.

The rules to hold, from step 1: the quantity on hand is never below zero; it changes only through a stock movement. Add domain unit tests for every rule you implement, including the refusals. No NestJS, Drizzle or other framework imports.

- **Refs:** EPIC-1 › STORY-5 › TASK-5.1 · USC-004, ENT-003, ENT-004, CONV-002, NFR-001
- **Where:** `apps/api/src/domain/`
- **Done when:** The domain unit tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-5.1.2: Implement StockLevel.issue`

---

## SUB-5.1.3 Implement RecordIssue: staff assigned to the location only; refuse an inactive SKU; one transaction that locks the stock row

**What to do**

In `apps/api/src/application/`, replace the NotImplementedError in RecordIssue. The rules: staff assigned to the location only; refuse an inactive SKU; one transaction that locks the stock row. Take the actor as the first argument and check it before loading anything; load what you need through the ports, let the domain decide, and save inside `TransactionRunner` when the use case changes data.

Turn the expected failures from SUB-5.1.1 into normal tests (`test.fails` to `test`) and make them pass without changing what they assert. If a test turns out to be wrong, fix it in a separate commit with a reason, not silently in this one.

- **Refs:** EPIC-1 › STORY-5 › TASK-5.1 · USC-004, ENT-005
- **Where:** `apps/api/src/application/`
- **Done when:** Every unit test from SUB-5.1.1 passes, and the build, lint and tests still pass
- **Commit:** `SUB-5.1.3: Implement RecordIssue`

---

## SUB-5.1.4 Add the endpoint POST /api/issues (API-005): IssueRequest validated, 201 with MovementResult, and the errors unauthenticated, not_assigned, insufficient_stock, sku_inactive, validation_failed

**What to do**

In `apps/api/src/adapters/http/`, fill in the controller method for `POST /api/issues` (API-005): validate the body with the `IssueRequest` schema from `packages/shared`, call the use case with the actor from the guard, and answer 201 with `MovementResult`. It is a movement endpoint, so the idempotency check from SUB-1.5.4 applies. The controller holds no business rules; it converts input and output only (2.4).

Add HTTP tests with the use case faked, for the success and every error in the contract: 401 `unauthenticated`; 403 `not_assigned`; 409 `insufficient_stock`; 409 `sku_inactive`; 422 `validation_failed`. Compare request and response with the `recordIssue` operation in `step-4-deliverables/api/openapi.yaml`.

- **Refs:** EPIC-1 › STORY-5 › TASK-5.1 · API-005, USC-004, IssueRequest, MovementResult
- **Where:** `apps/api/src/adapters/http/`, `step-4-deliverables/api/openapi.yaml` (`recordIssue`)
- **Done when:** HTTP tests cover 201 and every listed error, and the build, lint and tests still pass
- **Commit:** `SUB-5.1.4: Add the endpoint POST /api/issues (API-005)`

---

## SUB-5.1.5 Test the repository layer on real PostgreSQL with two issues of the last 10 units at once

**What to do**

Test the repository layer on real PostgreSQL with two issues of the last 10 units at once. Work in `apps/api/src/adapters/persistence/`, and test in `apps/api/test/integration/` against PostgreSQL with the harness from SUB-1.4.5. Write an integration test with two connections: with 10 units on hand, start two transactions that each issue 10 at the same moment. Exactly one must commit, the other must get InsufficientStock, and on hand must end at 0, never negative (ACC-011, NFR-001). The repositories already exist from TASK-4.1; change them only if this test shows a problem.

Keep SQL details here: no Drizzle types leak into application or domain (2.6). If a test needs two connections at the same time, use the harness's opt-out from the per-test rollback.

- **Refs:** EPIC-1 › STORY-5 › TASK-5.1 · USC-004, stock_levels, ADR-003, ACC-011, NFR-001
- **Where:** `apps/api/src/adapters/persistence/`, `apps/api/test/integration/`
- **Done when:** The integration tests pass on PostgreSQL, and the build, lint and tests still pass
- **Commit:** `SUB-5.1.5: Test concurrent issues on PostgreSQL`
