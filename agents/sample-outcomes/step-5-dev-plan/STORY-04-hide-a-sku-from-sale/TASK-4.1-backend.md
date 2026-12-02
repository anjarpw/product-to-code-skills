# TASK-4.1 Backend: hide or offer a SKU through PUT /api/skus/{skuId}/availability, and let the till find and add only active SKUs through /api/sellable-skus and POST /api/sales/{saleId}/lines under a row lock

[EPIC-1 Café point of sale](../index.md) › STORY-4 Hide a SKU from sale › TASK-4.1

> As an owner, I want that a SKU to be marked inactive when it is no longer offered so that it cannot be sold by mistake while its sales history is kept.

- Requirement: REQ-003 Hide a SKU from sale
- Use case: USC-003, USC-005, USC-011 · Endpoints: API-013, API-014, API-018
- Previous: [TASK-3.3](../STORY-03-maintain-categories/TASK-3.3-tablet.md) · Next: [TASK-4.2](../STORY-04-hide-a-sku-from-sale/TASK-4.2-frontend.md)

USC-005 and USC-011 list REQ-003 first, so they are built here; STORY-5 and STORY-9 list this task under Also covered by.

## Sub-tasks

- [ ] [SUB-4.1.1](#sub-411-write-expected-failure-unit-tests-for-changeskuavailability-and-findskutosell) Write expected-failure unit tests for ChangeSkuAvailability and FindSkuToSell
- [ ] [SUB-4.1.2](#sub-412-write-expected-failure-unit-tests-for-addskutosale) Write expected-failure unit tests for AddSkuToSale
- [ ] [SUB-4.1.3](#sub-413-write-the-sale-and-catalogue-lookup-fakes) Write the sale and catalogue lookup fakes
- [ ] [SUB-4.1.4](#sub-414-implement-sku-activate-and-deactivate) Implement Sku activate and deactivate
- [ ] [SUB-4.1.5](#sub-415-implement-sale-start-and-addline) Implement Sale start and addLine
- [ ] [SUB-4.1.6](#sub-416-implement-changeskuavailability) Implement ChangeSkuAvailability
- [ ] [SUB-4.1.7](#sub-417-implement-findskutosell) Implement FindSkuToSell
- [ ] [SUB-4.1.8](#sub-418-implement-addskutosale) Implement AddSkuToSale
- [ ] [SUB-4.1.9](#sub-419-add-the-sku-availability-endpoint-api-013) Add the SKU availability endpoint API-013
- [ ] [SUB-4.1.10](#sub-4110-add-the-sellable-skus-endpoint-api-014) Add the sellable SKUs endpoint API-014
- [ ] [SUB-4.1.11](#sub-4111-add-the-add-line-endpoint-api-018) Add the add line endpoint API-018
- [ ] [SUB-4.1.12](#sub-4112-implement-the-sellable-sku-queries) Implement the sellable SKU queries
- [ ] [SUB-4.1.13](#sub-4113-implement-drizzlesalerepository-with-the-row-lock) Implement DrizzleSaleRepository with the row lock
- [ ] [SUB-4.1.14](#sub-4114-implement-the-cataloguelookup-adapter) Implement the CatalogueLookup adapter

---

## SUB-4.1.1 Write expected-failure unit tests for ChangeSkuAvailability and FindSkuToSell

**What to do**

Create `change-sku-availability.spec.ts` and `find-sku-to-sell.spec.ts` in `apps/api/test/catalogue/` with the catalogue fakes:

- **ACC-009:** given an inactive SKU, when the owner searches for it by name or scans its barcode at the till, then FindSkuToSell returns no item for it, so it cannot be added to the sale.
- **ACC-010:** given an inactive SKU, when the owner marks it active again, then FindSkuToSell finds it and its snapshot (`byId`) is active.
- **ACC-011:** given a SKU sold earlier today, when the owner marks it inactive, then only the SKU changes; no sales port is involved (the report side is tested in SUB-11.1.5).
- An unknown skuId throws SkuNotFound with role target; FindSkuToSell returns at most 20 items, exact code or barcode first.

Commit them with `test.fails`. Implement nothing.

- **Refs:** EPIC-1 › STORY-4 › TASK-4.1 · USC-003, USC-005, ACC-009, ACC-010, ACC-011, CONV-014
- **Where:** `apps/api/test/catalogue/`
- **Done when:** the new tests are committed as expected failures and fail only because the behaviour is missing, and the build, lint and tests still pass
- **Commit:** `SUB-4.1.1: Add expected-failure unit tests for ChangeSkuAvailability and FindSkuToSell`

---

## SUB-4.1.2 Write expected-failure unit tests for AddSkuToSale

**What to do**

Create `apps/api/test/sales/add-sku-to-sale.spec.ts` with `vi.fn` mocks of SaleRepository, CatalogueLookup, TransactionRunner and Clock:

- **ACC-009:** given an open sale and an inactive SKU, when the owner adds it, then SkuInactive is thrown, the sale has no new line and `save` is not called.
- **ACC-010:** given a SKU that was marked active again, when it is added with quantity 2, then the sale has a line with the SKU's code, name, category name and current price copied, and the subtotal is price times 2.
- An unknown SKU throws the Sales-side SkuNotFound (role reference); an unknown sale throws SaleNotFound; a paid sale throws SaleNotOpen (ACC-028).

Commit them with `test.fails`. Implement nothing.

- **Refs:** EPIC-1 › STORY-4 › TASK-4.1 · USC-011, ACC-009, ACC-010, ACC-028, CONV-014
- **Where:** `apps/api/test/sales/add-sku-to-sale.spec.ts`
- **Done when:** the new tests are committed as expected failures and fail only because the behaviour is missing, and the build, lint and tests still pass
- **Commit:** `SUB-4.1.2: Add expected-failure unit tests for AddSkuToSale`

---

## SUB-4.1.3 Write the sale and catalogue lookup fakes

**What to do**

In `apps/api/test/support/` create `FakeSaleRepository` (getForUpdate and findById return a restored copy or undefined, save stores a copy, so tests see only saved changes) and `FakeCatalogueLookup` (a map of SkuSnapshots by id), and extend `FakeSkuRepository` with `findSellable` (active only, search on name or code or exact barcode, at most 20, exact matches first). Follow each port's contract and return undefined for nothing found (CONV-006). Add small tests of the fakes.

- **Refs:** EPIC-1 › STORY-4 › TASK-4.1 · USC-005, USC-011, CONV-004, CONV-006, CONV-014
- **Where:** `apps/api/test/support/`
- **Done when:** the fakes' own tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-4.1.3: Write the sale and catalogue lookup fakes`

---

## SUB-4.1.4 Implement Sku activate and deactivate

**What to do**

In `apps/api/src/domains/catalogue/domain/sku.ts` replace the NotImplementedError in `activate(now)` and `deactivate(now)`: they set the active state and the updated time, and calling either twice is harmless. An inactive SKU keeps all its data, so its sales history stays (REQ-003). Domain unit tests for both states.

- **Refs:** EPIC-1 › STORY-4 › TASK-4.1 · ENT-001, ACC-010, ACC-011
- **Where:** `apps/api/src/domains/catalogue/domain/sku.ts`, `apps/api/test/catalogue/sku.spec.ts`
- **Done when:** the Sku state tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-4.1.4: Implement Sku activate and deactivate`

---

## SUB-4.1.5 Implement Sale start and addLine

**What to do**

In `apps/api/src/domains/sales/domain/sale.ts` replace the NotImplementedError in `Sale.start(id, number, now)` (open, no lines, subtotal and total 0, started time) and `addLine(lineId, snapshot, quantity)`: throw SaleNotOpen unless the sale is open; throw SkuInactive when the snapshot is not active (ENT-001 invariant); copy SKU id, code, name, category name and selling price into a new SaleLine at the next position; line total = unit price × quantity with Money; recompute subtotal and total. Lines change only through the root (CONV-003). Domain unit tests: the ACC-012 example (Iced Tea 12,000 × 2 and Croissant 20,000 × 1 give a subtotal of 44,000); an inactive snapshot is refused; a paid sale is refused.

- **Refs:** EPIC-1 › STORY-4 › TASK-4.1 · ENT-003, ENT-004, ACC-009, ACC-012, ADR-007, ADR-009, CONV-003
- **Where:** `apps/api/src/domains/sales/domain/`, `apps/api/test/sales/sale.spec.ts`
- **Done when:** the Sale domain tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-4.1.5: Implement Sale start and addLine`

---

## SUB-4.1.6 Implement ChangeSkuAvailability

**What to do**

Replace the NotImplementedError in ChangeSkuAvailability: inside TransactionRunner, load the SKU (SkuNotFound, role target), call `activate` or `deactivate` with the Clock's time, save, and return it with its category name. Turn the ChangeSkuAvailability expected failures of SUB-4.1.1 into normal tests and make them pass.

- **Refs:** EPIC-1 › STORY-4 › TASK-4.1 · USC-003, ACC-010, ACC-011
- **Where:** `apps/api/src/domains/catalogue/application/use-cases/`, `apps/api/test/catalogue/change-sku-availability.spec.ts`
- **Done when:** the ChangeSkuAvailability tests from SUB-4.1.1 pass, and the build, lint and tests still pass
- **Commit:** `SUB-4.1.6: Implement ChangeSkuAvailability`

---

## SUB-4.1.7 Implement FindSkuToSell

**What to do**

Replace the NotImplementedError in FindSkuToSell: `execute({ search } | { barcode })` returns `skus.findSellable` results (active only, at most 20, exact code or barcode first, then by name) with their category names; `byId(skuId)` returns a snapshot (id, code, name, category name, selling price, active) or undefined, for the CatalogueLookup adapter. It is the only thing `catalogue/index.ts` exports (ADR-009). Turn the FindSkuToSell expected failures of SUB-4.1.1 into normal tests and make them pass.

- **Refs:** EPIC-1 › STORY-4 › TASK-4.1 · USC-005, ACC-009, ACC-010, ADR-009
- **Where:** `apps/api/src/domains/catalogue/application/use-cases/`, `apps/api/test/catalogue/find-sku-to-sell.spec.ts`
- **Done when:** the FindSkuToSell tests from SUB-4.1.1 pass, and the build, lint and tests still pass
- **Commit:** `SUB-4.1.7: Implement FindSkuToSell`

---

## SUB-4.1.8 Implement AddSkuToSale

**What to do**

Replace the NotImplementedError in AddSkuToSale, following CONV-003: inside TransactionRunner, `sales.getForUpdate(saleId)` (SaleNotFound when undefined), `lookup.getSnapshot(skuId)` (Sales-side SkuNotFound when undefined), `Quantity.of(quantity)`, `sale.addLine(crypto.randomUUID(), snapshot, quantity)`, `sales.save(sale)`, and return the sale. Turn the expected failures of SUB-4.1.2 into normal tests, switching to the fakes of SUB-4.1.3 without changing what they assert, and make them pass.

- **Refs:** EPIC-1 › STORY-4 › TASK-4.1 · USC-011, ACC-009, ACC-010, ADR-008, ADR-009, CONV-003, CONV-006
- **Where:** `apps/api/src/domains/sales/application/use-cases/`, `apps/api/test/sales/add-sku-to-sale.spec.ts`
- **Done when:** every test from SUB-4.1.2 passes, and the build, lint and tests still pass
- **Commit:** `SUB-4.1.8: Implement AddSkuToSale`

---

## SUB-4.1.9 Add the SKU availability endpoint API-013

**What to do**

Add `PUT /api/skus/{skuId}/availability` (API-013) to `sku.controller.ts`: validate with `skuAvailabilityRequest`, call ChangeSkuAvailability, answer 200 `SkuDto`. HTTP tests: 200 for false and for true; 401 `unauthenticated`; 403 `origin_rejected`; 404 `sku_not_found`; 422 `validation_failed` when `active` is missing.

- **Refs:** EPIC-1 › STORY-4 › TASK-4.1 · API-013, USC-003, SkuAvailabilityRequest, SkuDto, ACC-010
- **Where:** `apps/api/src/domains/catalogue/adapters/http/sku.controller.ts`, `apps/api/test/catalogue/`
- **Done when:** HTTP tests cover 200 and every listed error, and the build, lint and tests still pass
- **Commit:** `SUB-4.1.9: Add the SKU availability endpoint (API-013)`

---

## SUB-4.1.10 Add the sellable SKUs endpoint API-014

**What to do**

Create `apps/api/src/domains/catalogue/adapters/http/sellable-sku.controller.ts` with `GET /api/sellable-skus` (API-014): validate the query (search 1-100 or barcode 1-64), call FindSkuToSell, answer 200 `SellableSkuList`, empty when nothing matches (ACC-009, ACC-015). HTTP tests: 200 with items; 200 with an empty list for an unknown barcode; 401 `unauthenticated`; 422 `validation_failed` when neither search nor barcode is given.

- **Refs:** EPIC-1 › STORY-4 › TASK-4.1 · API-014, USC-005, SellableSkuList, SellableSkuDto, ACC-009, ACC-015
- **Where:** `apps/api/src/domains/catalogue/adapters/http/`, `apps/api/test/catalogue/`
- **Done when:** HTTP tests cover 200, 401 and 422, and the build, lint and tests still pass
- **Commit:** `SUB-4.1.10: Add the sellable SKUs endpoint (API-014)`

---

## SUB-4.1.11 Add the add line endpoint API-018

**What to do**

Create `apps/api/src/domains/sales/adapters/http/sale-line.controller.ts` with `POST /api/sales/{saleId}/lines` (API-018): validate with `addLineRequest`, call AddSkuToSale, and answer 201 with the whole sale as `SaleDto`, through a new presenter `sale.presenter.ts` (basis points shown as a percent, nullable fields as null, lines in position order). Set the use case name and sale number for the logs (CONV-013). HTTP tests: 201; 401 `unauthenticated`; 403 `origin_rejected`; 404 `sale_not_found`; 409 `sale_not_open` (ACC-028); 409 `sku_inactive` (ACC-009); 422 `sku_not_found`; 422 `validation_failed` for quantity 0, -1 and 1.5 (ACC-013).

- **Refs:** EPIC-1 › STORY-4 › TASK-4.1 · API-018, USC-011, AddLineRequest, SaleDto, SaleLineDto, DiscountDto, ACC-009, ACC-013, ACC-028, CONV-008, CONV-013
- **Where:** `apps/api/src/domains/sales/adapters/http/`, `apps/api/test/sales/`
- **Done when:** HTTP tests cover 201 and every listed error, and the build, lint and tests still pass
- **Commit:** `SUB-4.1.11: Add the add line endpoint (API-018)`

---

## SUB-4.1.12 Implement the sellable SKU queries

**What to do**

Implement `findSellable` in DrizzleSkuRepository: `active = true` only, search with ILIKE on name or code or an exact barcode, exact code or barcode first, then by name, limit 20, joined to the category name. Integration tests on PostgreSQL: **ACC-009** an inactive SKU is found neither by name nor by barcode; **ACC-010** after it is made active again it is found; **ACC-011** deactivating a SKU leaves its existing `sale_lines` rows, with their copied names and category names, unchanged.

- **Refs:** EPIC-1 › STORY-4 › TASK-4.1 · skus, sale_lines, USC-003, USC-005, ACC-009, ACC-010, ACC-011, CONV-004
- **Where:** `apps/api/src/domains/catalogue/adapters/persistence/`, `apps/api/test/catalogue/sellable-sku.int-spec.ts`
- **Done when:** the integration tests pass on PostgreSQL, and the build, lint and tests still pass
- **Commit:** `SUB-4.1.12: Implement the sellable SKU queries`

---

## SUB-4.1.13 Implement DrizzleSaleRepository with the row lock

**What to do**

Implement `getForUpdate` (the sales row with `.for('update')` inside the current transaction, then its lines by position and its payment), `findById` (no lock) and `save` (update the sales row, insert, update or delete lines by id, insert the payment when new) of DrizzleSaleRepository, with `sale.mapper.ts` (bigint mode number checked with `Number.isSafeInteger`, discount kind and value, null to undefined, CONV-006). Calling `getForUpdate` outside a transaction throws.

Integration tests: round trip of an open sale with two lines (insert the sale row through `save` of `Sale.start` with a number from `sale_number_seq`); two concurrent AddSkuToSale transactions on the same sale both commit, the second waits for the lock, the lines get positions 1 and 2 and the subtotal includes both (ADR-008).

- **Refs:** EPIC-1 › STORY-4 › TASK-4.1 · sales, sale_lines, payments, USC-011, ADR-007, ADR-008, CONV-003, CONV-004
- **Where:** `apps/api/src/domains/sales/adapters/persistence/`, `apps/api/test/sales/sale.repository.int-spec.ts`
- **Done when:** the integration tests pass on PostgreSQL, including the concurrent case, and the build, lint and tests still pass
- **Commit:** `SUB-4.1.13: Implement DrizzleSaleRepository with the row lock`

---

## SUB-4.1.14 Implement the CatalogueLookup adapter

**What to do**

Implement `apps/api/src/domains/sales/adapters/catalogue-lookup/catalogue-lookup.adapter.ts`: `getSnapshot(skuId)` calls `FindSkuToSell.byId` from `catalogue/index.ts` (the only allowed path into Catalogue, ADR-009) and maps the result to a SkuSnapshot (Money price, undefined category name when none), or returns undefined. Bind it in `sales.module.ts`. Contract test on PostgreSQL with the real catalogue module: an active SKU gives an active snapshot with its current price; an inactive one gives `active` false; an unknown id gives undefined. `npm run depcruise` must still pass `module-public-api-only`.

- **Refs:** EPIC-1 › STORY-4 › TASK-4.1 · USC-005, USC-011, ADR-009, ACC-009, CONV-009
- **Where:** `apps/api/src/domains/sales/adapters/catalogue-lookup/`, `apps/api/src/domains/sales/sales.module.ts`, `apps/api/test/sales/catalogue-lookup.int-spec.ts`
- **Done when:** the contract test passes and `npm run depcruise` passes, and the build, lint and tests still pass
- **Commit:** `SUB-4.1.14: Implement the CatalogueLookup adapter`
