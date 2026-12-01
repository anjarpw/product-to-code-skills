# TASK-2.1 Backend: create and update SKUs through POST and PATCH /api/skus, with the unique code enforced by the database

[EPIC-1 Inventory management](../index.md) › STORY-2 Maintain SKUs › TASK-2.1

> As an inventory manager, I want that the product list to be maintained with a unique code per SKU, including which SKUs can still be moved, so that stock is recorded against the right products.

- Requirement: REQ-001 Managers maintain SKUs
- Use case: USC-001 · Endpoints: API-001, API-002
- Previous: [TASK-1.6](../STORY-01-setup/TASK-1.6-frontend-shell.md) · Next: [TASK-2.2](../STORY-02-maintain-skus/TASK-2.2-frontend.md)

## Sub-tasks

- [ ] [SUB-2.1.1](#sub-211-write-failing-unit-tests-for-maintain-skus-usc-001-from-its-acceptance-criteria-mocking-skurepository) Write failing unit tests for Maintain SKUs (USC-001) from its acceptance criteria, mocking SkuRepository
- [ ] [SUB-2.1.2](#sub-212-create-the-in-memory-fake-inmemoryskurepository-implementing-its-port) Create the in-memory fake InMemorySkuRepository, implementing its port
- [ ] [SUB-2.1.3](#sub-213-implement-sku-create-and-deactivate-an-inactive-sku-reports-that-it-cannot-move) Implement Sku: create and deactivate; an inactive SKU reports that it cannot move
- [ ] [SUB-2.1.4](#sub-214-implement-createsku-and-updatesku-managers-only-refuse-a-code-already-taken) Implement CreateSku and UpdateSku: managers only; refuse a code already taken
- [ ] [SUB-2.1.5](#sub-215-add-the-endpoint-post-apiskus-api-001-newskurequest-validated-201-with-skudto-and-the-errors-unauthenticated-forbidden-sku_code_taken-validation_failed) Add the endpoint POST /api/skus (API-001): NewSkuRequest validated, 201 with SkuDto, and the errors unauthenticated, forbidden, sku_code_taken, validation_failed
- [ ] [SUB-2.1.6](#sub-216-add-the-endpoint-patch-apiskusskuid-api-002-skupatchrequest-validated-200-with-skudto-and-the-errors-unauthenticated-forbidden-sku_not_found-validation_failed) Add the endpoint PATCH /api/skus/{skuId} (API-002): SkuPatchRequest validated, 200 with SkuDto, and the errors unauthenticated, forbidden, sku_not_found, validation_failed
- [ ] [SUB-2.1.7](#sub-217-implement-the-repository-layer-drizzleskurepository-with-the-unique-code-enforced-by-the-database) Implement the repository layer: DrizzleSkuRepository, with the unique code enforced by the database

---

## SUB-2.1.1 Write failing unit tests for Maintain SKUs (USC-001) from its acceptance criteria, mocking SkuRepository

**What to do**

Create the unit tests for Maintain SKUs in `apps/api/test/unit/skus/`, one test per acceptance criterion, using its Given-When-Then as arrange, act and assert:

- **ACC-001:** given a signed-in manager, when they create a SKU with a new code, a name and a unit, then the SKU is active and can be received.
- **ACC-002:** given a SKU with code A-100, when a manager creates another SKU with code A-100, then it is refused and no SKU is created.
- **ACC-003:** given an inactive SKU, when staff try to receive, issue or transfer it, then the movement is refused.

Construct the use case with mocks of SkuRepository, and assert both the result and the calls to the ports, for example that nothing is saved when a criterion says the request is refused. Commit them as expected failures with vitest's `test.fails`, so they fail only because the use case still throws NotImplementedError while the suite stays green. The use case sub-task turns them into normal tests. Do not implement anything in this commit.

- **Refs:** EPIC-1 › STORY-2 › TASK-2.1 · USC-001, ACC-001, ACC-002, ACC-003
- **Where:** `apps/api/test/unit/skus/`
- **Done when:** The new tests are committed as expected failures (`test.fails`) and fail only because the behaviour is missing, and the build, lint and tests still pass
- **Commit:** `SUB-2.1.1: Add expected-failure unit tests for Maintain SKUs`

---

## SUB-2.1.2 Create the in-memory fake InMemorySkuRepository, implementing its port

**What to do**

Write InMemorySkuRepository in `apps/api/test/unit/fakes/` as small classes that keep their data in memory and implement the port interfaces from `apps/api/src/application/ports/`. Where a real adapter enforces a rule that tests rely on, the fake enforces it too, such as unique codes or finding a movement by idempotency key.

Add a contract test per port that runs against any implementation. The fake passes it now, and the Drizzle implementation must pass the same test in the repository sub-task of this task.

- **Refs:** EPIC-1 › STORY-2 › TASK-2.1 · USC-001
- **Where:** `apps/api/test/unit/fakes/`
- **Done when:** The fakes pass the shared contract tests for their ports, and the build, lint and tests still pass
- **Commit:** `SUB-2.1.2: Add in-memory fakes for Maintain SKUs`

---

## SUB-2.1.3 Implement Sku: create and deactivate; an inactive SKU reports that it cannot move

**What to do**

In `apps/api/src/domain/`, replace the NotImplementedError in Sku with the behaviour: create and deactivate; an inactive SKU reports that it cannot move. Keep the rules inside the entity or aggregate, so no use case can change state around them (CONV-002), and throw the domain errors from `apps/api/src/domain/errors.ts` with their context.

The rules to hold, from step 1: an inactive SKU cannot be received, issued or transferred. Add domain unit tests for every rule you implement, including the refusals. No NestJS, Drizzle or other framework imports.

- **Refs:** EPIC-1 › STORY-2 › TASK-2.1 · USC-001, ENT-001, ACC-003
- **Where:** `apps/api/src/domain/`
- **Done when:** The domain unit tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-2.1.3: Implement Sku`

---

## SUB-2.1.4 Implement CreateSku and UpdateSku: managers only; refuse a code already taken

**What to do**

In `apps/api/src/application/`, replace the NotImplementedError in CreateSku and UpdateSku. The rules: managers only; refuse a code already taken. Take the actor as the first argument and check it before loading anything; load what you need through the ports, let the domain decide, and save inside `TransactionRunner` when the use case changes data.

Turn the expected failures from SUB-2.1.1 into normal tests (`test.fails` to `test`) and make them pass without changing what they assert. If a test turns out to be wrong, fix it in a separate commit with a reason, not silently in this one.

- **Refs:** EPIC-1 › STORY-2 › TASK-2.1 · USC-001, ACC-002, ENT-005
- **Where:** `apps/api/src/application/`
- **Done when:** Every unit test from SUB-2.1.1 passes, and the build, lint and tests still pass
- **Commit:** `SUB-2.1.4: Implement CreateSku and UpdateSku`

---

## SUB-2.1.5 Add the endpoint POST /api/skus (API-001): NewSkuRequest validated, 201 with SkuDto, and the errors unauthenticated, forbidden, sku_code_taken, validation_failed

**What to do**

In `apps/api/src/adapters/http/`, fill in the controller method for `POST /api/skus` (API-001): validate the body with the `NewSkuRequest` schema from `packages/shared`, call the use case with the actor from the guard, and answer 201 with `SkuDto`. The controller holds no business rules; it converts input and output only (2.4).

Add HTTP tests with the use case faked, for the success and every error in the contract: 401 `unauthenticated`; 403 `forbidden`; 409 `sku_code_taken`; 422 `validation_failed`. Compare request and response with the `createSku` operation in `step-4-deliverables/api/openapi.yaml`.

- **Refs:** EPIC-1 › STORY-2 › TASK-2.1 · API-001, USC-001, NewSkuRequest, SkuDto
- **Where:** `apps/api/src/adapters/http/`, `step-4-deliverables/api/openapi.yaml` (`createSku`)
- **Done when:** HTTP tests cover 201 and every listed error, and the build, lint and tests still pass
- **Commit:** `SUB-2.1.5: Add the endpoint POST /api/skus (API-001)`

---

## SUB-2.1.6 Add the endpoint PATCH /api/skus/{skuId} (API-002): SkuPatchRequest validated, 200 with SkuDto, and the errors unauthenticated, forbidden, sku_not_found, validation_failed

**What to do**

In `apps/api/src/adapters/http/`, fill in the controller method for `PATCH /api/skus/{skuId}` (API-002): validate the body with the `SkuPatchRequest` schema from `packages/shared`, call the use case with the actor from the guard, and answer 200 with `SkuDto`. The controller holds no business rules; it converts input and output only (2.4).

Add HTTP tests with the use case faked, for the success and every error in the contract: 401 `unauthenticated`; 403 `forbidden`; 404 `sku_not_found`; 422 `validation_failed`. Compare request and response with the `updateSku` operation in `step-4-deliverables/api/openapi.yaml`.

- **Refs:** EPIC-1 › STORY-2 › TASK-2.1 · API-002, USC-001, SkuPatchRequest, SkuDto
- **Where:** `apps/api/src/adapters/http/`, `step-4-deliverables/api/openapi.yaml` (`updateSku`)
- **Done when:** HTTP tests cover 200 and every listed error, and the build, lint and tests still pass
- **Commit:** `SUB-2.1.6: Add the endpoint PATCH /api/skus/{skuId} (API-002)`

---

## SUB-2.1.7 Implement the repository layer: DrizzleSkuRepository, with the unique code enforced by the database

**What to do**

Implement the repository layer: DrizzleSkuRepository, with the unique code enforced by the database. Work in `apps/api/src/adapters/persistence/`, and test in `apps/api/test/integration/` against PostgreSQL with the harness from SUB-1.4.5. Map unique-violation errors on the code column to SkuCodeTaken, so ACC-002 holds even when two managers create the same code at once.

Run the port contract tests from this task against the Drizzle implementation as well as the fake. Keep SQL details here: no Drizzle types leak into application or domain (2.6). If a test needs two connections at the same time, use the harness's opt-out from the per-test rollback.

- **Refs:** EPIC-1 › STORY-2 › TASK-2.1 · USC-001, skus, ACC-002
- **Where:** `apps/api/src/adapters/persistence/`, `apps/api/test/integration/`
- **Done when:** The integration tests pass on PostgreSQL, and the build, lint and tests still pass
- **Commit:** `SUB-2.1.7: Implement DrizzleSkuRepository`
