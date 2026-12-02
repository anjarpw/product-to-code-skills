# TASK-2.2 Frontend: maintain SKUs in the web app with a filtered SKU list and a SKU form validated by the api-contract schemas

[EPIC-1 Café point of sale](../index.md) › STORY-2 Maintain SKUs › TASK-2.2

> As an owner, I want that a SKU to be maintained with a unique code, a name, a selling price in IDR, an optional barcode and a category so that each menu item is rung up under the right name at the right price.

- Requirement: REQ-001 Maintain SKUs
- Use case: USC-001, USC-002, USC-004 · Endpoints: API-009, API-010, API-011, API-012
- Previous: [TASK-2.1](../STORY-02-maintain-skus/TASK-2.1-backend.md) · Next: [TASK-2.3](../STORY-02-maintain-skus/TASK-2.3-tablet.md)

## Sub-tasks

- [ ] [SUB-2.2.1](#sub-221-add-the-web-sku-hooks) Add the web SKU hooks
- [ ] [SUB-2.2.2](#sub-222-build-the-web-sku-list-screen) Build the web SKU list screen
- [ ] [SUB-2.2.3](#sub-223-build-the-web-sku-form) Build the web SKU form
- [ ] [SUB-2.2.4](#sub-224-write-the-web-end-to-end-test-for-skus) Write the web end-to-end test for SKUs

---

## SUB-2.2.1 Add the web SKU hooks

**What to do**

In `apps/web/src/api-client/catalogue.ts` add `listSkus(query)` (GET `/api/skus`, API-009, SkuPage), `getSku(id)` (API-011, SkuDto), `createSku(body)` (POST, API-010) and `changeSku(id, body)` (PATCH, API-012), typed with the api-contract schemas. In `apps/web/src/features/catalogue/hooks/` add a `skuKeys` query-key factory and `useSkus`, `useSku`, `useCreateSku` and `useChangeSku`; mutations have `retry: 0`, write the returned SkuDto into the detail cache and invalidate the lists (CONV-019). Tests with the api-client faked: a created SKU invalidates the list; an ApiError reaches the caller unchanged.

- **Refs:** EPIC-1 › STORY-2 › TASK-2.2 · API-009, API-010, API-011, API-012, SkuDto, SkuPage, CONV-019, CONV-021
- **Where:** `apps/web/src/api-client/catalogue.ts`, `apps/web/src/features/catalogue/hooks/`
- **Done when:** the hook tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-2.2.1: Add the web SKU hooks`

---

## SUB-2.2.2 Build the web SKU list screen

**What to do**

Create `apps/web/src/features/catalogue/SkuListScreen.tsx`, rendered by `routes/_authenticated/catalogue/skus.tsx`: a search box (name, code or barcode), a category filter fed by `useCategories` from SUB-3.2.1, an active filter, and a table with code, name, selling price (`Money`), category and active state, 50 per page. Filters live in the route's validated search params. Add the `Table` primitive to `apps/web/src/ui/`. Screens show API values only (CONV-018) and keep touch sizes (CONV-024). Component tests with the api-client faked: changing a filter updates the search params; an empty page shows a message; a new SKU shows as active (ACC-001).

- **Refs:** EPIC-1 › STORY-2 › TASK-2.2 · API-009, USC-004, SkuPage, ACC-001, CONV-017, CONV-018, CONV-024, CONV-025
- **Where:** `apps/web/src/features/catalogue/`, `apps/web/src/ui/Table.tsx`, `apps/web/src/routes/_authenticated/catalogue/skus.tsx`
- **Done when:** the SKU list component tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-2.2.2: Build the web SKU list screen`

---

## SUB-2.2.3 Build the web SKU form

**What to do**

Create `apps/web/src/features/catalogue/SkuForm.tsx`, opened from the SKU list for create and edit: fields code, name, selling price (whole rupiah), barcode and a category select from `useCategories`. It uses `@tanstack/react-form` with `newSkuRequest` or `skuPatchRequest` as the validator; a 422 response's `fieldErrors` go to their fields, 409 `sku_code_taken` to the code field, 409 `barcode_taken` to the barcode field, and the input is kept (CONV-020). Component tests: ACC-002 shows the taken-code message on code; ACC-003 on barcode; ACC-004 a missing name and a price of -1 or 12000.5 are refused before sending; ACC-005 editing the price sends only `sellingPrice`.

- **Refs:** EPIC-1 › STORY-2 › TASK-2.2 · API-010, API-012, NewSkuRequest, SkuPatchRequest, ACC-002, ACC-003, ACC-004, ACC-005, CONV-020, CONV-021
- **Where:** `apps/web/src/features/catalogue/SkuForm.tsx`
- **Done when:** the SKU form component tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-2.2.3: Build the web SKU form`

---

## SUB-2.2.4 Write the web end-to-end test for SKUs

**What to do**

Write `apps/web/e2e/skus.spec.ts` with the `signedInPage` fixture on the seeded database:

- **ACC-001 and ACC-006:** create a SKU with code DRK-10, name Iced Tea Large, price 12,000 and category Drinks, chosen from the select; it is listed as active.
- **ACC-002:** create another SKU with code DRK-01 (seeded); it is refused with the taken-code message and no SKU is added.
- **ACC-004:** a negative price is refused, saying what is wrong.

Run on the desktop and iPad projects.

- **Refs:** EPIC-1 › STORY-2 › TASK-2.2 · ACC-001, ACC-002, ACC-004, ACC-006, NFR-001
- **Where:** `apps/web/e2e/skus.spec.ts`
- **Done when:** `npm run e2e --workspace apps/web` passes the SKU spec on both projects, and the build, lint and tests still pass
- **Commit:** `SUB-2.2.4: Write the web end-to-end test for SKUs`
