# TASK-7.2 Frontend: give, replace and remove a sale discount on the web till from the totals panel

[EPIC-1 Café point of sale](../index.md) › STORY-7 Discount the whole sale › TASK-7.2

> As an owner, I want that a sale to be discounted as a whole by a percentage or a fixed amount I type in at checkout, after any line discounts, so that I can give a reduction on the whole order.

- Requirement: REQ-006 Discount the whole sale
- Use case: USC-015 · Endpoints: API-023, API-024
- Previous: [TASK-7.1](../STORY-07-discount-the-whole-sale/TASK-7.1-backend.md) · Next: [TASK-7.3](../STORY-07-discount-the-whole-sale/TASK-7.3-tablet.md)

## Sub-tasks

- [ ] [SUB-7.2.1](#sub-721-add-the-web-sale-discount-hooks) Add the web sale discount hooks
- [ ] [SUB-7.2.2](#sub-722-build-the-web-sale-discount-form) Build the web sale discount form
- [ ] [SUB-7.2.3](#sub-723-write-the-web-end-to-end-test-for-sale-discounts) Write the web end-to-end test for sale discounts

---

## SUB-7.2.1 Add the web sale discount hooks

**What to do**

Add `discountSale(saleId, body)` (PUT, API-023) and `removeSaleDiscount(saleId)` (DELETE, API-024) to `apps/web/src/api-client/sales.ts`, and `useDiscountSale` and `useRemoveSaleDiscount` to the till hooks, with retry 0, the returned SaleDto written to the cache and NetworkError reloading the sale (CONV-019, ADR-019). Tests with the api-client faked.

- **Refs:** EPIC-1 › STORY-7 › TASK-7.2 · API-023, API-024, DiscountRequest, SaleDto, CONV-019
- **Where:** `apps/web/src/api-client/sales.ts`, `apps/web/src/features/till/hooks/`
- **Done when:** the hook tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-7.2.1: Add the web sale discount hooks`

---

## SUB-7.2.2 Build the web sale discount form

**What to do**

Create `apps/web/src/features/till/components/SaleDiscountForm.tsx`, opened from `SaleTotals`: % or Rp toggle, value through `NumberPad`, Apply and Remove, with `@tanstack/react-form` and `discountRequest`; `discount_exceeds_amount` shows on the value field and the input is kept (CONV-020). `SaleTotals` shows the sale discount and total from the API, never computed (CONV-018). Component tests: a 422 `discount_exceeds_amount` shows on the field and the total stays (ACC-020); Remove sends DELETE.

- **Refs:** EPIC-1 › STORY-7 › TASK-7.2 · API-023, API-024, DiscountRequest, ACC-019, ACC-020, ACC-021, CONV-018, CONV-020
- **Where:** `apps/web/src/features/till/components/SaleDiscountForm.tsx`, `apps/web/src/features/till/components/SaleTotals.tsx`
- **Done when:** the sale discount form tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-7.2.2: Build the web sale discount form`

---

## SUB-7.2.3 Write the web end-to-end test for sale discounts

**What to do**

Write `apps/web/e2e/sale-discount.spec.ts` on the seeded database, signed in:

- **ACC-019:** Croissant × 2 and Mineral Water × 2 (subtotal 50,000) with 10% off the sale shows a total of Rp 45.000.
- **ACC-020:** on the same subtotal, a fixed Rp 60.000 sale discount is refused and the total stays Rp 50.000.
- **ACC-021:** with a SKU created in the test at 12,345 IDR, 10% off the sale shows a discount of Rp 1.235 and a total of Rp 11.110.

Run on the desktop and iPad projects.

- **Refs:** EPIC-1 › STORY-7 › TASK-7.2 · ACC-019, ACC-020, ACC-021, NFR-001
- **Where:** `apps/web/e2e/sale-discount.spec.ts`
- **Done when:** `npm run e2e --workspace apps/web` passes the spec on both projects, and the build, lint and tests still pass
- **Commit:** `SUB-7.2.3: Write the web end-to-end test for sale discounts`
