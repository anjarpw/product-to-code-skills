# TASK-3.2 Frontend: maintain categories in the web app on one screen with list, create, rename and remove

[EPIC-1 Café point of sale](../index.md) › STORY-3 Maintain categories › TASK-3.2

> As an owner, I want that categories to be maintained with unique names so that SKUs are easy to find at the till and sales can be totalled per category.

- Requirement: REQ-002 Maintain categories
- Use case: USC-006, USC-007, USC-008, USC-009 · Endpoints: API-005, API-006, API-007, API-008
- Previous: [TASK-3.1](../STORY-03-maintain-categories/TASK-3.1-backend.md) · Next: [TASK-3.3](../STORY-03-maintain-categories/TASK-3.3-tablet.md)

## Sub-tasks

- [ ] [SUB-3.2.1](#sub-321-add-the-web-category-hooks) Add the web category hooks
- [ ] [SUB-3.2.2](#sub-322-build-the-web-categories-screen) Build the web categories screen
- [ ] [SUB-3.2.3](#sub-323-write-the-web-end-to-end-test-for-categories) Write the web end-to-end test for categories

---

## SUB-3.2.1 Add the web category hooks

**What to do**

In `apps/web/src/api-client/catalogue.ts` add `listCategories()` (API-005, CategoryList), `createCategory(body)` (API-006), `renameCategory(id, body)` (API-007) and `removeCategory(id)` (API-008). In `apps/web/src/features/catalogue/hooks/` add a `categoryKeys` factory and `useCategories`, `useCreateCategory`, `useRenameCategory` and `useRemoveCategory`, with retry 0 and the list invalidated after each mutation (CONV-019). Tests with the api-client faked.

- **Refs:** EPIC-1 › STORY-3 › TASK-3.2 · API-005, API-006, API-007, API-008, CategoryList, CategoryDto, CONV-019, CONV-021
- **Where:** `apps/web/src/api-client/catalogue.ts`, `apps/web/src/features/catalogue/hooks/`
- **Done when:** the category hook tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-3.2.1: Add the web category hooks`

---

## SUB-3.2.2 Build the web categories screen

**What to do**

Create `apps/web/src/features/catalogue/CategoriesScreen.tsx`, rendered by `routes/_authenticated/catalogue/categories.tsx`: the list with name and SKU count, a create form and an inline rename with `@tanstack/react-form` and `newCategoryRequest` / `categoryPatchRequest`, and Remove with a confirm `Dialog`. 409 `category_name_taken` shows on the name field (ACC-007); 409 `category_has_skus` shows the API message naming the SKUs (ACC-008). Component tests: ACC-006 a created category appears; ACC-007 and ACC-008 messages.

- **Refs:** EPIC-1 › STORY-3 › TASK-3.2 · API-005, API-006, API-007, API-008, NewCategoryRequest, CategoryPatchRequest, ACC-006, ACC-007, ACC-008, CONV-020, CONV-024
- **Where:** `apps/web/src/features/catalogue/CategoriesScreen.tsx`, `apps/web/src/routes/_authenticated/catalogue/categories.tsx`
- **Done when:** the categories screen tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-3.2.2: Build the web categories screen`

---

## SUB-3.2.3 Write the web end-to-end test for categories

**What to do**

Write `apps/web/e2e/categories.spec.ts` on the seeded database, signed in:

- **ACC-006:** given no category named Coffee, create Coffee; it is listed with 0 SKUs.
- **ACC-007:** create Drinks again (seeded); it is refused.
- **ACC-008:** remove Drinks, which holds DRK-01; it is refused and the message names DRK-01.

Run on the desktop and iPad projects.

- **Refs:** EPIC-1 › STORY-3 › TASK-3.2 · ACC-006, ACC-007, ACC-008, NFR-001
- **Where:** `apps/web/e2e/categories.spec.ts`
- **Done when:** `npm run e2e --workspace apps/web` passes the category spec on both projects, and the build, lint and tests still pass
- **Commit:** `SUB-3.2.3: Write the web end-to-end test for categories`
