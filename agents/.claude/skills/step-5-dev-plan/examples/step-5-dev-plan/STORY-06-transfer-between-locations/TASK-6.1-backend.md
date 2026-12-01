# TASK-6.1 Backend: record a transfer through POST /api/transfers as two paired movements, locking both rows in a fixed order

[EPIC-1 Inventory management](../index.md) › STORY-6 Transfer between locations › TASK-6.1

> As a warehouse staff member, I expect that a transfer not to be applied to only one location when stock moves between two different locations so that counts do not drift.

- Requirement: REQ-005 Transfer between locations
- Use case: USC-005 · Endpoints: API-006
- Previous: [TASK-5.2](../STORY-05-record-stock-out/TASK-5.2-frontend.md) · Next: [TASK-6.2](../STORY-06-transfer-between-locations/TASK-6.2-frontend.md)

## Sub-tasks

- [ ] [SUB-6.1.1](#sub-611-write-failing-unit-tests-for-transfer-stock-usc-005-from-its-acceptance-criteria-mocking-stocklevelrepository-movementrepository-skurepository-and-clock) Write failing unit tests for Transfer stock (USC-005) from its acceptance criteria, mocking StockLevelRepository, MovementRepository, SkuRepository and Clock
- [ ] [SUB-6.1.2](#sub-612-implement-stockleveltransferout-and-transferin-paired-under-one-transfer-id-refuse-the-same-location) Implement StockLevel.transferOut and transferIn, paired under one transfer ID; refuse the same location
- [ ] [SUB-6.1.3](#sub-613-implement-recordtransfer-staff-assigned-to-the-source-location-lock-both-rows-in-sku_id-location_id-order-in-one-transaction) Implement RecordTransfer: staff assigned to the source location; lock both rows in (sku_id, location_id) order in one transaction
- [ ] [SUB-6.1.4](#sub-614-add-the-endpoint-post-apitransfers-api-006-transferrequest-validated-201-with-transferresult-and-the-errors-unauthenticated-not_assigned-insufficient_stock-sku_inactive-same_location-validation_failed) Add the endpoint POST /api/transfers (API-006): TransferRequest validated, 201 with TransferResult, and the errors unauthenticated, not_assigned, insufficient_stock, sku_inactive, same_location, validation_failed
- [ ] [SUB-6.1.5](#sub-615-test-the-repository-layer-for-transfers-all-or-nothing-on-failure-and-no-deadlock-when-two-opposite-transfers-run-at-once) Test the repository layer for transfers: all or nothing on failure, and no deadlock when two opposite transfers run at once

---

## SUB-6.1.1 Write failing unit tests for Transfer stock (USC-005) from its acceptance criteria, mocking StockLevelRepository, MovementRepository, SkuRepository and Clock

**What to do**

Create the unit tests for Transfer stock in `apps/api/test/unit/movements/`, one test per acceptance criterion, using its Given-When-Then as arrange, act and assert:

- **ACC-012:** given 50 units at WH-1 and 0 at WH-2, when staff transfer 20 from WH-1 to WH-2, then 30 are at WH-1, 20 at WH-2, and the two movements share one transfer.
- **ACC-013:** given 5 units at WH-1, when staff transfer 20 from WH-1 to WH-2, then it is refused and neither location changes.
- **ACC-014:** given any stock at WH-1, when staff transfer from WH-1 to WH-1, then it is refused.

Construct the use case with mocks of StockLevelRepository, MovementRepository, SkuRepository and Clock, and assert both the result and the calls to the ports, for example that nothing is saved when a criterion says the request is refused. Commit them as expected failures with vitest's `test.fails`, so they fail only because the use case still throws NotImplementedError while the suite stays green. The use case sub-task turns them into normal tests. Do not implement anything in this commit.

- **Refs:** EPIC-1 › STORY-6 › TASK-6.1 · USC-005, ACC-012, ACC-013, ACC-014
- **Where:** `apps/api/test/unit/movements/`
- **Done when:** The new tests are committed as expected failures (`test.fails`) and fail only because the behaviour is missing, and the build, lint and tests still pass
- **Commit:** `SUB-6.1.1: Add expected-failure unit tests for Transfer stock`

---

## SUB-6.1.2 Implement StockLevel.transferOut and transferIn, paired under one transfer ID; refuse the same location

**What to do**

In `apps/api/src/domain/`, replace the NotImplementedError in StockLevel.transferOut and transferIn, paired under one transfer ID; refuse the same location with the behaviour: StockLevel.transferOut and transferIn, paired under one transfer ID; refuse the same location. Keep the rules inside the entity or aggregate, so no use case can change state around them (CONV-002), and throw the domain errors from `apps/api/src/domain/errors.ts` with their context.

The rules to hold, from step 1: a transfer is exactly one transfer-out and one transfer-in of the same quantity; the quantity on hand is never below zero at either location. Add domain unit tests for every rule you implement, including the refusals. No NestJS, Drizzle or other framework imports.

- **Refs:** EPIC-1 › STORY-6 › TASK-6.1 · USC-005, ENT-003, ENT-004, CONV-002
- **Where:** `apps/api/src/domain/`
- **Done when:** The domain unit tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-6.1.2: Implement StockLevel.transferOut and transferIn`

---

## SUB-6.1.3 Implement RecordTransfer: staff assigned to the source location; lock both rows in (sku_id, location_id) order in one transaction

**What to do**

In `apps/api/src/application/`, replace the NotImplementedError in RecordTransfer. The rules: staff assigned to the source location; lock both rows in (sku_id, location_id) order in one transaction. Take the actor as the first argument and check it before loading anything; load what you need through the ports, let the domain decide, and save inside `TransactionRunner` when the use case changes data.

Turn the expected failures from SUB-6.1.1 into normal tests (`test.fails` to `test`) and make them pass without changing what they assert. If a test turns out to be wrong, fix it in a separate commit with a reason, not silently in this one.

- **Refs:** EPIC-1 › STORY-6 › TASK-6.1 · USC-005, ENT-005
- **Where:** `apps/api/src/application/`
- **Done when:** Every unit test from SUB-6.1.1 passes, and the build, lint and tests still pass
- **Commit:** `SUB-6.1.3: Implement RecordTransfer`

---

## SUB-6.1.4 Add the endpoint POST /api/transfers (API-006): TransferRequest validated, 201 with TransferResult, and the errors unauthenticated, not_assigned, insufficient_stock, sku_inactive, same_location, validation_failed

**What to do**

In `apps/api/src/adapters/http/`, fill in the controller method for `POST /api/transfers` (API-006): validate the body with the `TransferRequest` schema from `packages/shared`, call the use case with the actor from the guard, and answer 201 with `TransferResult`. It is a movement endpoint, so the idempotency check from SUB-1.5.4 applies. The controller holds no business rules; it converts input and output only (2.4).

Add HTTP tests with the use case faked, for the success and every error in the contract: 401 `unauthenticated`; 403 `not_assigned`; 409 `insufficient_stock`; 409 `sku_inactive`; 422 `same_location`; 422 `validation_failed`. Compare request and response with the `recordTransfer` operation in `step-4-deliverables/api/openapi.yaml`.

- **Refs:** EPIC-1 › STORY-6 › TASK-6.1 · API-006, USC-005, TransferRequest, TransferResult
- **Where:** `apps/api/src/adapters/http/`, `step-4-deliverables/api/openapi.yaml` (`recordTransfer`)
- **Done when:** HTTP tests cover 201 and every listed error, and the build, lint and tests still pass
- **Commit:** `SUB-6.1.4: Add the endpoint POST /api/transfers (API-006)`

---

## SUB-6.1.5 Test the repository layer for transfers: all or nothing on failure, and no deadlock when two opposite transfers run at once

**What to do**

Test the repository layer for transfers: all or nothing on failure, and no deadlock when two opposite transfers run at once. Work in `apps/api/src/adapters/persistence/`, and test in `apps/api/test/integration/` against PostgreSQL with the harness from SUB-1.4.5. Test that a transfer that fails half-way leaves both locations unchanged (ACC-013), and that two opposite transfers between the same pair of locations started at the same moment both finish without a deadlock, because rows are locked in (sku_id, location_id) order (ADR-008).

Keep SQL details here: no Drizzle types leak into application or domain (2.6). If a test needs two connections at the same time, use the harness's opt-out from the per-test rollback.

- **Refs:** EPIC-1 › STORY-6 › TASK-6.1 · USC-005, stock_levels, stock_movements, ADR-008, ACC-012, ACC-013
- **Where:** `apps/api/src/adapters/persistence/`, `apps/api/test/integration/`
- **Done when:** The integration tests pass on PostgreSQL, and the build, lint and tests still pass
- **Commit:** `SUB-6.1.5: Test transfer atomicity and lock order on PostgreSQL`
