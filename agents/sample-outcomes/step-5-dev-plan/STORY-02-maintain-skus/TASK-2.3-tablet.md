# TASK-2.3 Frontend: maintain SKUs in the tablet app with the same list and form, sending the bearer token

[EPIC-1 Café point of sale](../index.md) › STORY-2 Maintain SKUs › TASK-2.3

> As an owner, I want that a SKU to be maintained with a unique code, a name, a selling price in IDR, an optional barcode and a category so that each menu item is rung up under the right name at the right price.

- Requirement: REQ-001 Maintain SKUs
- Use case: USC-001, USC-002, USC-004 · Endpoints: API-009, API-010, API-011, API-012
- Previous: [TASK-2.2](../STORY-02-maintain-skus/TASK-2.2-frontend.md) · Next: [TASK-3.1](../STORY-03-maintain-categories/TASK-3.1-backend.md)

## Sub-tasks

- [ ] [SUB-2.3.1](#sub-231-add-the-tablet-sku-hooks) Add the tablet SKU hooks
- [ ] [SUB-2.3.2](#sub-232-build-the-tablet-sku-list-screen) Build the tablet SKU list screen
- [ ] [SUB-2.3.3](#sub-233-build-the-tablet-sku-form) Build the tablet SKU form
- [ ] [SUB-2.3.4](#sub-234-write-the-tablet-maestro-flow-for-skus) Write the tablet Maestro flow for SKUs

---

## SUB-2.3.1 Add the tablet SKU hooks

**What to do**

In `apps/tablet/src/api-client/catalogue.ts` add `listSkus`, `getSku`, `createSku` and `changeSku` for API-009 to API-012 through the bearer request wrapper, typed with api-contract. In `apps/tablet/src/features/catalogue/hooks/` add the `skuKeys` factory and `useSkus`, `useSku`, `useCreateSku` and `useChangeSku`, with the same cache rules as the web hooks (retry 0, detail written, lists invalidated, CONV-019). Tests with the api-client mocked.

- **Refs:** EPIC-1 › STORY-2 › TASK-2.3 · API-009, API-010, API-011, API-012, SkuDto, SkuPage, CONV-019, CONV-021
- **Where:** `apps/tablet/src/api-client/catalogue.ts`, `apps/tablet/src/features/catalogue/hooks/`
- **Done when:** the tablet SKU hook tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-2.3.1: Add the tablet SKU hooks`

---

## SUB-2.3.2 Build the tablet SKU list screen

**What to do**

Create `apps/tablet/src/features/catalogue/SkuListScreen.tsx`, rendered by `app/(authenticated)/catalogue/skus.tsx`: search, category filter (from SUB-3.3.1) and active filter above a FlatList of rows with code, name, price, category and active state, loading 50 at a time. Touch targets at least 48 dp (CONV-024); amounts shown as returned (CONV-018). Component tests with RNTL: filtering calls the hook with the filter; an empty result shows a message; a new SKU shows as active (ACC-001).

- **Refs:** EPIC-1 › STORY-2 › TASK-2.3 · API-009, USC-004, ACC-001, CONV-018, CONV-024, CONV-025
- **Where:** `apps/tablet/src/features/catalogue/`, `apps/tablet/app/(authenticated)/catalogue/skus.tsx`
- **Done when:** the tablet SKU list tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-2.3.2: Build the tablet SKU list screen`

---

## SUB-2.3.3 Build the tablet SKU form

**What to do**

Create `apps/tablet/src/features/catalogue/SkuForm.tsx` as a modal screen for create and edit, with `@tanstack/react-form` and `newSkuRequest` or `skuPatchRequest`: code, name, price (numeric keyboard, whole rupiah), barcode and category picker. Map `fieldErrors`, `sku_code_taken` and `barcode_taken` to their fields and keep the input (CONV-020). Component tests: ACC-002 and ACC-003 messages on their fields; ACC-004 refusals before sending.

- **Refs:** EPIC-1 › STORY-2 › TASK-2.3 · API-010, API-012, NewSkuRequest, SkuPatchRequest, ACC-002, ACC-003, ACC-004, CONV-020
- **Where:** `apps/tablet/src/features/catalogue/SkuForm.tsx`
- **Done when:** the tablet SKU form tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-2.3.3: Build the tablet SKU form`

---

## SUB-2.3.4 Write the tablet Maestro flow for SKUs

**What to do**

Write `apps/tablet/.maestro/skus.yaml` on the seeded backend, signed in: create SKU DRK-11 Iced Tea Large at 12,000 in Drinks and see it listed as active (ACC-001); create DRK-01 again and see the taken-code message (ACC-002). Run on an Android tablet emulator and an iPad simulator.

- **Refs:** EPIC-1 › STORY-2 › TASK-2.3 · ACC-001, ACC-002, NFR-001
- **Where:** `apps/tablet/.maestro/skus.yaml`
- **Done when:** `maestro test apps/tablet/.maestro/skus.yaml` passes on both simulators, and the build, lint and tests still pass
- **Commit:** `SUB-2.3.4: Write the tablet Maestro flow for SKUs`
