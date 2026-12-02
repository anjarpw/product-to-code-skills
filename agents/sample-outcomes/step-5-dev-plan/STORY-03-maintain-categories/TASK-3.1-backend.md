# TASK-3.1 Backend: create, rename, list and remove categories through /api/categories, refusing a name taken in any letter case and a category that still has SKUs

[EPIC-1 Café point of sale](../index.md) › STORY-3 Maintain categories › TASK-3.1

> As an owner, I want that categories to be maintained with unique names so that SKUs are easy to find at the till and sales can be totalled per category.

- Requirement: REQ-002 Maintain categories
- Use case: USC-006, USC-007, USC-008, USC-009 · Endpoints: API-005, API-006, API-007, API-008
- Previous: [TASK-2.3](../STORY-02-maintain-skus/TASK-2.3-tablet.md) · Next: [TASK-3.2](../STORY-03-maintain-categories/TASK-3.2-frontend.md)

Work order: this story is built before STORY-2, because SKUs need categories. It depends only on STORY-1.

## Sub-tasks

- [ ] [SUB-3.1.1](#sub-311-write-expected-failure-unit-tests-for-createcategory-and-renamecategory) Write expected-failure unit tests for CreateCategory and RenameCategory
- [ ] [SUB-3.1.2](#sub-312-write-expected-failure-unit-tests-for-removecategory-and-listcategories) Write expected-failure unit tests for RemoveCategory and ListCategories
- [ ] [SUB-3.1.3](#sub-313-write-the-catalogue-fakes) Write the catalogue fakes
- [ ] [SUB-3.1.4](#sub-314-implement-category-create-and-rename) Implement Category create and rename
- [ ] [SUB-3.1.5](#sub-315-implement-createcategory) Implement CreateCategory
- [ ] [SUB-3.1.6](#sub-316-implement-renamecategory) Implement RenameCategory
- [ ] [SUB-3.1.7](#sub-317-implement-removecategory) Implement RemoveCategory
- [ ] [SUB-3.1.8](#sub-318-implement-listcategories) Implement ListCategories
- [ ] [SUB-3.1.9](#sub-319-add-the-list-categories-endpoint-api-005) Add the list categories endpoint API-005
- [ ] [SUB-3.1.10](#sub-3110-add-the-create-category-endpoint-api-006) Add the create category endpoint API-006
- [ ] [SUB-3.1.11](#sub-3111-add-the-rename-category-endpoint-api-007) Add the rename category endpoint API-007
- [ ] [SUB-3.1.12](#sub-3112-add-the-remove-category-endpoint-api-008) Add the remove category endpoint API-008
- [ ] [SUB-3.1.13](#sub-3113-implement-drizzlecategoryrepository) Implement DrizzleCategoryRepository

---

## SUB-3.1.1 Write expected-failure unit tests for CreateCategory and RenameCategory

**What to do**

Create `create-category.spec.ts` and `rename-category.spec.ts` in `apps/api/test/catalogue/`, Given-When-Then as arrange, act and assert, with `vi.fn` mocks of CategoryRepository, TransactionRunner and Clock (the fakes follow in SUB-3.1.3):

- **ACC-006:** given no category named Drinks, when the owner creates the category Drinks, then it is saved and `findById` returns it, so it can be chosen for a SKU.
- **ACC-007:** given a category named Drinks, when the owner creates another category named Drinks (also `drinks`), then CategoryNameTaken is thrown and nothing is saved.
- Renaming to a name another category has throws CategoryNameTaken; renaming an unknown id throws CategoryNotFound with role target; a name of 51 characters is refused.

Commit them with `test.fails`. Implement nothing.

- **Refs:** EPIC-1 › STORY-3 › TASK-3.1 · USC-006, USC-007, ACC-006, ACC-007, CONV-014
- **Where:** `apps/api/test/catalogue/`
- **Done when:** the new tests are committed as expected failures and fail only because the behaviour is missing, and the build, lint and tests still pass
- **Commit:** `SUB-3.1.1: Add expected-failure unit tests for CreateCategory and RenameCategory`

---

## SUB-3.1.2 Write expected-failure unit tests for RemoveCategory and ListCategories

**What to do**

Create `remove-category.spec.ts` and `list-categories.spec.ts` with mocks of CategoryRepository and SkuRepository:

- **ACC-008:** given a category that still has the SKUs DRK-01 and DRK-02, when the owner removes it, then CategoryHasSkus is thrown naming DRK-01 and DRK-02, and the category is not removed.
- Removing a category without SKUs removes it; an unknown id throws CategoryNotFound with role target.
- ListCategories returns every category sorted by name with its `skuCount`, counting active and inactive SKUs.

Commit them with `test.fails`. Implement nothing.

- **Refs:** EPIC-1 › STORY-3 › TASK-3.1 · USC-008, USC-009, ACC-008, CONV-014
- **Where:** `apps/api/test/catalogue/`
- **Done when:** the new tests are committed as expected failures and fail only because the behaviour is missing, and the build, lint and tests still pass
- **Commit:** `SUB-3.1.2: Add expected-failure unit tests for RemoveCategory and ListCategories`

---

## SUB-3.1.3 Write the catalogue fakes

**What to do**

Create in-memory fakes in `apps/api/test/support/`, each following its port's contract and returning undefined for nothing found (CONV-006): `FakeCategoryRepository` (findById, findByName ignoring case, listAll sorted by name, save, remove), `FakeSkuRepository` with the methods this story needs (findCodesByCategory, countByCategory, save; STORY-2 and STORY-4 extend it), `FakeTransactionRunner` (runs the work directly) and `FakeClock` (a settable fixed time). These are the first fakes in the work order, so later stories reuse them. Add small tests of the fakes.

- **Refs:** EPIC-1 › STORY-3 › TASK-3.1 · USC-006, USC-007, USC-008, USC-009, CONV-004, CONV-006, CONV-014
- **Where:** `apps/api/test/support/`
- **Done when:** the fakes' own tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-3.1.3: Write the catalogue fakes`

---

## SUB-3.1.4 Implement Category create and rename

**What to do**

In `apps/api/src/domains/catalogue/domain/category.ts` replace the NotImplementedError in `Category.create(name, now)` and `rename(name, now)`, both building a CategoryName (1-50 characters after trimming) and setting the times. Name uniqueness needs the repository, so it stays in the use cases. Domain unit tests in `test/catalogue/category.spec.ts`, including the length refusals. No framework imports.

- **Refs:** EPIC-1 › STORY-3 › TASK-3.1 · ENT-002, ACC-006, CONV-002
- **Where:** `apps/api/src/domains/catalogue/domain/category.ts`, `apps/api/test/catalogue/category.spec.ts`
- **Done when:** the Category domain tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-3.1.4: Implement Category create and rename`

---

## SUB-3.1.5 Implement CreateCategory

**What to do**

Replace the NotImplementedError in CreateCategory: inside TransactionRunner, `findByName` ignoring case throws CategoryNameTaken when found; otherwise `Category.create(name, clock.now())` with a `crypto.randomUUID()` id and save. Turn the CreateCategory expected failures of SUB-3.1.1 into normal tests and make them pass, switching them to the fakes from SUB-3.1.3 without changing what they assert.

- **Refs:** EPIC-1 › STORY-3 › TASK-3.1 · USC-006, ACC-006, ACC-007
- **Where:** `apps/api/src/domains/catalogue/application/use-cases/`, `apps/api/test/catalogue/create-category.spec.ts`
- **Done when:** the CreateCategory tests from SUB-3.1.1 pass, and the build, lint and tests still pass
- **Commit:** `SUB-3.1.5: Implement CreateCategory`

---

## SUB-3.1.6 Implement RenameCategory

**What to do**

Replace the NotImplementedError in RenameCategory: inside TransactionRunner, load the category (CategoryNotFound, role target), refuse a name held by another category (CategoryNameTaken), rename and save. Recorded sale lines keep the old name, because they hold a copy (ADR-009). Turn the RenameCategory expected failures of SUB-3.1.1 into normal tests and make them pass.

- **Refs:** EPIC-1 › STORY-3 › TASK-3.1 · USC-007, ACC-007, ADR-009
- **Where:** `apps/api/src/domains/catalogue/application/use-cases/`, `apps/api/test/catalogue/rename-category.spec.ts`
- **Done when:** the RenameCategory tests from SUB-3.1.1 pass, and the build, lint and tests still pass
- **Commit:** `SUB-3.1.6: Implement RenameCategory`

---

## SUB-3.1.7 Implement RemoveCategory

**What to do**

Replace the NotImplementedError in RemoveCategory: inside TransactionRunner, load the category (CategoryNotFound, role target), ask `skus.findCodesByCategory`; if any code comes back, throw CategoryHasSkus with the codes (ACC-008); otherwise remove it. Turn the RemoveCategory expected failures of SUB-3.1.2 into normal tests and make them pass.

- **Refs:** EPIC-1 › STORY-3 › TASK-3.1 · USC-008, ACC-008, ENT-002
- **Where:** `apps/api/src/domains/catalogue/application/use-cases/`, `apps/api/test/catalogue/remove-category.spec.ts`
- **Done when:** the RemoveCategory tests from SUB-3.1.2 pass, and the build, lint and tests still pass
- **Commit:** `SUB-3.1.7: Implement RemoveCategory`

---

## SUB-3.1.8 Implement ListCategories

**What to do**

Replace the NotImplementedError in ListCategories: combine `categories.listAll()` with `skus.countByCategory()` into items of category and `skuCount` (0 when absent), sorted by name. Turn the ListCategories expected failures of SUB-3.1.2 into normal tests and make them pass.

- **Refs:** EPIC-1 › STORY-3 › TASK-3.1 · USC-009
- **Where:** `apps/api/src/domains/catalogue/application/use-cases/`, `apps/api/test/catalogue/list-categories.spec.ts`
- **Done when:** the ListCategories tests from SUB-3.1.2 pass, and the build, lint and tests still pass
- **Commit:** `SUB-3.1.8: Implement ListCategories`

---

## SUB-3.1.9 Add the list categories endpoint API-005

**What to do**

Create `apps/api/src/domains/catalogue/adapters/http/category.controller.ts` with `GET /api/categories` (API-005): call ListCategories and answer 200 `CategoryList` through a presenter to `CategoryDto` (id, name, skuCount). HTTP tests with the use case faked: 200 with items sorted by name; 401 `unauthenticated`.

- **Refs:** EPIC-1 › STORY-3 › TASK-3.1 · API-005, USC-009, CategoryList, CategoryDto, CONV-008
- **Where:** `apps/api/src/domains/catalogue/adapters/http/`, `apps/api/test/catalogue/`
- **Done when:** HTTP tests cover 200 and 401, and the build, lint and tests still pass
- **Commit:** `SUB-3.1.9: Add the list categories endpoint (API-005)`

---

## SUB-3.1.10 Add the create category endpoint API-006

**What to do**

Add `POST /api/categories` (API-006): validate with `newCategoryRequest`, call CreateCategory, answer 201 `CategoryDto` with `skuCount` 0. HTTP tests: 201; 401 `unauthenticated`; 403 `origin_rejected`; 409 `category_name_taken` (ACC-007); 422 `validation_failed` for an empty name.

- **Refs:** EPIC-1 › STORY-3 › TASK-3.1 · API-006, USC-006, NewCategoryRequest, CategoryDto, ACC-006, ACC-007
- **Where:** `apps/api/src/domains/catalogue/adapters/http/category.controller.ts`, `apps/api/test/catalogue/`
- **Done when:** HTTP tests cover 201 and every listed error, and the build, lint and tests still pass
- **Commit:** `SUB-3.1.10: Add the create category endpoint (API-006)`

---

## SUB-3.1.11 Add the rename category endpoint API-007

**What to do**

Add `PATCH /api/categories/{categoryId}` (API-007): validate the id with the UuidPipe and the body with `categoryPatchRequest`, call RenameCategory, answer 200 `CategoryDto`. HTTP tests: 200; 401 `unauthenticated`; 403 `origin_rejected`; 404 `category_not_found`; 409 `category_name_taken`; 422 `validation_failed`.

- **Refs:** EPIC-1 › STORY-3 › TASK-3.1 · API-007, USC-007, CategoryPatchRequest, CategoryDto
- **Where:** `apps/api/src/domains/catalogue/adapters/http/category.controller.ts`, `apps/api/test/catalogue/`
- **Done when:** HTTP tests cover 200 and every listed error, and the build, lint and tests still pass
- **Commit:** `SUB-3.1.11: Add the rename category endpoint (API-007)`

---

## SUB-3.1.12 Add the remove category endpoint API-008

**What to do**

Add `DELETE /api/categories/{categoryId}` (API-008): call RemoveCategory, answer 204. HTTP tests: 204; 401 `unauthenticated`; 403 `origin_rejected`; 404 `category_not_found`; 409 `category_has_skus` whose message names the SKU codes (ACC-008).

- **Refs:** EPIC-1 › STORY-3 › TASK-3.1 · API-008, USC-008, ACC-008
- **Where:** `apps/api/src/domains/catalogue/adapters/http/category.controller.ts`, `apps/api/test/catalogue/`
- **Done when:** HTTP tests cover 204 and every listed error, and the build, lint and tests still pass
- **Commit:** `SUB-3.1.12: Add the remove category endpoint (API-008)`

---

## SUB-3.1.13 Implement DrizzleCategoryRepository

**What to do**

In `catalogue/adapters/persistence/` implement DrizzleCategoryRepository (findById, findByName on `lower(name)`, listAll ordered by name, save, remove) with `category.mapper.ts`, mapping a unique violation on `lower(name)` to CategoryNameTaken. Also implement `findCodesByCategory` and `countByCategory` in DrizzleSkuRepository.

Integration tests on PostgreSQL: Drinks and drinks cannot both exist; ACC-008 returns the codes of SKU rows in the category; the `skus.category_id` foreign key refuses deleting a category that gained a SKU in a race; counts include inactive SKUs.

- **Refs:** EPIC-1 › STORY-3 › TASK-3.1 · categories, skus, USC-006, USC-007, USC-008, USC-009, ACC-007, ACC-008, CONV-004
- **Where:** `apps/api/src/domains/catalogue/adapters/persistence/`, `apps/api/test/catalogue/category.repository.int-spec.ts`
- **Done when:** the integration tests pass on PostgreSQL, and the build, lint and tests still pass
- **Commit:** `SUB-3.1.13: Implement DrizzleCategoryRepository`
