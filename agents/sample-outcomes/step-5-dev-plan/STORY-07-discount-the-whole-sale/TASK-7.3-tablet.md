# TASK-7.3 Frontend: give, replace and remove a sale discount on the tablet till from the totals panel

[EPIC-1 Café point of sale](../index.md) › STORY-7 Discount the whole sale › TASK-7.3

> As an owner, I want that a sale to be discounted as a whole by a percentage or a fixed amount I type in at checkout, after any line discounts, so that I can give a reduction on the whole order.

- Requirement: REQ-006 Discount the whole sale
- Use case: USC-015 · Endpoints: API-023, API-024
- Previous: [TASK-7.2](../STORY-07-discount-the-whole-sale/TASK-7.2-frontend.md) · Next: [TASK-8.1](../STORY-08-record-payment/TASK-8.1-backend.md)

## Sub-tasks

- [ ] [SUB-7.3.1](#sub-731-add-the-tablet-sale-discount-hooks) Add the tablet sale discount hooks
- [ ] [SUB-7.3.2](#sub-732-build-the-tablet-sale-discount-form) Build the tablet sale discount form
- [ ] [SUB-7.3.3](#sub-733-write-the-tablet-maestro-flow-for-sale-discounts) Write the tablet Maestro flow for sale discounts

---

## SUB-7.3.1 Add the tablet sale discount hooks

**What to do**

Add `discountSale` (API-023) and `removeSaleDiscount` (API-024) to `apps/tablet/src/api-client/sales.ts`, and `useDiscountSale` and `useRemoveSaleDiscount` to the tablet till hooks with the web cache rules (CONV-019). Tests with the api-client mocked.

- **Refs:** EPIC-1 › STORY-7 › TASK-7.3 · API-023, API-024, DiscountRequest, SaleDto, CONV-019
- **Where:** `apps/tablet/src/api-client/sales.ts`, `apps/tablet/src/features/till/hooks/`
- **Done when:** the tablet hook tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-7.3.1: Add the tablet sale discount hooks`

---

## SUB-7.3.2 Build the tablet sale discount form

**What to do**

Create `apps/tablet/src/features/till/components/SaleDiscountForm.tsx` as a sheet from the totals panel: % or Rp toggle, numeric value, Apply and Remove, with `@tanstack/react-form` and `discountRequest`; `discount_exceeds_amount` on the value field. The totals show the API's sale discount and total (CONV-018). RNTL tests: ACC-020 refusal shown and total unchanged.

- **Refs:** EPIC-1 › STORY-7 › TASK-7.3 · API-023, API-024, ACC-019, ACC-020, ACC-021, CONV-018, CONV-020
- **Where:** `apps/tablet/src/features/till/components/`
- **Done when:** the tablet sale discount tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-7.3.2: Build the tablet sale discount form`

---

## SUB-7.3.3 Write the tablet Maestro flow for sale discounts

**What to do**

Write `apps/tablet/.maestro/sale-discount.yaml` on the seeded backend, signed in: Croissant × 2 and Mineral Water × 2 with 10% off shows Rp 45.000 (ACC-019); a fixed Rp 60.000 is refused and the total stays Rp 50.000 (ACC-020). Run on both simulators.

- **Refs:** EPIC-1 › STORY-7 › TASK-7.3 · ACC-019, ACC-020, NFR-001
- **Where:** `apps/tablet/.maestro/sale-discount.yaml`
- **Done when:** `maestro test apps/tablet/.maestro/sale-discount.yaml` passes on both simulators, and the build, lint and tests still pass
- **Commit:** `SUB-7.3.3: Write the tablet Maestro flow for sale discounts`
