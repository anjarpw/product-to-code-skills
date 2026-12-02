# TASK-6.2 Frontend: give, replace and remove a line discount on the web till with a percentage or rupiah form per line

[EPIC-1 Café point of sale](../index.md) › STORY-6 Discount an item line › TASK-6.2

> As an owner, I want that a sale line to be discounted by a percentage or a fixed amount I type in at checkout so that I can give a price reduction on a single item.

- Requirement: REQ-005 Discount an item line
- Use case: USC-014 · Endpoints: API-021, API-022
- Previous: [TASK-6.1](../STORY-06-discount-an-item-line/TASK-6.1-backend.md) · Next: [TASK-6.3](../STORY-06-discount-an-item-line/TASK-6.3-tablet.md)

## Sub-tasks

- [ ] [SUB-6.2.1](#sub-621-add-the-web-line-discount-hooks) Add the web line discount hooks
- [ ] [SUB-6.2.2](#sub-622-build-the-web-line-discount-form) Build the web line discount form
- [ ] [SUB-6.2.3](#sub-623-write-the-web-end-to-end-test-for-line-discounts) Write the web end-to-end test for line discounts

---

## SUB-6.2.1 Add the web line discount hooks

**What to do**

Add `discountLine(saleId, lineId, body)` (PUT, API-021) and `removeLineDiscount(saleId, lineId)` (DELETE, API-022) to `apps/web/src/api-client/sales.ts`, and `useDiscountLine` and `useRemoveLineDiscount` to `apps/web/src/features/till/hooks/`, writing the returned SaleDto into the sale cache, retry 0, NetworkError reloading the sale (CONV-019, ADR-019). Tests with the api-client faked.

- **Refs:** EPIC-1 › STORY-6 › TASK-6.2 · API-021, API-022, DiscountRequest, SaleDto, CONV-019
- **Where:** `apps/web/src/api-client/sales.ts`, `apps/web/src/features/till/hooks/`
- **Done when:** the hook tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-6.2.1: Add the web line discount hooks`

---

## SUB-6.2.2 Build the web line discount form

**What to do**

Create `apps/web/src/features/till/components/LineDiscountForm.tsx`, opened from a line in `SaleLineList`: a kind toggle (% or Rp), a value entered with a new `NumberPad` primitive in `apps/web/src/ui/`, Apply and Remove discount. It uses `@tanstack/react-form` with `discountRequest`; 422 `discount_exceeds_amount` and `fieldErrors` show on the value field and keep the input (CONV-020). The line then shows the discount and the line total from the API (CONV-018). Component tests: ACC-018 a value of 120% is refused before sending, and a 422 `discount_exceeds_amount` shows on the field; Remove sends DELETE.

- **Refs:** EPIC-1 › STORY-6 › TASK-6.2 · API-021, API-022, DiscountRequest, ACC-016, ACC-017, ACC-018, CONV-018, CONV-020, CONV-024
- **Where:** `apps/web/src/features/till/components/LineDiscountForm.tsx`, `apps/web/src/ui/NumberPad.tsx`
- **Done when:** the line discount form tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-6.2.2: Build the web line discount form`

---

## SUB-6.2.3 Write the web end-to-end test for line discounts

**What to do**

Write `apps/web/e2e/line-discount.spec.ts` on the seeded database, signed in, with an open sale:

- **ACC-016:** Croissant × 2 (40,000) with 10% off shows a line total of Rp 36.000.
- **ACC-017:** Croissant × 1 with Rp 5.000 off shows Rp 15.000.
- **ACC-018:** Croissant × 1 with Rp 20.001 off is refused and the line stays Rp 20.000.

Run on the desktop and iPad projects.

- **Refs:** EPIC-1 › STORY-6 › TASK-6.2 · ACC-016, ACC-017, ACC-018, NFR-001
- **Where:** `apps/web/e2e/line-discount.spec.ts`
- **Done when:** `npm run e2e --workspace apps/web` passes the spec on both projects, and the build, lint and tests still pass
- **Commit:** `SUB-6.2.3: Write the web end-to-end test for line discounts`
