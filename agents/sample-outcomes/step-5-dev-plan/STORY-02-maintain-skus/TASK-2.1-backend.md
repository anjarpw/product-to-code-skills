# TASK-2.1 Backend: create, change and browse SKUs through /api/skus, refusing a taken code or barcode in the use case and again through the unique indexes of skus

[EPIC-1 Café point of sale](../index.md) › STORY-2 Maintain SKUs › TASK-2.1

> As an owner, I want that a SKU to be maintained with a unique code, a name, a selling price in IDR, an optional barcode and a category so that each menu item is rung up under the right name at the right price.

- Requirement: REQ-001 Maintain SKUs
- Use case: USC-001, USC-002, USC-004 · Endpoints: API-009, API-010, API-011, API-012
- Previous: [TASK-1.7](../STORY-01-setup/TASK-1.7-tablet-shell.md) · Next: [TASK-2.2](../STORY-02-maintain-skus/TASK-2.2-frontend.md)

Work order: STORY-3 is built before this story (see the index), so its catalogue fakes and DrizzleCategoryRepository already exist.

## Sub-tasks

- [ ] [SUB-2.1.1](#sub-211-write-expected-failure-unit-tests-for-createsku) Write expected-failure unit tests for CreateSku
- [ ] [SUB-2.1.2](#sub-212-write-expected-failure-unit-tests-for-changesku-and-browseskus) Write expected-failure unit tests for ChangeSku and BrowseSkus
- [ ] [SUB-2.1.3](#sub-213-extend-the-sku-fake) Extend the SKU fake
- [ ] [SUB-2.1.4](#sub-214-implement-sku-create-and-change) Implement Sku create and change
- [ ] [SUB-2.1.5](#sub-215-implement-createsku) Implement CreateSku
- [ ] [SUB-2.1.6](#sub-216-implement-changesku) Implement ChangeSku
- [ ] [SUB-2.1.7](#sub-217-implement-browseskus) Implement BrowseSkus
- [ ] [SUB-2.1.8](#sub-218-add-the-create-sku-endpoint-api-010) Add the create SKU endpoint API-010
- [ ] [SUB-2.1.9](#sub-219-add-the-browse-skus-endpoint-api-009) Add the browse SKUs endpoint API-009
- [ ] [SUB-2.1.10](#sub-2110-add-the-get-sku-endpoint-api-011) Add the get SKU endpoint API-011
- [ ] [SUB-2.1.11](#sub-2111-add-the-change-sku-endpoint-api-012) Add the change SKU endpoint API-012
- [ ] [SUB-2.1.12](#sub-2112-implement-drizzleskurepository) Implement DrizzleSkuRepository

---

## SUB-2.1.1 Write expected-failure unit tests for CreateSku

**What to do**

Create `apps/api/test/catalogue/create-sku.spec.ts`, one test per criterion, Given-When-Then as arrange, act and assert, with the fakes from SUB-3.1.3 (or `vi.fn` mocks) of SkuRepository, CategoryRepository, TransactionRunner and Clock:

- **ACC-001:** given the owner on the SKU form and a category Drinks, when they create a SKU with a new code, the name Iced Tea, a selling price of 12,000 IDR and the category Drinks, then the SKU is saved active and can be added to a sale.
- **ACC-002:** given a SKU with code DRK-01, when the owner creates another SKU with code DRK-01, then SkuCodeTaken is thrown and no SKU is saved.
- **ACC-003:** given a SKU with a barcode, when another SKU is created with the same barcode, then BarcodeTaken is thrown.
- **ACC-004:** given the SKU form, when it is saved without a name or with a price of -1 or 12000.5, then it is refused with an error naming the field.

Add one test that an unknown categoryId throws CategoryNotFound with role reference. Commit them with `test.fails`, failing only because CreateSku throws NotImplementedError. Implement nothing.

- **Refs:** EPIC-1 › STORY-2 › TASK-2.1 · USC-001, ACC-001, ACC-002, ACC-003, ACC-004, CONV-014
- **Where:** `apps/api/test/catalogue/create-sku.spec.ts`
- **Done when:** the new tests are committed as expected failures and fail only because the behaviour is missing, and the build, lint and tests still pass
- **Commit:** `SUB-2.1.1: Add expected-failure unit tests for CreateSku`

---

## SUB-2.1.2 Write expected-failure unit tests for ChangeSku and BrowseSkus

**What to do**

Create `change-sku.spec.ts` and `browse-skus.spec.ts` in `apps/api/test/catalogue/` with the same fakes:

- **ACC-005:** given Iced Tea at 12,000 IDR that was sold in a paid sale, when the owner changes its price to 13,000 IDR, then the SKU's price is 13,000 and the restored paid Sale still shows a line at 12,000 (ChangeSku touches no sales port; the database side is tested in SUB-2.1.12).
- Changing the code to DRK-01 when another SKU has it throws SkuCodeTaken (ACC-002); the same for a taken barcode (ACC-003).
- A null barcode removes it; a null categoryId removes the SKU from its category; an unknown skuId throws SkuNotFound with role target.
- BrowseSkus filters by search (part of name or code, or the exact barcode), categoryId and active, sorts by name, defaults to offset 0 and limit 50, and returns each SKU with its category name.

Commit them with `test.fails`. Implement nothing.

- **Refs:** EPIC-1 › STORY-2 › TASK-2.1 · USC-002, USC-004, ACC-002, ACC-003, ACC-005, CONV-014
- **Where:** `apps/api/test/catalogue/`
- **Done when:** the new tests are committed as expected failures and fail only because the behaviour is missing, and the build, lint and tests still pass
- **Commit:** `SUB-2.1.2: Add expected-failure unit tests for ChangeSku and BrowseSkus`

---

## SUB-2.1.3 Extend the SKU fake

**What to do**

Extend `apps/api/test/support/fake-sku.repository.ts` from SUB-3.1.3 with `findById`, `findByCode`, `findByBarcode`, `findPage` (the same filters and sort as the port's contract: search on name or code, exact barcode, categoryId, active, sorted by name, offset and limit, total) and `save`, returning undefined when nothing is found (CONV-006). Keep it in memory and independent between tests. Add small tests of the fake itself for the filters.

- **Refs:** EPIC-1 › STORY-2 › TASK-2.1 · USC-001, USC-002, USC-004, CONV-004, CONV-006, CONV-014
- **Where:** `apps/api/test/support/fake-sku.repository.ts`
- **Done when:** the fake's own tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-2.1.3: Extend the SKU fake`

---

## SUB-2.1.4 Implement Sku create and change

**What to do**

In `apps/api/src/domains/catalogue/domain/sku.ts` replace the NotImplementedError in `Sku.create` and `change`. `create` builds the value objects (SkuCode, SkuName, SellingPrice, Barcode) from SUB-1.2.6 and starts the SKU active with created and updated times from the given `now`. `change(patch, now)` replaces only the given fields, removes the barcode or category when the patch says so, and sets the updated time; a new price applies to this SKU only, never to recorded sale lines (ACC-005). Uniqueness needs the repository, so it stays in the use case. Domain unit tests in `test/catalogue/sku.spec.ts`, including the refusals of ACC-004. No framework imports.

- **Refs:** EPIC-1 › STORY-2 › TASK-2.1 · ENT-001, ACC-001, ACC-004, ACC-005, CONV-002
- **Where:** `apps/api/src/domains/catalogue/domain/sku.ts`, `apps/api/test/catalogue/sku.spec.ts`
- **Done when:** the Sku domain tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-2.1.4: Implement Sku create and change`

---

## SUB-2.1.5 Implement CreateSku

**What to do**

In `catalogue/application/use-cases/create-sku.use-case.ts` replace the NotImplementedError. Inside TransactionRunner: a taken code throws SkuCodeTaken; a given barcode that is taken throws BarcodeTaken; a given categoryId that does not exist throws CategoryNotFound with role reference; otherwise `Sku.create(..., clock.now())` and save, returning the Sku with its category name. Ids come from the global `crypto.randomUUID()`.

Turn the expected failures of SUB-2.1.1 into normal tests and make them pass without changing what they assert.

- **Refs:** EPIC-1 › STORY-2 › TASK-2.1 · USC-001, ACC-001, ACC-002, ACC-003, ACC-004, CONV-006
- **Where:** `apps/api/src/domains/catalogue/application/use-cases/`, `apps/api/test/catalogue/create-sku.spec.ts`
- **Done when:** every test from SUB-2.1.1 passes, and the build, lint and tests still pass
- **Commit:** `SUB-2.1.5: Implement CreateSku`

---

## SUB-2.1.6 Implement ChangeSku

**What to do**

Replace the NotImplementedError in ChangeSku: inside TransactionRunner, load the SKU (SkuNotFound with role target), check a changed code and barcode against other SKUs (SkuCodeTaken, BarcodeTaken), check a changed categoryId exists (CategoryNotFound, role reference), call `sku.change(patch, clock.now())` and save. Turn the ChangeSku expected failures of SUB-2.1.2 into normal tests and make them pass.

- **Refs:** EPIC-1 › STORY-2 › TASK-2.1 · USC-002, ACC-002, ACC-003, ACC-005
- **Where:** `apps/api/src/domains/catalogue/application/use-cases/`, `apps/api/test/catalogue/change-sku.spec.ts`
- **Done when:** the ChangeSku tests from SUB-2.1.2 pass, and the build, lint and tests still pass
- **Commit:** `SUB-2.1.6: Implement ChangeSku`

---

## SUB-2.1.7 Implement BrowseSkus

**What to do**

Replace the NotImplementedError in BrowseSkus: `list(filter)` calls `skus.findPage` and adds each SKU's category name from `categories.listAll`, returning items, total, offset and limit; `byId(skuId)` returns one SKU with its category name or throws SkuNotFound with role target (used by API-011). Turn the BrowseSkus expected failures of SUB-2.1.2 into normal tests and make them pass.

- **Refs:** EPIC-1 › STORY-2 › TASK-2.1 · USC-004
- **Where:** `apps/api/src/domains/catalogue/application/use-cases/`, `apps/api/test/catalogue/browse-skus.spec.ts`
- **Done when:** the BrowseSkus tests from SUB-2.1.2 pass, and the build, lint and tests still pass
- **Commit:** `SUB-2.1.7: Implement BrowseSkus`

---

## SUB-2.1.8 Add the create SKU endpoint API-010

**What to do**

Create `apps/api/src/domains/catalogue/adapters/http/sku.controller.ts` with `POST /api/skus` (API-010): validate the body with `newSkuRequest` through the ZodValidationPipe, call CreateSku once, and map the result with a presenter to `SkuDto` (201, active true). The controller holds no rules (CONV-008). HTTP tests with the use case faked, for the success and every listed error: 401 `unauthenticated`; 403 `origin_rejected`; 409 `sku_code_taken` (ACC-002); 409 `barcode_taken` (ACC-003); 422 `category_not_found`; 422 `validation_failed` for a missing name, -1 and 12000.5, with `fieldErrors` naming the field (ACC-004).

- **Refs:** EPIC-1 › STORY-2 › TASK-2.1 · API-010, USC-001, NewSkuRequest, SkuDto, ACC-002, ACC-003, ACC-004, CONV-008
- **Where:** `apps/api/src/domains/catalogue/adapters/http/`, `apps/api/test/catalogue/`
- **Done when:** HTTP tests cover 201 and every listed error, and the build, lint and tests still pass
- **Commit:** `SUB-2.1.8: Add the create SKU endpoint (API-010)`

---

## SUB-2.1.9 Add the browse SKUs endpoint API-009

**What to do**

Add `GET /api/skus` (API-009) to `sku.controller.ts`: validate the query (search 1-100, categoryId, active, offset at least 0, limit 1-200 default 50), call `BrowseSkus.list` and answer 200 with `SkuPage`, sorted by name. HTTP tests: 200 with the page fields; 401 `unauthenticated`; 422 `validation_failed` for limit 201.

- **Refs:** EPIC-1 › STORY-2 › TASK-2.1 · API-009, USC-004, SkuPage, SkuDto, CONV-008
- **Where:** `apps/api/src/domains/catalogue/adapters/http/sku.controller.ts`, `apps/api/test/catalogue/`
- **Done when:** HTTP tests cover 200, 401 and 422, and the build, lint and tests still pass
- **Commit:** `SUB-2.1.9: Add the browse SKUs endpoint (API-009)`

---

## SUB-2.1.10 Add the get SKU endpoint API-011

**What to do**

Add `GET /api/skus/{skuId}` (API-011): validate `skuId` with the UuidPipe, call `BrowseSkus.byId`, answer 200 `SkuDto`. HTTP tests: 200; 401 `unauthenticated`; 404 `sku_not_found`.

- **Refs:** EPIC-1 › STORY-2 › TASK-2.1 · API-011, USC-004, SkuDto
- **Where:** `apps/api/src/domains/catalogue/adapters/http/sku.controller.ts`, `apps/api/test/catalogue/`
- **Done when:** HTTP tests cover 200, 401 and 404, and the build, lint and tests still pass
- **Commit:** `SUB-2.1.10: Add the get SKU endpoint (API-011)`

---

## SUB-2.1.11 Add the change SKU endpoint API-012

**What to do**

Add `PATCH /api/skus/{skuId}` (API-012): validate with `skuPatchRequest`, call ChangeSku, answer 200 `SkuDto`; a new price applies to new sale lines only (ACC-005). HTTP tests: 200; 401 `unauthenticated`; 403 `origin_rejected`; 404 `sku_not_found`; 409 `sku_code_taken`; 409 `barcode_taken`; 422 `category_not_found`; 422 `validation_failed`.

- **Refs:** EPIC-1 › STORY-2 › TASK-2.1 · API-012, USC-002, SkuPatchRequest, SkuDto, ACC-005
- **Where:** `apps/api/src/domains/catalogue/adapters/http/sku.controller.ts`, `apps/api/test/catalogue/`
- **Done when:** HTTP tests cover 200 and every listed error, and the build, lint and tests still pass
- **Commit:** `SUB-2.1.11: Add the change SKU endpoint (API-012)`

---

## SUB-2.1.12 Implement DrizzleSkuRepository

**What to do**

In `catalogue/adapters/persistence/` implement `findById`, `findByCode`, `findByBarcode`, `findPage` (ILIKE on name or code, exact barcode, categoryId, active, ordered by name, offset and limit, with the total) and `save` (insert or update) of DrizzleSkuRepository, with `sku.mapper.ts` converting rows to `Sku` (bigint mode number, checked with `Number.isSafeInteger`). Map a unique violation on `code` to SkuCodeTaken and on the barcode index to BarcodeTaken, for two requests racing. Drizzle types stay in this folder (CONV-004).

Integration tests on PostgreSQL with the harness: round trip; duplicate code refused; several SKUs without a barcode allowed; the price CHECK refuses 100,000,001; **ACC-005**: a `sale_lines` row inserted at unit_price 12,000 for Iced Tea still reads 12,000 after the SKU's price is saved as 13,000.

- **Refs:** EPIC-1 › STORY-2 › TASK-2.1 · skus, sale_lines, USC-001, USC-002, USC-004, ACC-002, ACC-003, ACC-005, CONV-004, CONV-010
- **Where:** `apps/api/src/domains/catalogue/adapters/persistence/`, `apps/api/test/catalogue/sku.repository.int-spec.ts`
- **Done when:** the integration tests pass on PostgreSQL, and the build, lint and tests still pass
- **Commit:** `SUB-2.1.12: Implement DrizzleSkuRepository`
