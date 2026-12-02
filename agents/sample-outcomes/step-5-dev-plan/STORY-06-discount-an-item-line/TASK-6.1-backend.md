# TASK-6.1 Backend: give, replace or remove a line discount through /api/sales/{saleId}/lines/{lineId}/discount, computed by Money in whole rupiah with half-up rounding and never above the line amount

[EPIC-1 Café point of sale](../index.md) › STORY-6 Discount an item line › TASK-6.1

> As an owner, I want that a sale line to be discounted by a percentage or a fixed amount I type in at checkout so that I can give a price reduction on a single item.

- Requirement: REQ-005 Discount an item line
- Use case: USC-014 · Endpoints: API-021, API-022
- Previous: [TASK-5.3](../STORY-05-ring-up-a-sale/TASK-5.3-tablet.md) · Next: [TASK-6.2](../STORY-06-discount-an-item-line/TASK-6.2-frontend.md)

## Sub-tasks

- [ ] [SUB-6.1.1](#sub-611-write-expected-failure-unit-tests-for-discountline) Write expected-failure unit tests for DiscountLine
- [ ] [SUB-6.1.2](#sub-612-implement-sale-discountline-and-removelinediscount) Implement Sale discountLine and removeLineDiscount
- [ ] [SUB-6.1.3](#sub-613-implement-discountline) Implement DiscountLine
- [ ] [SUB-6.1.4](#sub-614-add-the-line-discount-endpoint-api-021) Add the line discount endpoint API-021
- [ ] [SUB-6.1.5](#sub-615-add-the-remove-line-discount-endpoint-api-022) Add the remove line discount endpoint API-022
- [ ] [SUB-6.1.6](#sub-616-test-the-line-discount-columns-on-postgresql) Test the line discount columns on PostgreSQL

---

## SUB-6.1.1 Write expected-failure unit tests for DiscountLine

**What to do**

Create `apps/api/test/sales/discount-line.spec.ts` with the sale fakes (they exist from SUB-4.1.3, so no fakes sub-task here):

- **ACC-016:** given an open sale with a line of 2 × 20,000 IDR, when the owner gives the line a 10% discount, then the line discount is 4,000 and the line total 36,000 IDR.
- **ACC-017:** given a line of 1 × 20,000 IDR, when the owner gives a discount of 5,000 IDR, then the line total is 15,000 IDR.
- **ACC-018:** given a line of 1 × 20,000 IDR, when the owner enters a fixed discount of 20,001 IDR, then DiscountExceedsAmount is thrown and the line does not change (`save` not called); a percentage above 100 never reaches the use case, because BasisPoints refuses it.
- Replacing a discount uses the new one; `remove` restores the line total of 40,000; a paid sale throws SaleNotOpen; with 30,000 off a 2 × 20,000 line, changing the quantity to 1 throws DiscountExceedsAmount.

Commit them with `test.fails`. Implement nothing.

- **Refs:** EPIC-1 › STORY-6 › TASK-6.1 · USC-014, USC-012, ACC-016, ACC-017, ACC-018, ACC-028, CONV-014
- **Where:** `apps/api/test/sales/discount-line.spec.ts`
- **Done when:** the new tests are committed as expected failures and fail only because the behaviour is missing, and the build, lint and tests still pass
- **Commit:** `SUB-6.1.1: Add expected-failure unit tests for DiscountLine`

---

## SUB-6.1.2 Implement Sale discountLine and removeLineDiscount

**What to do**

Implement `Discount.amountOn(base)` (percentage: `base.percentageOf(bp)`, rounded half up; amount: the value, or DiscountExceedsAmount when above the base) and, in `sale.ts`, `discountLine(lineId, discount)` and `removeLineDiscount(lineId)`: SaleNotOpen unless open, LineNotFound for an unknown line, then the line's discount amount and line total (unit price × quantity − discount) and the subtotal and total are recomputed. Extend `changeLineQuantity` so a percentage discount is recomputed and a fixed one above the new line amount throws DiscountExceedsAmount with nothing changed. Domain unit tests with the ACC-016 to ACC-018 values.

- **Refs:** EPIC-1 › STORY-6 › TASK-6.1 · ENT-004, ACC-016, ACC-017, ACC-018, ADR-007, CONV-002, CONV-003
- **Where:** `apps/api/src/domains/sales/domain/`, `apps/api/test/sales/`
- **Done when:** the domain discount tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-6.1.2: Implement Sale discountLine and removeLineDiscount`

---

## SUB-6.1.3 Implement DiscountLine

**What to do**

Replace the NotImplementedError in DiscountLine: `execute({ saleId, lineId, discount })` converts a percentage with `BasisPoints.fromPercent` and an amount with `Money.of`, then inside TransactionRunner `getForUpdate` (SaleNotFound), `sale.discountLine`, save and return the sale; `remove({ saleId, lineId })` does the same with `removeLineDiscount`. Turn the expected failures of SUB-6.1.1 into normal tests and make them pass.

- **Refs:** EPIC-1 › STORY-6 › TASK-6.1 · USC-014, ACC-016, ACC-017, ACC-018, ADR-008, CONV-003
- **Where:** `apps/api/src/domains/sales/application/use-cases/`, `apps/api/test/sales/discount-line.spec.ts`
- **Done when:** every test from SUB-6.1.1 passes, and the build, lint and tests still pass
- **Commit:** `SUB-6.1.3: Implement DiscountLine`

---

## SUB-6.1.4 Add the line discount endpoint API-021

**What to do**

Add `PUT /api/sales/{saleId}/lines/{lineId}/discount` (API-021) to `sale-line.controller.ts`: validate with `discountRequest`, call `DiscountLine.execute`, answer 200 `SaleDto` with the line's `discount` (DiscountDto, percent value 10 for 10%) and `discountAmount`. HTTP tests: 200 for percentage and amount; 401 `unauthenticated`; 403 `origin_rejected`; 404 `sale_not_found`; 404 `line_not_found`; 409 `sale_not_open`; 422 `discount_exceeds_amount` (ACC-018); 422 `validation_failed` for 100.5% (ACC-018).

- **Refs:** EPIC-1 › STORY-6 › TASK-6.1 · API-021, USC-014, DiscountRequest, DiscountDto, SaleDto, ACC-016, ACC-017, ACC-018
- **Where:** `apps/api/src/domains/sales/adapters/http/sale-line.controller.ts`, `apps/api/test/sales/`
- **Done when:** HTTP tests cover 200 and every listed error, and the build, lint and tests still pass
- **Commit:** `SUB-6.1.4: Add the line discount endpoint (API-021)`

---

## SUB-6.1.5 Add the remove line discount endpoint API-022

**What to do**

Add `DELETE /api/sales/{saleId}/lines/{lineId}/discount` (API-022): call `DiscountLine.remove`, answer 200 `SaleDto` with the line's discount null. HTTP tests: 200; 401 `unauthenticated`; 403 `origin_rejected`; 404 `sale_not_found`; 404 `line_not_found`; 409 `sale_not_open`.

- **Refs:** EPIC-1 › STORY-6 › TASK-6.1 · API-022, USC-014, SaleDto
- **Where:** `apps/api/src/domains/sales/adapters/http/sale-line.controller.ts`, `apps/api/test/sales/`
- **Done when:** HTTP tests cover 200 and every listed error, and the build, lint and tests still pass
- **Commit:** `SUB-6.1.5: Add the remove line discount endpoint (API-022)`

---

## SUB-6.1.6 Test the line discount columns on PostgreSQL

**What to do**

Integration tests for the line discount in DrizzleSaleRepository and `sale.mapper.ts`: a 10% line discount is stored as `discount_kind` percentage and `discount_value` 1000 (basis points), with `discount_amount` 4,000 and `line_total` 36,000, and reloads equal; a fixed discount of 5,000 is stored as amount 5,000; removing it stores nulls and 0. A raw insert with `discount_amount` above `unit_price * quantity` is refused by the CHECK. Change the mapper only if these tests show a problem.

- **Refs:** EPIC-1 › STORY-6 › TASK-6.1 · sale_lines, USC-014, ACC-016, ACC-017, ADR-007, NFR-003
- **Where:** `apps/api/src/domains/sales/adapters/persistence/`, `apps/api/test/sales/sale.repository.int-spec.ts`
- **Done when:** the integration tests pass on PostgreSQL, and the build, lint and tests still pass
- **Commit:** `SUB-6.1.6: Test the line discount columns on PostgreSQL`
