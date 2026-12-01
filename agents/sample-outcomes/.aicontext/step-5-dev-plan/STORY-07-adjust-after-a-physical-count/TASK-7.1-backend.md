# TASK-7.1 Backend: record an adjustment through POST /api/adjustments as the difference from the count, managers only

[EPIC-1 Inventory management](../index.md) › STORY-7 Adjust after a physical count › TASK-7.1

> As an inventory manager, I want that a stock level to be corrected to the counted quantity, with a reason, after a physical count so that the records match reality and every difference is explained.

- Requirement: REQ-006 Adjust after a physical count
- Use case: USC-006 · Endpoints: API-007
- Previous: [TASK-6.2](../STORY-06-transfer-between-locations/TASK-6.2-frontend.md) · Next: [TASK-7.2](../STORY-07-adjust-after-a-physical-count/TASK-7.2-frontend.md)

## Sub-tasks

- [ ] [SUB-7.1.1](#sub-711-write-failing-unit-tests-for-adjust-after-a-count-usc-006-from-its-acceptance-criteria-mocking-stocklevelrepository-movementrepository-and-clock) Write failing unit tests for Adjust after a count (USC-006) from its acceptance criteria, mocking StockLevelRepository, MovementRepository and Clock
- [ ] [SUB-7.1.2](#sub-712-implement-stockleveladjustto-records-the-difference-from-the-count-and-requires-a-reason) Implement StockLevel.adjustTo: records the difference from the count, and requires a reason
- [ ] [SUB-7.1.3](#sub-713-implement-recordadjustment-managers-only-one-transaction-that-locks-the-stock-row) Implement RecordAdjustment: managers only; one transaction that locks the stock row
- [ ] [SUB-7.1.4](#sub-714-add-the-endpoint-post-apiadjustments-api-007-adjustmentrequest-validated-200-with-adjustmentresult-and-the-errors-unauthenticated-forbidden-reason_required-validation_failed) Add the endpoint POST /api/adjustments (API-007): AdjustmentRequest validated, 200 with AdjustmentResult, and the errors unauthenticated, forbidden, reason_required, validation_failed
- [ ] [SUB-7.1.5](#sub-715-test-the-repository-layer-for-adjustments-the-movement-holds-the-signed-difference-and-the-reason) Test the repository layer for adjustments: the movement holds the signed difference and the reason

---

## SUB-7.1.1 Write failing unit tests for Adjust after a count (USC-006) from its acceptance criteria, mocking StockLevelRepository, MovementRepository and Clock

**What to do**

Create the unit tests for Adjust after a count in `apps/api/test/unit/movements/`, one test per acceptance criterion, using its Given-When-Then as arrange, act and assert:

- **ACC-015:** given 100 units on hand, when a manager records a count of 95 with reason "damaged", then 95 are on hand and an adjustment of -5 with that reason is recorded.
- **ACC-016:** given a manager on the adjustment form, when they submit without a reason, then it is refused.
- **ACC-017:** given warehouse staff, when they try to record an adjustment, then it is refused.

Construct the use case with mocks of StockLevelRepository, MovementRepository and Clock, and assert both the result and the calls to the ports, for example that nothing is saved when a criterion says the request is refused. Commit them as expected failures with vitest's `test.fails`, so they fail only because the use case still throws NotImplementedError while the suite stays green. The use case sub-task turns them into normal tests. Do not implement anything in this commit.

- **Refs:** EPIC-1 › STORY-7 › TASK-7.1 · USC-006, ACC-015, ACC-016, ACC-017
- **Where:** `apps/api/test/unit/movements/`
- **Done when:** The new tests are committed as expected failures (`test.fails`) and fail only because the behaviour is missing, and the build, lint and tests still pass
- **Commit:** `SUB-7.1.1: Add expected-failure unit tests for Adjust after a count`

---

## SUB-7.1.2 Implement StockLevel.adjustTo: records the difference from the count, and requires a reason

**What to do**

In `apps/api/src/domain/`, replace the NotImplementedError in StockLevel.adjustTo with the behaviour: records the difference from the count, and requires a reason. Keep the rules inside the entity or aggregate, so no use case can change state around them (CONV-002), and throw the domain errors from `apps/api/src/domain/errors.ts` with their context.

The rules to hold, from step 1: an adjustment always has a reason; the quantity on hand changes only through a stock movement. Add domain unit tests for every rule you implement, including the refusals. No NestJS, Drizzle or other framework imports.

- **Refs:** EPIC-1 › STORY-7 › TASK-7.1 · USC-006, ENT-003, ENT-004, CONV-002
- **Where:** `apps/api/src/domain/`
- **Done when:** The domain unit tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-7.1.2: Implement StockLevel.adjustTo`

---

## SUB-7.1.3 Implement RecordAdjustment: managers only; one transaction that locks the stock row

**What to do**

In `apps/api/src/application/`, replace the NotImplementedError in RecordAdjustment. The rules: managers only; one transaction that locks the stock row. Take the actor as the first argument and check it before loading anything; load what you need through the ports, let the domain decide, and save inside `TransactionRunner` when the use case changes data.

Turn the expected failures from SUB-7.1.1 into normal tests (`test.fails` to `test`) and make them pass without changing what they assert. If a test turns out to be wrong, fix it in a separate commit with a reason, not silently in this one.

- **Refs:** EPIC-1 › STORY-7 › TASK-7.1 · USC-006, ACC-017, ENT-005
- **Where:** `apps/api/src/application/`
- **Done when:** Every unit test from SUB-7.1.1 passes, and the build, lint and tests still pass
- **Commit:** `SUB-7.1.3: Implement RecordAdjustment`

---

## SUB-7.1.4 Add the endpoint POST /api/adjustments (API-007): AdjustmentRequest validated, 200 with AdjustmentResult, and the errors unauthenticated, forbidden, reason_required, validation_failed

**What to do**

In `apps/api/src/adapters/http/`, fill in the controller method for `POST /api/adjustments` (API-007): validate the body with the `AdjustmentRequest` schema from `packages/shared`, call the use case with the actor from the guard, and answer 200 with `AdjustmentResult`. It is a movement endpoint, so the idempotency check from SUB-1.5.4 applies. The controller holds no business rules; it converts input and output only (2.4).

Add HTTP tests with the use case faked, for the success and every error in the contract: 401 `unauthenticated`; 403 `forbidden`; 422 `reason_required`; 422 `validation_failed`. Compare request and response with the `recordAdjustment` operation in `step-4-deliverables/api/openapi.yaml`.

- **Refs:** EPIC-1 › STORY-7 › TASK-7.1 · API-007, USC-006, AdjustmentRequest, AdjustmentResult
- **Where:** `apps/api/src/adapters/http/`, `step-4-deliverables/api/openapi.yaml` (`recordAdjustment`)
- **Done when:** HTTP tests cover 200 and every listed error, and the build, lint and tests still pass
- **Commit:** `SUB-7.1.4: Add the endpoint POST /api/adjustments (API-007)`

---

## SUB-7.1.5 Test the repository layer for adjustments: the movement holds the signed difference and the reason

**What to do**

Test the repository layer for adjustments: the movement holds the signed difference and the reason. Work in `apps/api/src/adapters/persistence/`, and test in `apps/api/test/integration/` against PostgreSQL with the harness from SUB-1.4.5. Test that the adjustment movement stores the signed difference between the count and on hand, and the reason, and that on hand becomes the counted quantity (ACC-015).

Keep SQL details here: no Drizzle types leak into application or domain (2.6). If a test needs two connections at the same time, use the harness's opt-out from the per-test rollback.

- **Refs:** EPIC-1 › STORY-7 › TASK-7.1 · USC-006, stock_movements, ACC-015
- **Where:** `apps/api/src/adapters/persistence/`, `apps/api/test/integration/`
- **Done when:** The integration tests pass on PostgreSQL, and the build, lint and tests still pass
- **Commit:** `SUB-7.1.5: Test adjustment movements on PostgreSQL`
