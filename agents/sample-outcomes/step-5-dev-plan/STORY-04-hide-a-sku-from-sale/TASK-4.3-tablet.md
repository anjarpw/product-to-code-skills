# TASK-4.3 Frontend: toggle a SKU's availability in the tablet SKU list and search only sellable SKUs on the tablet till

[EPIC-1 Café point of sale](../index.md) › STORY-4 Hide a SKU from sale › TASK-4.3

> As an owner, I want that a SKU to be marked inactive when it is no longer offered so that it cannot be sold by mistake while its sales history is kept.

- Requirement: REQ-003 Hide a SKU from sale
- Use case: USC-003, USC-005, USC-011 · Endpoints: API-013, API-014, API-018
- Previous: [TASK-4.2](../STORY-04-hide-a-sku-from-sale/TASK-4.2-frontend.md) · Next: [TASK-5.1](../STORY-05-ring-up-a-sale/TASK-5.1-backend.md)

## Sub-tasks

- [ ] [SUB-4.3.1](#sub-431-add-the-tablet-availability-and-sellable-sku-hooks) Add the tablet availability and sellable SKU hooks
- [ ] [SUB-4.3.2](#sub-432-add-the-availability-toggle-to-the-tablet-sku-list) Add the availability toggle to the tablet SKU list
- [ ] [SUB-4.3.3](#sub-433-build-the-tablet-till-sku-search-panel) Build the tablet till SKU search panel
- [ ] [SUB-4.3.4](#sub-434-write-the-tablet-maestro-flow-for-hiding-a-sku) Write the tablet Maestro flow for hiding a SKU

---

## SUB-4.3.1 Add the tablet availability and sellable SKU hooks

**What to do**

Add `changeSkuAvailability` (API-013) and `findSellableSkus` (API-014) to `apps/tablet/src/api-client/catalogue.ts`, and `addLine` (API-018) to a new `apps/tablet/src/api-client/sales.ts`. Add `useChangeSkuAvailability`, and in `apps/tablet/src/features/till/hooks/` the `saleKeys` factory, `useSellableSkus` and `useAddLine` with the web cache and NetworkError rules (CONV-019, ADR-019). Tests with the api-client mocked.

- **Refs:** EPIC-1 › STORY-4 › TASK-4.3 · API-013, API-014, API-018, SellableSkuList, SaleDto, CONV-019, ADR-019
- **Where:** `apps/tablet/src/api-client/`, `apps/tablet/src/features/catalogue/hooks/`, `apps/tablet/src/features/till/hooks/`
- **Done when:** the tablet hook tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-4.3.1: Add the tablet availability and sellable SKU hooks`

---

## SUB-4.3.2 Add the availability toggle to the tablet SKU list

**What to do**

Add an Offered for sale switch to each row of the tablet `SkuListScreen`, calling `useChangeSkuAvailability`; inactive rows stay listed and are marked. RNTL tests: switching off and on again (ACC-010).

- **Refs:** EPIC-1 › STORY-4 › TASK-4.3 · API-013, USC-003, ACC-010, CONV-024
- **Where:** `apps/tablet/src/features/catalogue/`
- **Done when:** the tablet toggle tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-4.3.2: Add the availability toggle to the tablet SKU list`

---

## SUB-4.3.3 Build the tablet till SKU search panel

**What to do**

Create `apps/tablet/src/features/till/components/SkuSearchPanel.tsx` and mount it on the tablet till placeholder: a search input and a barcode input (a hardware scanner types into it and submits), results with name, code and price, an Add button per result calling `onAdd(skuId)`, and No SKU found on an empty result (ACC-009, ACC-015). Camera scanning is not in the design and is not built. RNTL tests: results render; empty shows No SKU found.

- **Refs:** EPIC-1 › STORY-4 › TASK-4.3 · API-014, USC-005, ACC-009, ACC-015, CONV-024
- **Where:** `apps/tablet/src/features/till/components/SkuSearchPanel.tsx`, `apps/tablet/src/features/till/TillScreen.tsx`
- **Done when:** the tablet search panel tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-4.3.3: Build the tablet till SKU search panel`

---

## SUB-4.3.4 Write the tablet Maestro flow for hiding a SKU

**What to do**

Write `apps/tablet/.maestro/hide-sku.yaml` on the seeded backend, signed in: mark PST-01 Croissant inactive, search it on the till and see No SKU found (ACC-009); mark it active again and see it listed (ACC-010). Run on both simulators.

- **Refs:** EPIC-1 › STORY-4 › TASK-4.3 · ACC-009, ACC-010, NFR-001
- **Where:** `apps/tablet/.maestro/hide-sku.yaml`
- **Done when:** `maestro test apps/tablet/.maestro/hide-sku.yaml` passes on both simulators, and the build, lint and tests still pass
- **Commit:** `SUB-4.3.4: Write the tablet Maestro flow for hiding a SKU`
