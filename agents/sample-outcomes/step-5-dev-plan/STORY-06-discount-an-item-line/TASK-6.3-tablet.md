# TASK-6.3 Frontend: give, replace and remove a line discount on the tablet till with a percentage or rupiah form per line

[EPIC-1 Café point of sale](../index.md) › STORY-6 Discount an item line › TASK-6.3

> As an owner, I want that a sale line to be discounted by a percentage or a fixed amount I type in at checkout so that I can give a price reduction on a single item.

- Requirement: REQ-005 Discount an item line
- Use case: USC-014 · Endpoints: API-021, API-022
- Previous: [TASK-6.2](../STORY-06-discount-an-item-line/TASK-6.2-frontend.md) · Next: [TASK-7.1](../STORY-07-discount-the-whole-sale/TASK-7.1-backend.md)

## Sub-tasks

- [ ] [SUB-6.3.1](#sub-631-add-the-tablet-line-discount-hooks) Add the tablet line discount hooks
- [ ] [SUB-6.3.2](#sub-632-build-the-tablet-line-discount-form) Build the tablet line discount form
- [ ] [SUB-6.3.3](#sub-633-write-the-tablet-maestro-flow-for-line-discounts) Write the tablet Maestro flow for line discounts

---

## SUB-6.3.1 Add the tablet line discount hooks

**What to do**

Add `discountLine` (API-021) and `removeLineDiscount` (API-022) to `apps/tablet/src/api-client/sales.ts`, and `useDiscountLine` and `useRemoveLineDiscount` to the tablet till hooks with the web cache rules (CONV-019). Tests with the api-client mocked.

- **Refs:** EPIC-1 › STORY-6 › TASK-6.3 · API-021, API-022, DiscountRequest, SaleDto, CONV-019
- **Where:** `apps/tablet/src/api-client/sales.ts`, `apps/tablet/src/features/till/hooks/`
- **Done when:** the tablet hook tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-6.3.1: Add the tablet line discount hooks`

---

## SUB-6.3.2 Build the tablet line discount form

**What to do**

Create `apps/tablet/src/features/till/components/LineDiscountForm.tsx` as a sheet opened from a line: % or Rp toggle, numeric keyboard value, Apply and Remove, with `@tanstack/react-form` and `discountRequest`; `discount_exceeds_amount` and `fieldErrors` on the value field (CONV-020). RNTL tests: 120% refused before sending; a 422 shows on the field (ACC-018).

- **Refs:** EPIC-1 › STORY-6 › TASK-6.3 · API-021, API-022, ACC-016, ACC-017, ACC-018, CONV-020, CONV-024
- **Where:** `apps/tablet/src/features/till/components/LineDiscountForm.tsx`
- **Done when:** the tablet line discount tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-6.3.2: Build the tablet line discount form`

---

## SUB-6.3.3 Write the tablet Maestro flow for line discounts

**What to do**

Write `apps/tablet/.maestro/line-discount.yaml` on the seeded backend, signed in: Croissant × 2 with 10% off shows Rp 36.000 (ACC-016); Croissant × 1 with Rp 5.000 off shows Rp 15.000 (ACC-017); Rp 20.001 off is refused (ACC-018). Run on both simulators.

- **Refs:** EPIC-1 › STORY-6 › TASK-6.3 · ACC-016, ACC-017, ACC-018, NFR-001
- **Where:** `apps/tablet/.maestro/line-discount.yaml`
- **Done when:** `maestro test apps/tablet/.maestro/line-discount.yaml` passes on both simulators, and the build, lint and tests still pass
- **Commit:** `SUB-6.3.3: Write the tablet Maestro flow for line discounts`
