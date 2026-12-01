# TASK-4.1 Backend: record a receipt through POST /api/receipts, locking the stock row in one transaction

[EPIC-1 Inventory management](../index.md) › STORY-4 Record stock in › TASK-4.1

> As a warehouse staff member, I want that a stock level to be increased when a positive quantity is received at my assigned location so that the quantity on hand matches what is physically there.

- Requirement: REQ-003 Record stock in
- Use case: USC-003 · Endpoints: API-004
- Previous: [TASK-3.2](../STORY-03-maintain-locations/TASK-3.2-frontend.md) · Next: [TASK-4.2](../STORY-04-record-stock-in/TASK-4.2-frontend.md)

## Sub-tasks

- [ ] [SUB-4.1.1](#sub-411-write-failing-unit-tests-for-receive-stock-usc-003-from-its-acceptance-criteria-mocking-stocklevelrepository-movementrepository-skurepository-locationrepository-and-clock) Write failing unit tests for Receive stock (USC-003) from its acceptance criteria, mocking StockLevelRepository, MovementRepository, SkuRepository, LocationRepository and Clock
- [ ] [SUB-4.1.2](#sub-412-create-the-in-memory-fakes-inmemorystocklevelrepository-inmemorymovementrepository-and-fixedclock-each-implementing-its-port) Create the in-memory fakes InMemoryStockLevelRepository, InMemoryMovementRepository and FixedClock, each implementing its port
- [ ] [SUB-4.1.3](#sub-413-implement-stocklevelreceive-adds-the-quantity-and-returns-the-receipt-movement-with-its-reference) Implement StockLevel.receive: adds the quantity and returns the receipt movement with its reference
- [ ] [SUB-4.1.4](#sub-414-implement-recordreceipt-staff-assigned-to-the-location-only-refuse-an-inactive-sku-or-location-one-transaction-that-locks-the-stock-row) Implement RecordReceipt: staff assigned to the location only; refuse an inactive SKU or location; one transaction that locks the stock row
- [ ] [SUB-4.1.5](#sub-415-add-the-endpoint-post-apireceipts-api-004-receiptrequest-validated-201-with-movementresult-and-the-errors-unauthenticated-not_assigned-sku_inactive-location_inactive-validation_failed) Add the endpoint POST /api/receipts (API-004): ReceiptRequest validated, 201 with MovementResult, and the errors unauthenticated, not_assigned, sku_inactive, location_inactive, validation_failed
- [ ] [SUB-4.1.6](#sub-416-implement-the-repository-layer-drizzlestocklevelrepository-and-drizzlemovementrepository-which-lock-the-row-with-select--for-update-create-it-on-the-first-receipt-and-append-the-movement) Implement the repository layer: DrizzleStockLevelRepository and DrizzleMovementRepository, which lock the row with SELECT ... FOR UPDATE, create it on the first receipt and append the movement

---

## SUB-4.1.1 Write failing unit tests for Receive stock (USC-003) from its acceptance criteria, mocking StockLevelRepository, MovementRepository, SkuRepository, LocationRepository and Clock

**What to do**

Create the unit tests for Receive stock in `apps/api/test/unit/movements/`, one test per acceptance criterion, using its Given-When-Then as arrange, act and assert:

- **ACC-003:** given an inactive SKU, when staff try to receive, issue or transfer it, then the movement is refused.
- **ACC-006:** given 40 units of A-100 on hand at WH-1, when assigned staff receive 100 units with delivery note DN-7, then 140 are on hand and a receipt with reference DN-7 is recorded.
- **ACC-007:** given assigned staff, when they submit a quantity of 0 or less, then it is refused.
- **ACC-008:** given staff not assigned to WH-2, when they try to record a receipt at WH-2, then it is refused.

Construct the use case with mocks of StockLevelRepository, MovementRepository, SkuRepository, LocationRepository and Clock, and assert both the result and the calls to the ports, for example that nothing is saved when a criterion says the request is refused. Commit them as expected failures with vitest's `test.fails`, so they fail only because the use case still throws NotImplementedError while the suite stays green. The use case sub-task turns them into normal tests. Do not implement anything in this commit.

- **Refs:** EPIC-1 › STORY-4 › TASK-4.1 · USC-003, ACC-003, ACC-006, ACC-007, ACC-008
- **Where:** `apps/api/test/unit/movements/`
- **Done when:** The new tests are committed as expected failures (`test.fails`) and fail only because the behaviour is missing, and the build, lint and tests still pass
- **Commit:** `SUB-4.1.1: Add expected-failure unit tests for Receive stock`

---

## SUB-4.1.2 Create the in-memory fakes InMemoryStockLevelRepository, InMemoryMovementRepository and FixedClock, each implementing its port

**What to do**

Write InMemoryStockLevelRepository, InMemoryMovementRepository and FixedClock in `apps/api/test/unit/fakes/` as small classes that keep their data in memory and implement the port interfaces from `apps/api/src/application/ports/`. Where a real adapter enforces a rule that tests rely on, the fake enforces it too, such as unique codes or finding a movement by idempotency key.

Add a contract test per port that runs against any implementation. The fake passes it now, and the Drizzle implementation must pass the same test in the repository sub-task of this task.

- **Refs:** EPIC-1 › STORY-4 › TASK-4.1 · USC-003
- **Where:** `apps/api/test/unit/fakes/`
- **Done when:** The fakes pass the shared contract tests for their ports, and the build, lint and tests still pass
- **Commit:** `SUB-4.1.2: Add in-memory fakes for Receive stock`

---

## SUB-4.1.3 Implement StockLevel.receive: adds the quantity and returns the receipt movement with its reference

**What to do**

In `apps/api/src/domain/`, replace the NotImplementedError in StockLevel.receive with the behaviour: adds the quantity and returns the receipt movement with its reference. Keep the rules inside the entity or aggregate, so no use case can change state around them (CONV-002), and throw the domain errors from `apps/api/src/domain/errors.ts` with their context.

The rules to hold, from step 1: the quantity on hand changes only through a stock movement. Add domain unit tests for every rule you implement, including the refusals. No NestJS, Drizzle or other framework imports.

- **Refs:** EPIC-1 › STORY-4 › TASK-4.1 · USC-003, ENT-003, ENT-004, CONV-002
- **Where:** `apps/api/src/domain/`
- **Done when:** The domain unit tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-4.1.3: Implement StockLevel.receive`

---

## SUB-4.1.4 Implement RecordReceipt: staff assigned to the location only; refuse an inactive SKU or location; one transaction that locks the stock row

**What to do**

In `apps/api/src/application/`, replace the NotImplementedError in RecordReceipt. The rules: staff assigned to the location only; refuse an inactive SKU or location; one transaction that locks the stock row. Take the actor as the first argument and check it before loading anything; load what you need through the ports, let the domain decide, and save inside `TransactionRunner` when the use case changes data.

Turn the expected failures from SUB-4.1.1 into normal tests (`test.fails` to `test`) and make them pass without changing what they assert. If a test turns out to be wrong, fix it in a separate commit with a reason, not silently in this one.

- **Refs:** EPIC-1 › STORY-4 › TASK-4.1 · USC-003, ACC-008, ENT-005
- **Where:** `apps/api/src/application/`
- **Done when:** Every unit test from SUB-4.1.1 passes, and the build, lint and tests still pass
- **Commit:** `SUB-4.1.4: Implement RecordReceipt`

---

## SUB-4.1.5 Add the endpoint POST /api/receipts (API-004): ReceiptRequest validated, 201 with MovementResult, and the errors unauthenticated, not_assigned, sku_inactive, location_inactive, validation_failed

**What to do**

In `apps/api/src/adapters/http/`, fill in the controller method for `POST /api/receipts` (API-004): validate the body with the `ReceiptRequest` schema from `packages/shared`, call the use case with the actor from the guard, and answer 201 with `MovementResult`. It is a movement endpoint, so the idempotency check from SUB-1.5.4 applies. The controller holds no business rules; it converts input and output only (2.4).

Add HTTP tests with the use case faked, for the success and every error in the contract: 401 `unauthenticated`; 403 `not_assigned`; 409 `sku_inactive`; 409 `location_inactive`; 422 `validation_failed`. Compare request and response with the `recordReceipt` operation in `step-4-deliverables/api/openapi.yaml`.

- **Refs:** EPIC-1 › STORY-4 › TASK-4.1 · API-004, USC-003, ReceiptRequest, MovementResult
- **Where:** `apps/api/src/adapters/http/`, `step-4-deliverables/api/openapi.yaml` (`recordReceipt`)
- **Done when:** HTTP tests cover 201 and every listed error, and the build, lint and tests still pass
- **Commit:** `SUB-4.1.5: Add the endpoint POST /api/receipts (API-004)`

---

## SUB-4.1.6 Implement the repository layer: DrizzleStockLevelRepository and DrizzleMovementRepository, which lock the row with SELECT ... FOR UPDATE, create it on the first receipt and append the movement

**What to do**

Implement the repository layer: DrizzleStockLevelRepository and DrizzleMovementRepository, which lock the row with SELECT ... FOR UPDATE, create it on the first receipt and append the movement. Work in `apps/api/src/adapters/persistence/`, and test in `apps/api/test/integration/` against PostgreSQL with the harness from SUB-1.4.5. Load the stock row with SELECT ... FOR UPDATE inside the use case's transaction, insert it with on hand 0 when it does not exist yet, and append the movement in the same transaction (ADR-003, CONV-003). Test that a receipt and its movement are both rolled back when either fails.

Run the port contract tests from this task against the Drizzle implementation as well as the fake. Keep SQL details here: no Drizzle types leak into application or domain (2.6). If a test needs two connections at the same time, use the harness's opt-out from the per-test rollback.

- **Refs:** EPIC-1 › STORY-4 › TASK-4.1 · USC-003, stock_levels, stock_movements, ADR-003, CONV-003
- **Where:** `apps/api/src/adapters/persistence/`, `apps/api/test/integration/`
- **Done when:** The integration tests pass on PostgreSQL, and the build, lint and tests still pass
- **Commit:** `SUB-4.1.6: Implement the stock level and movement repositories`
