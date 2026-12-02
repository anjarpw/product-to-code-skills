# TASK-7.1 Backend: give, replace or remove a sale discount through /api/sales/{saleId}/discount, applied after line discounts, rounded half up to whole rupiah and never above the subtotal

[EPIC-1 Café point of sale](../index.md) › STORY-7 Discount the whole sale › TASK-7.1

> As an owner, I want that a sale to be discounted as a whole by a percentage or a fixed amount I type in at checkout, after any line discounts, so that I can give a reduction on the whole order.

- Requirement: REQ-006 Discount the whole sale
- Use case: USC-015 · Endpoints: API-023, API-024
- Previous: [TASK-6.3](../STORY-06-discount-an-item-line/TASK-6.3-tablet.md) · Next: [TASK-7.2](../STORY-07-discount-the-whole-sale/TASK-7.2-frontend.md)

## Sub-tasks

- [ ] [SUB-7.1.1](#sub-711-write-expected-failure-unit-tests-for-discountsale) Write expected-failure unit tests for DiscountSale
- [ ] [SUB-7.1.2](#sub-712-implement-sale-discountsale-and-removesalediscount) Implement Sale discountSale and removeSaleDiscount
- [ ] [SUB-7.1.3](#sub-713-implement-discountsale) Implement DiscountSale
- [ ] [SUB-7.1.4](#sub-714-add-the-sale-discount-endpoint-api-023) Add the sale discount endpoint API-023
- [ ] [SUB-7.1.5](#sub-715-add-the-remove-sale-discount-endpoint-api-024) Add the remove sale discount endpoint API-024
- [ ] [SUB-7.1.6](#sub-716-test-the-sale-discount-columns-on-postgresql) Test the sale discount columns on PostgreSQL

---

## SUB-7.1.1 Write expected-failure unit tests for DiscountSale

**What to do**

Create `apps/api/test/sales/discount-sale.spec.ts` with the sale fakes:

- **ACC-019:** given an open sale with a subtotal of 50,000 IDR after line discounts, when the owner gives a 10% sale discount, then the total is 45,000 IDR.
- **ACC-020:** given a subtotal of 50,000 IDR, when the owner gives a fixed sale discount of 60,000 IDR, then DiscountExceedsAmount is thrown and the total stays 50,000 (`save` not called).
- **ACC-021:** given a subtotal of 12,345 IDR, when the owner gives a 10% sale discount, then the discount is rounded to 1,235 IDR and the total is 11,110 IDR.
- `remove` restores the total to the subtotal; with a 10% sale discount, adding a line recomputes the discount; with a fixed 30,000 sale discount on 40,000, removing a 20,000 line throws DiscountExceedsAmount and the line stays; a paid sale throws SaleNotOpen.

Commit them with `test.fails`. Implement nothing.

- **Refs:** EPIC-1 › STORY-7 › TASK-7.1 · USC-015, USC-013, ACC-019, ACC-020, ACC-021, ACC-028, CONV-014
- **Where:** `apps/api/test/sales/discount-sale.spec.ts`
- **Done when:** the new tests are committed as expected failures and fail only because the behaviour is missing, and the build, lint and tests still pass
- **Commit:** `SUB-7.1.1: Add expected-failure unit tests for DiscountSale`

---

## SUB-7.1.2 Implement Sale discountSale and removeSaleDiscount

**What to do**

In `sale.ts` implement `discountSale(discount)` and `removeSaleDiscount()`: SaleNotOpen unless open; the discount amount is `discount.amountOn(subtotal)` (percentage rounded half up; a fixed amount above the subtotal throws DiscountExceedsAmount); total = subtotal − discount amount, never below zero (ENT-003). Every change that alters the subtotal (addLine, changeLineQuantity, removeLine, discountLine, removeLineDiscount) now re-applies the sale discount: a percentage is recomputed, and a fixed amount above the new subtotal throws DiscountExceedsAmount with nothing changed. Domain unit tests with the ACC-019 to ACC-021 values.

- **Refs:** EPIC-1 › STORY-7 › TASK-7.1 · ENT-003, ACC-019, ACC-020, ACC-021, ADR-007, CONV-003
- **Where:** `apps/api/src/domains/sales/domain/sale.ts`, `apps/api/test/sales/sale.spec.ts`
- **Done when:** the sale discount domain tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-7.1.2: Implement Sale discountSale and removeSaleDiscount`

---

## SUB-7.1.3 Implement DiscountSale

**What to do**

Replace the NotImplementedError in DiscountSale: `execute({ saleId, discount })` converts the request value (percent to BasisPoints, amount to Money), then inside TransactionRunner `getForUpdate` (SaleNotFound), `sale.discountSale`, save and return; `remove({ saleId })` uses `removeSaleDiscount`. Turn the expected failures of SUB-7.1.1 into normal tests and make them pass.

- **Refs:** EPIC-1 › STORY-7 › TASK-7.1 · USC-015, ACC-019, ACC-020, ACC-021, ADR-008, CONV-003
- **Where:** `apps/api/src/domains/sales/application/use-cases/`, `apps/api/test/sales/discount-sale.spec.ts`
- **Done when:** every test from SUB-7.1.1 passes, and the build, lint and tests still pass
- **Commit:** `SUB-7.1.3: Implement DiscountSale`

---

## SUB-7.1.4 Add the sale discount endpoint API-023

**What to do**

Add `PUT /api/sales/{saleId}/discount` (API-023) to `sale.controller.ts`: validate with `discountRequest`, call `DiscountSale.execute`, answer 200 `SaleDto` with `discount`, `discountAmount` and `total`. HTTP tests: 200 (ACC-019, ACC-021 values); 401 `unauthenticated`; 403 `origin_rejected`; 404 `sale_not_found`; 409 `sale_not_open`; 422 `discount_exceeds_amount` (ACC-020); 422 `validation_failed` for 100.5%.

- **Refs:** EPIC-1 › STORY-7 › TASK-7.1 · API-023, USC-015, DiscountRequest, SaleDto, ACC-019, ACC-020, ACC-021
- **Where:** `apps/api/src/domains/sales/adapters/http/sale.controller.ts`, `apps/api/test/sales/`
- **Done when:** HTTP tests cover 200 and every listed error, and the build, lint and tests still pass
- **Commit:** `SUB-7.1.4: Add the sale discount endpoint (API-023)`

---

## SUB-7.1.5 Add the remove sale discount endpoint API-024

**What to do**

Add `DELETE /api/sales/{saleId}/discount` (API-024): call `DiscountSale.remove`, answer 200 `SaleDto` with discount null and total equal to subtotal. HTTP tests: 200; 401 `unauthenticated`; 403 `origin_rejected`; 404 `sale_not_found`; 409 `sale_not_open`.

- **Refs:** EPIC-1 › STORY-7 › TASK-7.1 · API-024, USC-015, SaleDto
- **Where:** `apps/api/src/domains/sales/adapters/http/sale.controller.ts`, `apps/api/test/sales/`
- **Done when:** HTTP tests cover 200 and every listed error, and the build, lint and tests still pass
- **Commit:** `SUB-7.1.5: Add the remove sale discount endpoint (API-024)`

---

## SUB-7.1.6 Test the sale discount columns on PostgreSQL

**What to do**

Integration tests for the sale discount in DrizzleSaleRepository: a 10% sale discount on 12,345 is stored as percentage, 1000 basis points, `discount_amount` 1,235 and `total` 11,110, and reloads equal (ACC-021); a fixed discount is stored as amount; removal stores nulls and 0. Raw inserts violating `total = subtotal - discount_amount` or `discount_amount BETWEEN 0 AND subtotal` are refused. Change the mapper only if these tests show a problem.

- **Refs:** EPIC-1 › STORY-7 › TASK-7.1 · sales, USC-015, ACC-019, ACC-021, ADR-007, NFR-003
- **Where:** `apps/api/src/domains/sales/adapters/persistence/`, `apps/api/test/sales/sale.repository.int-spec.ts`
- **Done when:** the integration tests pass on PostgreSQL, and the build, lint and tests still pass
- **Commit:** `SUB-7.1.6: Test the sale discount columns on PostgreSQL`
