# TASK-4.2 Frontend: toggle a SKU's availability in the web SKU list and search only sellable SKUs on the web till

[EPIC-1 Café point of sale](../index.md) › STORY-4 Hide a SKU from sale › TASK-4.2

> As an owner, I want that a SKU to be marked inactive when it is no longer offered so that it cannot be sold by mistake while its sales history is kept.

- Requirement: REQ-003 Hide a SKU from sale
- Use case: USC-003, USC-005, USC-011 · Endpoints: API-013, API-014, API-018
- Previous: [TASK-4.1](../STORY-04-hide-a-sku-from-sale/TASK-4.1-backend.md) · Next: [TASK-4.3](../STORY-04-hide-a-sku-from-sale/TASK-4.3-tablet.md)

## Sub-tasks

- [ ] [SUB-4.2.1](#sub-421-add-the-web-availability-and-sellable-sku-hooks) Add the web availability and sellable SKU hooks
- [ ] [SUB-4.2.2](#sub-422-add-the-availability-toggle-to-the-web-sku-list) Add the availability toggle to the web SKU list
- [ ] [SUB-4.2.3](#sub-423-build-the-web-till-sku-search-panel) Build the web till SKU search panel
- [ ] [SUB-4.2.4](#sub-424-write-the-web-end-to-end-test-for-hiding-a-sku) Write the web end-to-end test for hiding a SKU

---

## SUB-4.2.1 Add the web availability and sellable SKU hooks

**What to do**

Add `changeSkuAvailability(id, body)` (PUT, API-013) and `findSellableSkus(query)` (GET `/api/sellable-skus`, API-014) to `apps/web/src/api-client/catalogue.ts`, and create `apps/web/src/api-client/sales.ts` with `addLine(saleId, body)` (POST, API-018, returns SaleDto). Add `useChangeSkuAvailability` (writes the SkuDto and invalidates SKU lists) in the catalogue feature, and in `apps/web/src/features/till/hooks/` a `saleKeys` factory, `useSellableSkus` (enabled only with a search or barcode) and `useAddLine` (retry 0, writes the returned SaleDto with `setQueryData(saleKeys.detail(id))`, and on NetworkError invalidates the sale before a retry, CONV-019). Tests with the api-client faked.

- **Refs:** EPIC-1 › STORY-4 › TASK-4.2 · API-013, API-014, API-018, SellableSkuList, SaleDto, CONV-019, CONV-021, ADR-019
- **Where:** `apps/web/src/api-client/`, `apps/web/src/features/catalogue/hooks/`, `apps/web/src/features/till/hooks/`
- **Done when:** the hook tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-4.2.1: Add the web availability and sellable SKU hooks`

---

## SUB-4.2.2 Add the availability toggle to the web SKU list

**What to do**

In `SkuListScreen` add an Offered for sale switch to each row, calling `useChangeSkuAvailability`; inactive rows are visibly marked and stay in the list, because their history is kept. Component tests: switching off sends `{ active: false }` and the row shows inactive; switching back on shows it active (ACC-010).

- **Refs:** EPIC-1 › STORY-4 › TASK-4.2 · API-013, USC-003, ACC-010, ACC-011, CONV-024
- **Where:** `apps/web/src/features/catalogue/`
- **Done when:** the toggle component tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-4.2.2: Add the availability toggle to the web SKU list`

---

## SUB-4.2.3 Build the web till SKU search panel

**What to do**

Create `apps/web/src/features/till/components/SkuSearchPanel.tsx` and mount it on the till screen placeholder: a search box and a barcode field (Enter submits, as a keyboard-wedge scanner types the code and Enter), results from `useSellableSkus` with name, code and price (`Money`), and an Add button per result calling an `onAdd(skuId)` prop; the till screen wires it to `useAddLine` in SUB-5.2.3. When the API returns no item, show No SKU found (ACC-009, ACC-015). Component tests with the api-client faked: results render; an empty result shows No SKU found.

- **Refs:** EPIC-1 › STORY-4 › TASK-4.2 · API-014, USC-005, ACC-009, ACC-015, CONV-018, CONV-024, CONV-025
- **Where:** `apps/web/src/features/till/components/SkuSearchPanel.tsx`, `apps/web/src/features/till/TillScreen.tsx`
- **Done when:** the search panel tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-4.2.3: Build the web till SKU search panel`

---

## SUB-4.2.4 Write the web end-to-end test for hiding a SKU

**What to do**

Write `apps/web/e2e/hide-sku.spec.ts` on the seeded database, signed in:

- **ACC-009:** mark PST-01 Croissant inactive in the SKU list; on the till, searching Croissant and typing its barcode both show No SKU found.
- **ACC-010:** mark it active again; the till search lists it with an Add button.

Run on the desktop and iPad projects.

- **Refs:** EPIC-1 › STORY-4 › TASK-4.2 · ACC-009, ACC-010, NFR-001
- **Where:** `apps/web/e2e/hide-sku.spec.ts`
- **Done when:** `npm run e2e --workspace apps/web` passes the spec on both projects, and the build, lint and tests still pass
- **Commit:** `SUB-4.2.4: Write the web end-to-end test for hiding a SKU`
