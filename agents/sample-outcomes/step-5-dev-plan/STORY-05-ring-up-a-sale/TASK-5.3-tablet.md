# TASK-5.3 Frontend: ring up a sale on the tablet till, starting or resuming an open sale and showing the lines and totals the API returns

[EPIC-1 Café point of sale](../index.md) › STORY-5 Ring up a sale › TASK-5.3

> As an owner, I want that a sale to be built from active SKUs, found by name, code or barcode, with a whole quantity per line, and to be changeable until payment, so that every item the customer orders is charged correctly.

- Requirement: REQ-004 Ring up a sale
- Use case: USC-010, USC-012, USC-013, USC-019 · Endpoints: API-015, API-016, API-017, API-019, API-020
- Previous: [TASK-5.2](../STORY-05-ring-up-a-sale/TASK-5.2-frontend.md) · Next: [TASK-6.1](../STORY-06-discount-an-item-line/TASK-6.1-backend.md)

## Sub-tasks

- [ ] [SUB-5.3.1](#sub-531-add-the-tablet-sale-hooks) Add the tablet sale hooks
- [ ] [SUB-5.3.2](#sub-532-build-the-tablet-sale-lines-and-totals) Build the tablet sale lines and totals
- [ ] [SUB-5.3.3](#sub-533-build-the-tablet-till-screen) Build the tablet till screen
- [ ] [SUB-5.3.4](#sub-534-write-the-tablet-maestro-flow-for-ringing-up-a-sale) Write the tablet Maestro flow for ringing up a sale

---

## SUB-5.3.1 Add the tablet sale hooks

**What to do**

Add `startSale`, `listSales`, `getSale`, `changeLineQuantity` and `removeLine` (API-015, API-016, API-017, API-019, API-020) to `apps/tablet/src/api-client/sales.ts`, and `useStartSale`, `useOpenSale`, `useSale`, `useChangeLineQuantity` and `useRemoveLine` to `apps/tablet/src/features/till/hooks/`, with the web cache and NetworkError rules (CONV-019, ADR-019). Tests with the api-client mocked, including the NetworkError path.

- **Refs:** EPIC-1 › STORY-5 › TASK-5.3 · API-015, API-016, API-017, API-019, API-020, SaleDto, CONV-019, ADR-019
- **Where:** `apps/tablet/src/api-client/sales.ts`, `apps/tablet/src/features/till/hooks/`
- **Done when:** the tablet sale hook tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-5.3.1: Add the tablet sale hooks`

---

## SUB-5.3.2 Build the tablet sale lines and totals

**What to do**

Create `SaleLineList.tsx` and `SaleTotals.tsx` in `apps/tablet/src/features/till/components/`: lines with name, quantity stepper (whole numbers 1-999, checked with `lineQuantityRequest`), unit price, line total and Remove; totals as returned by the API (CONV-018). Touch targets at least 48 dp. RNTL tests: quantity 0 refused before sending (ACC-013); amounts shown unchanged.

- **Refs:** EPIC-1 › STORY-5 › TASK-5.3 · API-019, API-020, LineQuantityRequest, ACC-013, ACC-014, CONV-018, CONV-024
- **Where:** `apps/tablet/src/features/till/components/`
- **Done when:** the tablet line and totals tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-5.3.2: Build the tablet sale lines and totals`

---

## SUB-5.3.3 Build the tablet till screen

**What to do**

Fill `apps/tablet/src/features/till/TillScreen.tsx`: resume the open sale or offer New sale, show the sale number, wire the search panel's Add to `useAddLine` with a quantity, and render the lines and totals. Show ApiError messages, and on NetworkError say Not recorded and show the reloaded sale (ADR-019, NFR-002). RNTL tests: ACC-015 No SKU found; a network failure shows Not recorded and refetches.

- **Refs:** EPIC-1 › STORY-5 › TASK-5.3 · API-015, API-016, API-018, ACC-012, ACC-015, ADR-019, NFR-002, CONV-021
- **Where:** `apps/tablet/src/features/till/TillScreen.tsx`
- **Done when:** the tablet till screen tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-5.3.3: Build the tablet till screen`

---

## SUB-5.3.4 Write the tablet Maestro flow for ringing up a sale

**What to do**

Write `apps/tablet/.maestro/ring-up.yaml` on the seeded backend, signed in: start a sale, add Iced Tea × 2 and Croissant × 1 and see a subtotal of Rp 44.000 (ACC-012); change Croissant to 2 and remove Iced Tea, seeing Rp 64.000 then Rp 40.000 (ACC-014); type an unknown barcode and see No SKU found (ACC-015). Run on both simulators.

- **Refs:** EPIC-1 › STORY-5 › TASK-5.3 · ACC-012, ACC-014, ACC-015, NFR-001
- **Where:** `apps/tablet/.maestro/ring-up.yaml`
- **Done when:** `maestro test apps/tablet/.maestro/ring-up.yaml` passes on both simulators, and the build, lint and tests still pass
- **Commit:** `SUB-5.3.4: Write the tablet Maestro flow for ringing up a sale`
