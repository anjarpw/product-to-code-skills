# TASK-5.2 Frontend: ring up a sale on the web till, starting or resuming an open sale and showing the lines and totals the API returns

[EPIC-1 Café point of sale](../index.md) › STORY-5 Ring up a sale › TASK-5.2

> As an owner, I want that a sale to be built from active SKUs, found by name, code or barcode, with a whole quantity per line, and to be changeable until payment, so that every item the customer orders is charged correctly.

- Requirement: REQ-004 Ring up a sale
- Use case: USC-010, USC-012, USC-013, USC-019 · Endpoints: API-015, API-016, API-017, API-019, API-020
- Previous: [TASK-5.1](../STORY-05-ring-up-a-sale/TASK-5.1-backend.md) · Next: [TASK-5.3](../STORY-05-ring-up-a-sale/TASK-5.3-tablet.md)

## Sub-tasks

- [ ] [SUB-5.2.1](#sub-521-add-the-web-sale-hooks) Add the web sale hooks
- [ ] [SUB-5.2.2](#sub-522-build-the-web-sale-lines-and-totals) Build the web sale lines and totals
- [ ] [SUB-5.2.3](#sub-523-build-the-web-till-screen) Build the web till screen
- [ ] [SUB-5.2.4](#sub-524-write-the-web-end-to-end-test-for-ringing-up-a-sale) Write the web end-to-end test for ringing up a sale

---

## SUB-5.2.1 Add the web sale hooks

**What to do**

Add to `apps/web/src/api-client/sales.ts`: `startSale()` (API-015), `listSales(query)` (API-016), `getSale(id)` (API-017), `changeLineQuantity(saleId, lineId, body)` (API-019) and `removeLine(saleId, lineId)` (API-020). In `apps/web/src/features/till/hooks/` add `useStartSale`, `useOpenSale` (the newest sale with status open, to resume it), `useSale`, `useChangeLineQuantity` and `useRemoveLine`: retry 0, write the returned SaleDto into `saleKeys.detail`, and on NetworkError invalidate and refetch the sale before offering a retry (CONV-019, ADR-019). Tests with the api-client faked, including the NetworkError path.

- **Refs:** EPIC-1 › STORY-5 › TASK-5.2 · API-015, API-016, API-017, API-019, API-020, SaleDto, SaleSummaryPage, CONV-019, ADR-019
- **Where:** `apps/web/src/api-client/sales.ts`, `apps/web/src/features/till/hooks/`
- **Done when:** the sale hook tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-5.2.1: Add the web sale hooks`

---

## SUB-5.2.2 Build the web sale lines and totals

**What to do**

Create `SaleLineList.tsx` and `SaleTotals.tsx` in `apps/web/src/features/till/components/`: each line shows the SKU name, a quantity stepper and input (whole numbers 1-999, checked with `lineQuantityRequest` before sending), unit price, line total and a Remove button; the totals show subtotal, discount and total exactly as the API returns them, never computed in the client (CONV-018). Component tests: a quantity of 0 or 1.5 is refused before sending (ACC-013); the amounts from a SaleDto are shown unchanged.

- **Refs:** EPIC-1 › STORY-5 › TASK-5.2 · API-019, API-020, LineQuantityRequest, SaleLineDto, ACC-013, ACC-014, CONV-018, CONV-024
- **Where:** `apps/web/src/features/till/components/`
- **Done when:** the line and totals component tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-5.2.2: Build the web sale lines and totals`

---

## SUB-5.2.3 Build the web till screen

**What to do**

Fill `apps/web/src/features/till/TillScreen.tsx`: on load, resume the open sale from `useOpenSale` or offer New sale (`useStartSale`); show the sale number; wire `SkuSearchPanel.onAdd` to `useAddLine` with a quantity (default 1); render `SaleLineList` and `SaleTotals`. Show an ApiError's message in a `Notice`, and on NetworkError say the action was not recorded and show the reloaded sale (ADR-019, NFR-002). Split into small components if the file grows (CONV-026). Component tests: a barcode with no match shows No SKU found and the sale is unchanged (ACC-015); a network failure shows Not recorded and refetches the sale.

- **Refs:** EPIC-1 › STORY-5 › TASK-5.2 · API-015, API-016, API-018, USC-010, USC-011, ACC-012, ACC-015, ADR-019, NFR-002, CONV-021, CONV-026
- **Where:** `apps/web/src/features/till/TillScreen.tsx`
- **Done when:** the till screen tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-5.2.3: Build the web till screen`

---

## SUB-5.2.4 Write the web end-to-end test for ringing up a sale

**What to do**

Write `apps/web/e2e/ring-up.spec.ts` on the seeded database, signed in:

- **ACC-012:** start a sale, add Iced Tea with quantity 2 and Croissant with quantity 1; two lines and a subtotal of Rp 44.000.
- **ACC-013:** enter quantity 0; it is refused and the lines do not change.
- **ACC-014:** change Croissant to 2 (subtotal Rp 64.000), then remove Iced Tea (subtotal Rp 40.000).
- **ACC-015:** type the barcode 0000000000000; No SKU found, and the sale does not change.

Run on the desktop and iPad projects.

- **Refs:** EPIC-1 › STORY-5 › TASK-5.2 · ACC-012, ACC-013, ACC-014, ACC-015, NFR-001
- **Where:** `apps/web/e2e/ring-up.spec.ts`
- **Done when:** `npm run e2e --workspace apps/web` passes the spec on both projects, and the build, lint and tests still pass
- **Commit:** `SUB-5.2.4: Write the web end-to-end test for ringing up a sale`
