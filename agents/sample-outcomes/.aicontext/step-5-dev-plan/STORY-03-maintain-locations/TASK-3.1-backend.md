# TASK-3.1 Backend: create and update locations through POST and PATCH /api/locations, refusing to deactivate one that holds stock

[EPIC-1 Inventory management](../index.md) › STORY-3 Maintain locations › TASK-3.1

> As an inventory manager, I want that each location to be maintained and not to be deactivated while it still holds stock so that no stock drops out of the records.

- Requirement: REQ-002 Managers maintain locations
- Use case: USC-002 · Endpoints: API-003, API-010
- Previous: [TASK-2.2](../STORY-02-maintain-skus/TASK-2.2-frontend.md) · Next: [TASK-3.2](../STORY-03-maintain-locations/TASK-3.2-frontend.md)

## Sub-tasks

- [ ] [SUB-3.1.1](#sub-311-write-failing-unit-tests-for-maintain-locations-usc-002-from-its-acceptance-criteria-mocking-locationrepository-and-stocklevelrepository) Write failing unit tests for Maintain locations (USC-002) from its acceptance criteria, mocking LocationRepository and StockLevelRepository
- [ ] [SUB-3.1.2](#sub-312-create-the-in-memory-fake-inmemorylocationrepository-implementing-its-port) Create the in-memory fake InMemoryLocationRepository, implementing its port
- [ ] [SUB-3.1.3](#sub-313-implement-location-create-and-deactivate-deactivation-is-refused-while-stock-is-on-hand-listing-the-skus) Implement Location: create and deactivate; deactivation is refused while stock is on hand, listing the SKUs
- [ ] [SUB-3.1.4](#sub-314-implement-createlocation-and-updatelocation-managers-only-check-stock-on-hand-before-deactivating) Implement CreateLocation and UpdateLocation: managers only; check stock on hand before deactivating
- [ ] [SUB-3.1.5](#sub-315-add-the-endpoint-post-apilocations-api-003-newlocationrequest-validated-201-with-locationdto-and-the-errors-unauthenticated-forbidden-location_code_taken-validation_failed) Add the endpoint POST /api/locations (API-003): NewLocationRequest validated, 201 with LocationDto, and the errors unauthenticated, forbidden, location_code_taken, validation_failed
- [ ] [SUB-3.1.6](#sub-316-add-the-endpoint-patch-apilocationslocationid-api-010-locationpatchrequest-validated-200-with-locationdto-and-the-errors-unauthenticated-forbidden-location_not_found-location_has_stock-validation_failed) Add the endpoint PATCH /api/locations/{locationId} (API-010): LocationPatchRequest validated, 200 with LocationDto, and the errors unauthenticated, forbidden, location_not_found, location_has_stock, validation_failed
- [ ] [SUB-3.1.7](#sub-317-implement-the-repository-layer-drizzlelocationrepository-and-the-query-for-stock-still-held-at-a-location) Implement the repository layer: DrizzleLocationRepository, and the query for stock still held at a location

---

## SUB-3.1.1 Write failing unit tests for Maintain locations (USC-002) from its acceptance criteria, mocking LocationRepository and StockLevelRepository

**What to do**

Create the unit tests for Maintain locations in `apps/api/test/unit/locations/`, one test per acceptance criterion, using its Given-When-Then as arrange, act and assert:

- **ACC-004:** given a signed-in manager, when they create a location with a new code and name, then staff can be assigned to it.
- **ACC-005:** given a location that still holds stock, when a manager deactivates it, then it is refused with the SKUs still on hand.

Construct the use case with mocks of LocationRepository and StockLevelRepository, and assert both the result and the calls to the ports, for example that nothing is saved when a criterion says the request is refused. Commit them as expected failures with vitest's `test.fails`, so they fail only because the use case still throws NotImplementedError while the suite stays green. The use case sub-task turns them into normal tests. Do not implement anything in this commit.

- **Refs:** EPIC-1 › STORY-3 › TASK-3.1 · USC-002, ACC-004, ACC-005
- **Where:** `apps/api/test/unit/locations/`
- **Done when:** The new tests are committed as expected failures (`test.fails`) and fail only because the behaviour is missing, and the build, lint and tests still pass
- **Commit:** `SUB-3.1.1: Add expected-failure unit tests for Maintain locations`

---

## SUB-3.1.2 Create the in-memory fake InMemoryLocationRepository, implementing its port

**What to do**

Write InMemoryLocationRepository in `apps/api/test/unit/fakes/` as small classes that keep their data in memory and implement the port interfaces from `apps/api/src/application/ports/`. Where a real adapter enforces a rule that tests rely on, the fake enforces it too, such as unique codes or finding a movement by idempotency key.

Add a contract test per port that runs against any implementation. The fake passes it now, and the Drizzle implementation must pass the same test in the repository sub-task of this task.

- **Refs:** EPIC-1 › STORY-3 › TASK-3.1 · USC-002
- **Where:** `apps/api/test/unit/fakes/`
- **Done when:** The fakes pass the shared contract tests for their ports, and the build, lint and tests still pass
- **Commit:** `SUB-3.1.2: Add in-memory fakes for Maintain locations`

---

## SUB-3.1.3 Implement Location: create and deactivate; deactivation is refused while stock is on hand, listing the SKUs

**What to do**

In `apps/api/src/domain/`, replace the NotImplementedError in Location with the behaviour: create and deactivate; deactivation is refused while stock is on hand, listing the SKUs. Keep the rules inside the entity or aggregate, so no use case can change state around them (CONV-002), and throw the domain errors from `apps/api/src/domain/errors.ts` with their context.

The rules to hold, from step 1: a location that still holds stock cannot be deactivated. Add domain unit tests for every rule you implement, including the refusals. No NestJS, Drizzle or other framework imports.

- **Refs:** EPIC-1 › STORY-3 › TASK-3.1 · USC-002, ENT-002, ACC-005
- **Where:** `apps/api/src/domain/`
- **Done when:** The domain unit tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-3.1.3: Implement Location`

---

## SUB-3.1.4 Implement CreateLocation and UpdateLocation: managers only; check stock on hand before deactivating

**What to do**

In `apps/api/src/application/`, replace the NotImplementedError in CreateLocation and UpdateLocation. The rules: managers only; check stock on hand before deactivating. Take the actor as the first argument and check it before loading anything; load what you need through the ports, let the domain decide, and save inside `TransactionRunner` when the use case changes data.

Turn the expected failures from SUB-3.1.1 into normal tests (`test.fails` to `test`) and make them pass without changing what they assert. If a test turns out to be wrong, fix it in a separate commit with a reason, not silently in this one.

- **Refs:** EPIC-1 › STORY-3 › TASK-3.1 · USC-002, ACC-005, ENT-005
- **Where:** `apps/api/src/application/`
- **Done when:** Every unit test from SUB-3.1.1 passes, and the build, lint and tests still pass
- **Commit:** `SUB-3.1.4: Implement CreateLocation and UpdateLocation`

---

## SUB-3.1.5 Add the endpoint POST /api/locations (API-003): NewLocationRequest validated, 201 with LocationDto, and the errors unauthenticated, forbidden, location_code_taken, validation_failed

**What to do**

In `apps/api/src/adapters/http/`, fill in the controller method for `POST /api/locations` (API-003): validate the body with the `NewLocationRequest` schema from `packages/shared`, call the use case with the actor from the guard, and answer 201 with `LocationDto`. The controller holds no business rules; it converts input and output only (2.4).

Add HTTP tests with the use case faked, for the success and every error in the contract: 401 `unauthenticated`; 403 `forbidden`; 409 `location_code_taken`; 422 `validation_failed`. Compare request and response with the `createLocation` operation in `step-4-deliverables/api/openapi.yaml`.

- **Refs:** EPIC-1 › STORY-3 › TASK-3.1 · API-003, USC-002, NewLocationRequest, LocationDto
- **Where:** `apps/api/src/adapters/http/`, `step-4-deliverables/api/openapi.yaml` (`createLocation`)
- **Done when:** HTTP tests cover 201 and every listed error, and the build, lint and tests still pass
- **Commit:** `SUB-3.1.5: Add the endpoint POST /api/locations (API-003)`

---

## SUB-3.1.6 Add the endpoint PATCH /api/locations/{locationId} (API-010): LocationPatchRequest validated, 200 with LocationDto, and the errors unauthenticated, forbidden, location_not_found, location_has_stock, validation_failed

**What to do**

In `apps/api/src/adapters/http/`, fill in the controller method for `PATCH /api/locations/{locationId}` (API-010): validate the body with the `LocationPatchRequest` schema from `packages/shared`, call the use case with the actor from the guard, and answer 200 with `LocationDto`. The controller holds no business rules; it converts input and output only (2.4).

Add HTTP tests with the use case faked, for the success and every error in the contract: 401 `unauthenticated`; 403 `forbidden`; 404 `location_not_found`; 409 `location_has_stock`; 422 `validation_failed`. Compare request and response with the `updateLocation` operation in `step-4-deliverables/api/openapi.yaml`.

- **Refs:** EPIC-1 › STORY-3 › TASK-3.1 · API-010, USC-002, LocationPatchRequest, LocationDto
- **Where:** `apps/api/src/adapters/http/`, `step-4-deliverables/api/openapi.yaml` (`updateLocation`)
- **Done when:** HTTP tests cover 200 and every listed error, and the build, lint and tests still pass
- **Commit:** `SUB-3.1.6: Add the endpoint PATCH /api/locations/{locationId} (API-010)`

---

## SUB-3.1.7 Implement the repository layer: DrizzleLocationRepository, and the query for stock still held at a location

**What to do**

Implement the repository layer: DrizzleLocationRepository, and the query for stock still held at a location. Work in `apps/api/src/adapters/persistence/`, and test in `apps/api/test/integration/` against PostgreSQL with the harness from SUB-1.4.5. The stock-held query returns the SKUs with on hand above zero at the location, which the deactivation refusal lists (ACC-005).

Run the port contract tests from this task against the Drizzle implementation as well as the fake. Keep SQL details here: no Drizzle types leak into application or domain (2.6). If a test needs two connections at the same time, use the harness's opt-out from the per-test rollback.

- **Refs:** EPIC-1 › STORY-3 › TASK-3.1 · USC-002, locations, stock_levels, ACC-005
- **Where:** `apps/api/src/adapters/persistence/`, `apps/api/test/integration/`
- **Done when:** The integration tests pass on PostgreSQL, and the build, lint and tests still pass
- **Commit:** `SUB-3.1.7: Implement DrizzleLocationRepository and the stock-held query`
