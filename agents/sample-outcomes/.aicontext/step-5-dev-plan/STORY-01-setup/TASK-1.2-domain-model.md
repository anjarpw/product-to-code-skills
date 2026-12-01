# TASK-1.2 Model the domain in plain TypeScript: entities, value objects and errors

[EPIC-1 Inventory management](../index.md) › STORY-1 Setup › TASK-1.2

> As the development team, I want that the repository to be scaffolded with its domain model, contracts, database and sign-in in place, with every gate green, so that each story can be built test first, from the inside out.

- Requirement: none
- Use case: none · Endpoints: none
- Previous: [TASK-1.1](../STORY-01-setup/TASK-1.1-scaffold.md) · Next: [TASK-1.3](../STORY-01-setup/TASK-1.3-contracts.md)

## Sub-tasks

- [ ] [SUB-1.2.1](#sub-121-create-the-value-objects-quantity-whole-positive-units-skucode-and-locationcode) Create the value objects Quantity (whole, positive units), SkuCode and LocationCode
- [ ] [SUB-1.2.2](#sub-122-create-the-sku-entity-with-code-name-unit-and-the-active-and-inactive-states) Create the Sku entity with code, name, unit and the active and inactive states
- [ ] [SUB-1.2.3](#sub-123-create-the-location-entity-with-code-name-and-the-active-and-inactive-states) Create the Location entity with code, name and the active and inactive states
- [ ] [SUB-1.2.4](#sub-124-create-the-stocklevel-aggregate-with-on-hand-and-the-method-signatures-receive-issue-transferout-transferin-and-adjustto-each-throwing-a-not-implemented-error) Create the StockLevel aggregate with on hand and the method signatures receive, issue, transferOut, transferIn and adjustTo, each throwing a not-implemented error
- [ ] [SUB-1.2.5](#sub-125-create-the-movement-entity-with-the-five-movement-types-transfer-id-and-idempotency-key) Create the Movement entity with the five movement types, transfer ID and idempotency key
- [ ] [SUB-1.2.6](#sub-126-create-the-user-and-the-actor-role-staff-manager-auditor-and-assigned-locations) Create the User and the actor: role (staff, manager, auditor) and assigned locations
- [ ] [SUB-1.2.7](#sub-127-create-the-domain-errors-from-the-api-error-codes-insufficientstock-skuinactive-locationinactive-samelocation-reasonrequired-locationhasstock-skucodetaken-locationcodetaken-notassigned-forbidden) Create the domain errors from the API error codes: InsufficientStock, SkuInactive, LocationInactive, SameLocation, ReasonRequired, LocationHasStock, SkuCodeTaken, LocationCodeTaken, NotAssigned, Forbidden

---

## SUB-1.2.1 Create the value objects Quantity (whole, positive units), SkuCode and LocationCode

**What to do**

Create three small immutable value objects in `apps/api/src/domain/value-objects/` (CONV-001): `Quantity`, a whole number greater than zero (QRQ-001 says whole units only); `SkuCode` and `LocationCode`, trimmed, non-empty text. Each has a static `create` that refuses invalid input with a domain error, and an `equals` method.

Unit-test each one with valid values and every invalid kind: zero, negative, fractional, empty and whitespace. No other domain code uses them yet.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.2 · CONV-001, ENT-001, ENT-002
- **Where:** `apps/api/src/domain/value-objects/`
- **Done when:** Unit tests accept valid values and refuse zero, negative, fractional and empty ones, and the build, lint and tests still pass
- **Commit:** `SUB-1.2.1: Create the value objects Quantity (whole`

---

## SUB-1.2.2 Create the Sku entity with code, name, unit and the active and inactive states

**What to do**

Create the `Sku` entity in `apps/api/src/domain/sku.ts` with id, `SkuCode`, name, unit and an active flag, using the attribute names from ENT-001. A new SKU is active. Add `isActive()`, but no behaviour that changes the SKU yet; that belongs to TASK-2.1.

Unit-test only that a new SKU is active and exposes its code. Plain TypeScript: no NestJS or Drizzle imports.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.2 · ENT-001
- **Where:** `apps/api/src/domain/sku.ts`
- **Done when:** Unit test: a new SKU is active, and the build, lint and tests still pass
- **Commit:** `SUB-1.2.2: Create the Sku entity with code`

---

## SUB-1.2.3 Create the Location entity with code, name and the active and inactive states

**What to do**

Create the `Location` entity in `apps/api/src/domain/location.ts` with id, `LocationCode`, name and an active flag, from ENT-002. A new location is active. Behaviour such as deactivation comes in TASK-3.1.

Unit-test that a new location is active. Plain TypeScript only.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.2 · ENT-002
- **Where:** `apps/api/src/domain/location.ts`
- **Done when:** Unit test: a new location is active, and the build, lint and tests still pass
- **Commit:** `SUB-1.2.3: Create the Location entity with code`

---

## SUB-1.2.4 Create the StockLevel aggregate with on hand and the method signatures receive, issue, transferOut, transferIn and adjustTo, each throwing a not-implemented error

**What to do**

Create the `StockLevel` aggregate in `apps/api/src/domain/stock-level.ts`, keyed by SKU and location, holding on hand as a whole number. Declare the methods `receive`, `issue`, `transferOut`, `transferIn` and `adjustTo`, with the parameters and return types their use cases need: each returns the `Movement` to append (CONV-002). Every body throws `NotImplementedError` for now.

This gives later tasks a fixed contract to test against. The invariant "on hand is never below zero" is written as a comment on the class, and enforced when each method is implemented.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.2 · ENT-003, CONV-002
- **Where:** `apps/api/src/domain/stock-level.ts`
- **Done when:** It compiles; calling a method throws NotImplementedError, and the build, lint and tests still pass
- **Commit:** `SUB-1.2.4: Create the StockLevel aggregate with on hand and the method`

---

## SUB-1.2.5 Create the Movement entity with the five movement types, transfer ID and idempotency key

**What to do**

Create the `Movement` entity in `apps/api/src/domain/movement.ts` with the five types from the `stock_movements` table (receipt, issue, transfer_out, transfer_in, adjustment), a signed non-zero quantity, an optional reference and reason, an optional transfer ID, the idempotency key, who recorded it and when. A movement has no methods that change it (ENT-004: never edited or deleted).

Unit-test that a quantity of 0 is refused and that an adjustment without a reason is refused.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.2 · ENT-004
- **Where:** `apps/api/src/domain/movement.ts`
- **Done when:** Unit test: a movement cannot be built with quantity 0, and the build, lint and tests still pass
- **Commit:** `SUB-1.2.5: Create the Movement entity`

---

## SUB-1.2.6 Create the User and the actor: role (staff, manager, auditor) and assigned locations

**What to do**

Create `User` in `apps/api/src/domain/user.ts` with the role (staff, manager or auditor) and the set of assigned location IDs, plus an `Actor` type that use cases receive. Add `isManager()` and `isAssignedTo(locationId)`.

Unit-test `isAssignedTo` for an assigned and an unassigned location. How assignments are created is still open (OI-2); this sub-task only models them.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.2 · ENT-005
- **Where:** `apps/api/src/domain/user.ts`
- **Done when:** Unit test: isAssignedTo returns true only for assigned locations, and the build, lint and tests still pass
- **Commit:** `SUB-1.2.6: Create the User and the actor`

---

## SUB-1.2.7 Create the domain errors from the API error codes: InsufficientStock, SkuInactive, LocationInactive, SameLocation, ReasonRequired, LocationHasStock, SkuCodeTaken, LocationCodeTaken, NotAssigned, Forbidden

**What to do**

Create one error class per domain error code in `apps/api/src/domain/errors.ts`: InsufficientStock, SkuInactive, LocationInactive, SameLocation, ReasonRequired, LocationHasStock, SkuCodeTaken, LocationCodeTaken, NotAssigned and Forbidden. Each carries a `code` matching the API error code, and the values its message needs. For example, InsufficientStock carries the available quantity (ACC-010), and LocationHasStock carries the SKUs still on hand (ACC-005).

Do not map them to HTTP status codes here; that is the HTTP adapter's job (CONV-004, SUB-1.5.3).

- **Refs:** EPIC-1 › STORY-1 › TASK-1.2 · CONV-004
- **Where:** `apps/api/src/domain/errors.ts`
- **Done when:** Each error carries the values needed for its message, for example InsufficientStock carries the available quantity, and the build, lint and tests still pass
- **Commit:** `SUB-1.2.7: Create the domain errors`
