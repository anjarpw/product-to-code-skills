# TASK-1.3 Lay out the folders and contracts, with every class throwing a not-implemented error

[EPIC-1 Inventory management](../index.md) › STORY-1 Setup › TASK-1.3

> As the development team, I want that the repository to be scaffolded with its domain model, contracts, database and sign-in in place, with every gate green, so that each story can be built test first, from the inside out.

- Requirement: none
- Use case: none · Endpoints: none
- Previous: [TASK-1.2](../STORY-01-setup/TASK-1.2-domain-model.md) · Next: [TASK-1.4](../STORY-01-setup/TASK-1.4-database.md)

## Sub-tasks

- [ ] [SUB-1.3.1](#sub-131-create-the-folders-from-step-3s-folder-structure-with-a-features-folder-each-for-skus-locations-movements-and-stock) Create the folders from step 3's folder structure, with a features folder each for skus, locations, movements and stock
- [ ] [SUB-1.3.2](#sub-132-add-the-shared-request-schemas-newskurequest-skupatchrequest-newlocationrequest-locationpatchrequest-receiptrequest-issuerequest-transferrequest-adjustmentrequest-plus-the-stock-and-movement-filters) Add the shared request schemas: NewSkuRequest, SkuPatchRequest, NewLocationRequest, LocationPatchRequest, ReceiptRequest, IssueRequest, TransferRequest, AdjustmentRequest, plus the stock and movement filters
- [ ] [SUB-1.3.3](#sub-133-add-the-response-types-errorbody-fielderror-skudto-locationdto-movementdto-movementresult-transferresult-adjustmentresult-stockleveldto-stocklevelpage-movementpage) Add the response types: ErrorBody, FieldError, SkuDto, LocationDto, MovementDto, MovementResult, TransferResult, AdjustmentResult, StockLevelDto, StockLevelPage, MovementPage
- [ ] [SUB-1.3.4](#sub-134-create-the-ports-skurepository-locationrepository-stocklevelrepository-lock-rows-for-update-movementrepository-append-and-find-by-idempotency-key-no-update-or-delete-userrepository-clock-and-transactionrunner) Create the ports: SkuRepository, LocationRepository, StockLevelRepository (lock rows for update), MovementRepository (append and find by idempotency key, no update or delete), UserRepository, Clock and TransactionRunner
- [ ] [SUB-1.3.5](#sub-135-create-use-case-classes-that-throw-a-not-implemented-error-createsku-updatesku-createlocation-updatelocation-recordreceipt-recordissue-recordtransfer-recordadjustment-liststocklevels-listmovements) Create use case classes that throw a not-implemented error: CreateSku, UpdateSku, CreateLocation, UpdateLocation, RecordReceipt, RecordIssue, RecordTransfer, RecordAdjustment, ListStockLevels, ListMovements
- [ ] [SUB-1.3.6](#sub-136-create-adapter-stubs-a-controller-method-for-each-of-the-10-endpoints-and-a-drizzle-repository-for-each-port-throwing-a-not-implemented-error) Create adapter stubs: a controller method for each of the 10 endpoints and a Drizzle repository for each port, throwing a not-implemented error
- [ ] [SUB-1.3.7](#sub-137-wire-the-composition-root-nestjs-modules-that-bind-each-port-to-its-adapter) Wire the composition root: NestJS modules that bind each port to its adapter

---

## SUB-1.3.1 Create the folders from step 3's folder structure, with a features folder each for skus, locations, movements and stock

**What to do**

Create the empty folder structure from step 3, with an `index.ts` where a folder needs a public entry point:
- in `apps/api/src`: `domain`, `application/ports`, `adapters/http`, `adapters/persistence` and `infrastructure/modules`
- in `apps/web/src`: `features/skus`, `features/locations`, `features/movements`, `features/stock`, `ui`, `api-client` and `app`
- `packages/shared/src/schemas`

Run `npx depcruise apps packages` to confirm the boundary rules from SUB-1.1.10 and SUB-1.1.11 match the real folders.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.3 · ADR-006
- **Where:** `apps/api/src/*`, `apps/web/src/features/*`, `packages/shared/src`
- **Done when:** `npx depcruise apps packages` passes, and the build, lint and tests still pass
- **Commit:** `SUB-1.3.1: Create the folders`

---

## SUB-1.3.2 Add the shared request schemas: NewSkuRequest, SkuPatchRequest, NewLocationRequest, LocationPatchRequest, ReceiptRequest, IssueRequest, TransferRequest, AdjustmentRequest, plus the stock and movement filters

**What to do**

In `packages/shared/src/schemas/`, write a zod schema for each request body in step 2: NewSkuRequest, SkuPatchRequest, NewLocationRequest, LocationPatchRequest, ReceiptRequest, IssueRequest, TransferRequest and AdjustmentRequest. Also write one for each list filter (SKU, location, dates, cursor and limit up to 200). Quantities are positive integers, and the field names are exactly those in the DTOs.

Export the inferred types. Unit-test each schema with the example from `step-4-deliverables/api/openapi.yaml`, plus one invalid case such as a quantity of 0.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.3 · NewSkuRequest, SkuPatchRequest, NewLocationRequest, LocationPatchRequest, ReceiptRequest, IssueRequest, TransferRequest, AdjustmentRequest
- **Where:** `packages/shared/src/schemas/`
- **Done when:** Unit tests parse each schema's example from the OpenAPI contract and reject a non-positive quantity, and the build, lint and tests still pass
- **Commit:** `SUB-1.3.2: Add the shared request schemas`

---

## SUB-1.3.3 Add the response types: ErrorBody, FieldError, SkuDto, LocationDto, MovementDto, MovementResult, TransferResult, AdjustmentResult, StockLevelDto, StockLevelPage, MovementPage

**What to do**

In `packages/shared/src/dtos.ts`, write a TypeScript type for every response DTO in step 2: ErrorBody and FieldError, SkuDto, LocationDto, MovementDto, MovementResult, TransferResult, AdjustmentResult, StockLevelDto, StockLevelPage and MovementPage. The pages have `items` and `nextCursor`, as in the API conventions.

These are types only, with no logic. Check them against the schemas in the OpenAPI contract.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.3 · ErrorBody, FieldError, SkuDto, LocationDto, MovementDto, MovementResult, TransferResult, AdjustmentResult, StockLevelDto, StockLevelPage, MovementPage
- **Where:** `packages/shared/src/dtos.ts`
- **Done when:** The types compile and match the schemas in the OpenAPI contract, and the build, lint and tests still pass
- **Commit:** `SUB-1.3.3: Add the response types`

---

## SUB-1.3.4 Create the ports: SkuRepository, LocationRepository, StockLevelRepository (lock rows for update), MovementRepository (append and find by idempotency key, no update or delete), UserRepository, Clock and TransactionRunner

**What to do**

In `apps/api/src/application/ports/`, declare the interfaces the use cases depend on (2.9):
- `SkuRepository` and `LocationRepository`
- `StockLevelRepository`, including a method that loads and locks rows for update (ADR-003)
- `MovementRepository`, with append, find by idempotency key and the read methods, and deliberately no update or delete (ADR-004)
- `UserRepository`, `Clock`, and `TransactionRunner`, which runs a function in one transaction

Interfaces only. `npx depcruise` must confirm that application imports nothing but domain.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.3 · ADR-003, ADR-004, ADR-007
- **Where:** `apps/api/src/application/ports/`
- **Done when:** Interfaces only; `npx depcruise` confirms application imports only domain, and the build, lint and tests still pass
- **Commit:** `SUB-1.3.4: Create the ports`

---

## SUB-1.3.5 Create use case classes that throw a not-implemented error: CreateSku, UpdateSku, CreateLocation, UpdateLocation, RecordReceipt, RecordIssue, RecordTransfer, RecordAdjustment, ListStockLevels, ListMovements

**What to do**

Create one class per use case in `apps/api/src/application/`: CreateSku, UpdateSku, CreateLocation, UpdateLocation, RecordReceipt, RecordIssue, RecordTransfer, RecordAdjustment, ListStockLevels and ListMovements. Each takes its ports in the constructor and has an `execute(actor, input)` method with typed input and output, whose body throws `NotImplementedError`.

The build must pass. Behaviour comes one task at a time, starting with TASK-2.1.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.3 · USC-001, USC-002, USC-003, USC-004, USC-005, USC-006, USC-007
- **Where:** `apps/api/src/application/`
- **Done when:** It compiles; each use case throws NotImplementedError, and the build, lint and tests still pass
- **Commit:** `SUB-1.3.5: Create use case classes that throw a not-implemented error`

---

## SUB-1.3.6 Create adapter stubs: a controller method for each of the 10 endpoints and a Drizzle repository for each port, throwing a not-implemented error

**What to do**

Create the adapters as stubs:
- One NestJS controller method per endpoint in step 2 (API-001 to API-010) in `apps/api/src/adapters/http/`, at the right method and path, calling its use case.
- One Drizzle repository class per port in `apps/api/src/adapters/persistence/`, implementing the interface, with every method throwing `NotImplementedError`.

Add one HTTP test per endpoint that only proves the route exists and reaches the stub.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.3 · API-001, API-002, API-003, API-010, API-004, API-005, API-006, API-007, API-008, API-009
- **Where:** `apps/api/src/adapters/http/`, `apps/api/src/adapters/persistence/`
- **Done when:** An HTTP test reaches each endpoint's stub, which fails with NotImplementedError, and the build, lint and tests still pass
- **Commit:** `SUB-1.3.6: Create adapter stubs`

---

## SUB-1.3.7 Wire the composition root: NestJS modules that bind each port to its adapter

**What to do**

In `apps/api/src/infrastructure/modules/`, write the NestJS modules that bind each port to its Drizzle adapter, and each use case to its ports. This is the only place that creates adapters (2.12).

Start the API and check that it boots and every route is registered. `npx depcruise` must show that nothing outside infrastructure imports an adapter.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.3
- **Where:** `apps/api/src/infrastructure/modules/`
- **Done when:** The API boots; nothing outside infrastructure creates an adapter, and the build, lint and tests still pass
- **Commit:** `SUB-1.3.7: Wire the composition root`
