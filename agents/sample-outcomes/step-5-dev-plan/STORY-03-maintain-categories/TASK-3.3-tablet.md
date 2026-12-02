# TASK-3.3 Frontend: maintain categories in the tablet app on one screen with list, create, rename and remove

[EPIC-1 Café point of sale](../index.md) › STORY-3 Maintain categories › TASK-3.3

> As an owner, I want that categories to be maintained with unique names so that SKUs are easy to find at the till and sales can be totalled per category.

- Requirement: REQ-002 Maintain categories
- Use case: USC-006, USC-007, USC-008, USC-009 · Endpoints: API-005, API-006, API-007, API-008
- Previous: [TASK-3.2](../STORY-03-maintain-categories/TASK-3.2-frontend.md) · Next: [TASK-4.1](../STORY-04-hide-a-sku-from-sale/TASK-4.1-backend.md)

## Sub-tasks

- [ ] [SUB-3.3.1](#sub-331-add-the-tablet-category-hooks) Add the tablet category hooks
- [ ] [SUB-3.3.2](#sub-332-build-the-tablet-categories-screen) Build the tablet categories screen
- [ ] [SUB-3.3.3](#sub-333-write-the-tablet-maestro-flow-for-categories) Write the tablet Maestro flow for categories

---

## SUB-3.3.1 Add the tablet category hooks

**What to do**

In `apps/tablet/src/api-client/catalogue.ts` add the four category calls for API-005 to API-008 through the bearer request wrapper. In `apps/tablet/src/features/catalogue/hooks/` add `categoryKeys`, `useCategories`, `useCreateCategory`, `useRenameCategory` and `useRemoveCategory` with the web cache rules (CONV-019). Tests with the api-client mocked.

- **Refs:** EPIC-1 › STORY-3 › TASK-3.3 · API-005, API-006, API-007, API-008, CategoryList, CategoryDto, CONV-019
- **Where:** `apps/tablet/src/api-client/catalogue.ts`, `apps/tablet/src/features/catalogue/hooks/`
- **Done when:** the tablet category hook tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-3.3.1: Add the tablet category hooks`

---

## SUB-3.3.2 Build the tablet categories screen

**What to do**

Create `apps/tablet/src/features/catalogue/CategoriesScreen.tsx`, rendered by `app/(authenticated)/catalogue/categories.tsx`: list with name and SKU count, create and rename forms with `@tanstack/react-form` and the api-contract schemas, and Remove with `ConfirmDialog`. Show `category_name_taken` on the name field and the `category_has_skus` message naming the SKUs. RNTL tests for ACC-006, ACC-007 and ACC-008.

- **Refs:** EPIC-1 › STORY-3 › TASK-3.3 · API-005, API-006, API-007, API-008, ACC-006, ACC-007, ACC-008, CONV-020, CONV-024
- **Where:** `apps/tablet/src/features/catalogue/CategoriesScreen.tsx`, `apps/tablet/app/(authenticated)/catalogue/categories.tsx`
- **Done when:** the tablet categories tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-3.3.2: Build the tablet categories screen`

---

## SUB-3.3.3 Write the tablet Maestro flow for categories

**What to do**

Write `apps/tablet/.maestro/categories.yaml` on the seeded backend, signed in: create Tea and see it listed (ACC-006); create Drinks again and see the refusal (ACC-007); remove Drinks and see the message naming DRK-01 (ACC-008). Run on both simulators.

- **Refs:** EPIC-1 › STORY-3 › TASK-3.3 · ACC-006, ACC-007, ACC-008, NFR-001
- **Where:** `apps/tablet/.maestro/categories.yaml`
- **Done when:** `maestro test apps/tablet/.maestro/categories.yaml` passes on both simulators, and the build, lint and tests still pass
- **Commit:** `SUB-3.3.3: Write the tablet Maestro flow for categories`
