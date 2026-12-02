# TASK-5.1 Backend: start, change and look up sales through /api/sales, with the Sale aggregate recomputing the subtotal under a row lock and a sequence giving each sale its number

[EPIC-1 Café point of sale](../index.md) › STORY-5 Ring up a sale › TASK-5.1

> As an owner, I want that a sale to be built from active SKUs, found by name, code or barcode, with a whole quantity per line, and to be changeable until payment, so that every item the customer orders is charged correctly.

- Requirement: REQ-004 Ring up a sale
- Use case: USC-010, USC-012, USC-013, USC-019 · Endpoints: API-015, API-016, API-017, API-019, API-020
- Previous: [TASK-4.3](../STORY-04-hide-a-sku-from-sale/TASK-4.3-tablet.md) · Next: [TASK-5.2](../STORY-05-ring-up-a-sale/TASK-5.2-frontend.md)

## Sub-tasks

- [ ] [SUB-5.1.1](#sub-511-write-expected-failure-unit-tests-for-startsale-and-ringing-up-lines) Write expected-failure unit tests for StartSale and ringing up lines
- [ ] [SUB-5.1.2](#sub-512-write-expected-failure-unit-tests-for-changelinequantity-removeline-and-findsales) Write expected-failure unit tests for ChangeLineQuantity RemoveLine and FindSales
- [ ] [SUB-5.1.3](#sub-513-extend-the-sale-fakes) Extend the sale fakes
- [ ] [SUB-5.1.4](#sub-514-implement-sale-changelinequantity-and-removeline) Implement Sale changeLineQuantity and removeLine
- [ ] [SUB-5.1.5](#sub-515-implement-reportday) Implement ReportDay
- [ ] [SUB-5.1.6](#sub-516-implement-startsale) Implement StartSale
- [ ] [SUB-5.1.7](#sub-517-implement-changelinequantity) Implement ChangeLineQuantity
- [ ] [SUB-5.1.8](#sub-518-implement-removeline) Implement RemoveLine
- [ ] [SUB-5.1.9](#sub-519-implement-findsales) Implement FindSales
- [ ] [SUB-5.1.10](#sub-5110-add-the-start-sale-endpoint-api-015) Add the start sale endpoint API-015
- [ ] [SUB-5.1.11](#sub-5111-add-the-list-sales-endpoint-api-016) Add the list sales endpoint API-016
- [ ] [SUB-5.1.12](#sub-5112-add-the-get-sale-endpoint-api-017) Add the get sale endpoint API-017
- [ ] [SUB-5.1.13](#sub-5113-add-the-change-quantity-endpoint-api-019) Add the change quantity endpoint API-019
- [ ] [SUB-5.1.14](#sub-5114-add-the-remove-line-endpoint-api-020) Add the remove line endpoint API-020
- [ ] [SUB-5.1.15](#sub-5115-implement-the-sale-list-query) Implement the sale list query
- [ ] [SUB-5.1.16](#sub-5116-implement-sequencesalenumbergenerator) Implement SequenceSaleNumberGenerator

---

## SUB-5.1.1 Write expected-failure unit tests for StartSale and ringing up lines

**What to do**

Create `start-sale.spec.ts` and `ring-up.spec.ts` in `apps/api/test/sales/` with `vi.fn` mocks of SaleNumberGenerator and Clock and the fakes of SUB-4.1.3. Every test starts its sale through StartSale, which still throws:

- StartSale gives an open sale with the next sale number, started at the Clock's time, with no lines and a subtotal of 0, and saves it.
- **ACC-012:** given a new open sale, when the owner adds Iced Tea at 12,000 IDR with quantity 2 and Croissant at 20,000 IDR with quantity 1, then the sale has two lines and a subtotal of 44,000 IDR.
- **ACC-013:** given an open sale, when the owner enters a quantity of 0, -1 or 1.5, then it is refused and the sale does not change (`save` not called after the start).

Commit them with `test.fails`. Also add **ACC-015** (given an open sale, when a barcode matching no SKU is typed, FindSkuToSell returns no item and the sale does not change) as a normal test, since FindSkuToSell already meets it (SUB-4.1.7).

- **Refs:** EPIC-1 › STORY-5 › TASK-5.1 · USC-010, USC-011, USC-005, ACC-012, ACC-013, ACC-015, CONV-014
- **Where:** `apps/api/test/sales/`
- **Done when:** the StartSale-based tests are committed as expected failures, the ACC-015 test passes, and the build, lint and tests still pass
- **Commit:** `SUB-5.1.1: Add expected-failure unit tests for StartSale and ringing up`

---

## SUB-5.1.2 Write expected-failure unit tests for ChangeLineQuantity RemoveLine and FindSales

**What to do**

Create `change-line-quantity.spec.ts`, `remove-line.spec.ts` and `find-sales.spec.ts` in `apps/api/test/sales/` with the fakes:

- **ACC-014:** given an open sale with two lines (Iced Tea 12,000 × 2, Croissant 20,000 × 1), when the owner changes Croissant to quantity 2, then its line total is 40,000 and the subtotal 64,000; when the owner removes the Iced Tea line, then one line remains and the subtotal is 20,000.
- An unknown line throws LineNotFound; an unknown sale SaleNotFound; quantity 0 is refused (ACC-013).
- FindSales `list` filters by status, by the WIB day the sale started and by sale number, newest first, with offset and limit; `byId` throws SaleNotFound with role target for an unknown id.

Commit them with `test.fails`. Implement nothing.

- **Refs:** EPIC-1 › STORY-5 › TASK-5.1 · USC-012, USC-013, USC-019, ACC-013, ACC-014, CONV-014
- **Where:** `apps/api/test/sales/`
- **Done when:** the new tests are committed as expected failures and fail only because the behaviour is missing, and the build, lint and tests still pass
- **Commit:** `SUB-5.1.2: Add expected-failure unit tests for changing lines and finding sales`

---

## SUB-5.1.3 Extend the sale fakes

**What to do**

Add `FakeSaleNumberGenerator` (an increasing counter starting at 1001) to `apps/api/test/support/`, and extend `FakeSaleRepository` with `findPage(filter)` following the port's contract: status, WIB start day (using `ReportDay.utcRange()` once SUB-5.1.5 lands; until then the date filter test stays an expected failure), sale number, newest first, offset, limit and total. Add small tests of the fakes.

- **Refs:** EPIC-1 › STORY-5 › TASK-5.1 · USC-010, USC-019, ADR-020, CONV-006, CONV-014
- **Where:** `apps/api/test/support/`
- **Done when:** the fakes' own tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-5.1.3: Extend the sale fakes`

---

## SUB-5.1.4 Implement Sale changeLineQuantity and removeLine

**What to do**

In `sale.ts` replace the NotImplementedError in `changeLineQuantity(lineId, quantity)` and `removeLine(lineId)`: both throw SaleNotOpen unless the sale is open and LineNotFound for an unknown line; change the line or remove it (remaining lines keep their order); recompute the line total, subtotal and total with Money. Discount re-evaluation is added with the discounts in SUB-6.1.2 and SUB-7.1.2. Domain unit tests with the ACC-014 example values, and a paid sale refusing both.

- **Refs:** EPIC-1 › STORY-5 › TASK-5.1 · ENT-003, ENT-004, ACC-014, CONV-003, ADR-007
- **Where:** `apps/api/src/domains/sales/domain/sale.ts`, `apps/api/test/sales/sale.spec.ts`
- **Done when:** the Sale domain tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-5.1.4: Implement Sale changeLineQuantity and removeLine`

---

## SUB-5.1.5 Implement ReportDay

**What to do**

In `apps/api/src/domains/sales/domain/report-day.ts` replace the NotImplementedError: `ReportDay.of(isoDate)` validates a calendar date; `utcRange()` returns the half-open UTC range of that WIB day, so `ReportDay.of('2026-12-02').utcRange()` is `2026-12-01T17:00:00Z` to `2026-12-02T17:00:00Z` (fixed +07:00, no daylight saving, ADR-016); `ReportDay.containing(instant)` gives the WIB day of a UTC instant. No `new Date()` without arguments (CONV-011). Unit tests at the boundary: 16:59:59Z belongs to the previous day, 17:00:00Z to the next.

- **Refs:** EPIC-1 › STORY-5 › TASK-5.1 · ADR-016, CONV-011, USC-019, USC-020
- **Where:** `apps/api/src/domains/sales/domain/report-day.ts`, `apps/api/test/sales/report-day.spec.ts`
- **Done when:** the ReportDay boundary tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-5.1.5: Implement ReportDay`

---

## SUB-5.1.6 Implement StartSale

**What to do**

Replace the NotImplementedError in StartSale: inside TransactionRunner, take the next number from SaleNumberGenerator (ADR-020), `Sale.start(crypto.randomUUID(), number, clock.now())`, save and return it. Turn the expected failures of SUB-5.1.1 into normal tests and make them pass without changing what they assert.

- **Refs:** EPIC-1 › STORY-5 › TASK-5.1 · USC-010, ACC-012, ACC-013, ADR-020
- **Where:** `apps/api/src/domains/sales/application/use-cases/`, `apps/api/test/sales/`
- **Done when:** every test from SUB-5.1.1 passes, and the build, lint and tests still pass
- **Commit:** `SUB-5.1.6: Implement StartSale`

---

## SUB-5.1.7 Implement ChangeLineQuantity

**What to do**

Replace the NotImplementedError in ChangeLineQuantity (CONV-003): inside TransactionRunner, `getForUpdate` (SaleNotFound), `sale.changeLineQuantity(lineId, Quantity.of(quantity))`, save, return the sale. Turn its expected failures from SUB-5.1.2 into normal tests and make them pass.

- **Refs:** EPIC-1 › STORY-5 › TASK-5.1 · USC-012, ACC-013, ACC-014, ADR-008, CONV-003
- **Where:** `apps/api/src/domains/sales/application/use-cases/`, `apps/api/test/sales/change-line-quantity.spec.ts`
- **Done when:** the ChangeLineQuantity tests from SUB-5.1.2 pass, and the build, lint and tests still pass
- **Commit:** `SUB-5.1.7: Implement ChangeLineQuantity`

---

## SUB-5.1.8 Implement RemoveLine

**What to do**

Replace the NotImplementedError in RemoveLine: inside TransactionRunner, `getForUpdate` (SaleNotFound), `sale.removeLine(lineId)`, save, return the sale. Turn its expected failures from SUB-5.1.2 into normal tests and make them pass.

- **Refs:** EPIC-1 › STORY-5 › TASK-5.1 · USC-013, ACC-014, ADR-008, CONV-003
- **Where:** `apps/api/src/domains/sales/application/use-cases/`, `apps/api/test/sales/remove-line.spec.ts`
- **Done when:** the RemoveLine tests from SUB-5.1.2 pass, and the build, lint and tests still pass
- **Commit:** `SUB-5.1.8: Implement RemoveLine`

---

## SUB-5.1.9 Implement FindSales

**What to do**

Replace the NotImplementedError in FindSales: `list(filter)` turns a date into `ReportDay.of(date)` and calls `sales.findPage`; `byId(saleId)` calls `findById` and throws SaleNotFound when undefined (CONV-006). Turn the FindSales expected failures of SUB-5.1.2 and the date filter test of SUB-5.1.3 into normal tests and make them pass.

- **Refs:** EPIC-1 › STORY-5 › TASK-5.1 · USC-019, ADR-016, CONV-006
- **Where:** `apps/api/src/domains/sales/application/use-cases/`, `apps/api/test/sales/find-sales.spec.ts`
- **Done when:** the FindSales tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-5.1.9: Implement FindSales`

---

## SUB-5.1.10 Add the start sale endpoint API-015

**What to do**

Create `apps/api/src/domains/sales/adapters/http/sale.controller.ts` with `POST /api/sales` (API-015), no body: call StartSale and answer 201 `SaleDto` (status open, no lines, a sale number) through the sale presenter. HTTP tests: 201; 401 `unauthenticated`; 403 `origin_rejected`.

- **Refs:** EPIC-1 › STORY-5 › TASK-5.1 · API-015, USC-010, SaleDto, CONV-008
- **Where:** `apps/api/src/domains/sales/adapters/http/sale.controller.ts`, `apps/api/test/sales/`
- **Done when:** HTTP tests cover 201, 401 and 403, and the build, lint and tests still pass
- **Commit:** `SUB-5.1.10: Add the start sale endpoint (API-015)`

---

## SUB-5.1.11 Add the list sales endpoint API-016

**What to do**

Add `GET /api/sales` (API-016): validate the query (status, date, saleNumber, offset, limit 1-200 default 50), call `FindSales.list`, answer 200 `SaleSummaryPage` newest first, through a `SaleSummaryDto` presenter (lineCount; paymentMethod and paidAt null unless paid). HTTP tests: 200; 401 `unauthenticated`; 422 `validation_failed` for an invalid date.

- **Refs:** EPIC-1 › STORY-5 › TASK-5.1 · API-016, USC-019, SaleSummaryPage, SaleSummaryDto
- **Where:** `apps/api/src/domains/sales/adapters/http/sale.controller.ts`, `apps/api/test/sales/`
- **Done when:** HTTP tests cover 200, 401 and 422, and the build, lint and tests still pass
- **Commit:** `SUB-5.1.11: Add the list sales endpoint (API-016)`

---

## SUB-5.1.12 Add the get sale endpoint API-017

**What to do**

Add `GET /api/sales/{saleId}` (API-017): call `FindSales.byId`, answer 200 `SaleDto` in its current state. The clients use it to reload a sale after a failed request (ADR-019). HTTP tests: 200; 401 `unauthenticated`; 404 `sale_not_found`.

- **Refs:** EPIC-1 › STORY-5 › TASK-5.1 · API-017, USC-019, SaleDto, ADR-019
- **Where:** `apps/api/src/domains/sales/adapters/http/sale.controller.ts`, `apps/api/test/sales/`
- **Done when:** HTTP tests cover 200, 401 and 404, and the build, lint and tests still pass
- **Commit:** `SUB-5.1.12: Add the get sale endpoint (API-017)`

---

## SUB-5.1.13 Add the change quantity endpoint API-019

**What to do**

Add `PATCH /api/sales/{saleId}/lines/{lineId}` (API-019) to `sale-line.controller.ts`: validate with `lineQuantityRequest`, call ChangeLineQuantity, answer 200 `SaleDto` with new totals. HTTP tests with the use case faked: 200; 401 `unauthenticated`; 403 `origin_rejected`; 404 `sale_not_found`; 404 `line_not_found`; 409 `sale_not_open` (ACC-028); 422 `discount_exceeds_amount`; 422 `validation_failed` for 0, -1 and 1.5 (ACC-013).

- **Refs:** EPIC-1 › STORY-5 › TASK-5.1 · API-019, USC-012, LineQuantityRequest, SaleDto, ACC-013, ACC-014, ACC-028
- **Where:** `apps/api/src/domains/sales/adapters/http/sale-line.controller.ts`, `apps/api/test/sales/`
- **Done when:** HTTP tests cover 200 and every listed error, and the build, lint and tests still pass
- **Commit:** `SUB-5.1.13: Add the change quantity endpoint (API-019)`

---

## SUB-5.1.14 Add the remove line endpoint API-020

**What to do**

Add `DELETE /api/sales/{saleId}/lines/{lineId}` (API-020): call RemoveLine, answer 200 `SaleDto` with new totals. HTTP tests: 200; 401 `unauthenticated`; 403 `origin_rejected`; 404 `sale_not_found`; 404 `line_not_found`; 409 `sale_not_open`; 422 `discount_exceeds_amount`.

- **Refs:** EPIC-1 › STORY-5 › TASK-5.1 · API-020, USC-013, SaleDto, ACC-014, ACC-028
- **Where:** `apps/api/src/domains/sales/adapters/http/sale-line.controller.ts`, `apps/api/test/sales/`
- **Done when:** HTTP tests cover 200 and every listed error, and the build, lint and tests still pass
- **Commit:** `SUB-5.1.14: Add the remove line endpoint (API-020)`

---

## SUB-5.1.15 Implement the sale list query

**What to do**

Implement `findPage` in DrizzleSaleRepository: filter by status, by `started_at` inside the WIB day's UTC range from ReportDay, and by `sale_number`; order by `started_at` descending; offset and limit with the total; load each sale's lines and payment, using the `(status, started_at)` index. Integration tests on PostgreSQL: a sale started at 2026-12-01T16:59:59Z is listed for 1 December and one at 17:00:00Z for 2 December; newest first; the status filter; the round trip of the ACC-014 changes (quantity change and removal saved and reloaded).

- **Refs:** EPIC-1 › STORY-5 › TASK-5.1 · sales, sale_lines, USC-012, USC-013, USC-019, ACC-014, ADR-016
- **Where:** `apps/api/src/domains/sales/adapters/persistence/drizzle-sale.repository.ts`, `apps/api/test/sales/sale.repository.int-spec.ts`
- **Done when:** the integration tests pass on PostgreSQL, and the build, lint and tests still pass
- **Commit:** `SUB-5.1.15: Implement the sale list query`

---

## SUB-5.1.16 Implement SequenceSaleNumberGenerator

**What to do**

Implement `sequence-sale-number.generator.ts`: `next()` runs `nextval('sale_number_seq')` in the current transaction and returns a SaleNumber (ADR-020). Contract test on PostgreSQL: two calls return increasing numbers; ten concurrent StartSale calls produce ten distinct numbers.

- **Refs:** EPIC-1 › STORY-5 › TASK-5.1 · USC-010, ADR-020, sales
- **Where:** `apps/api/src/domains/sales/adapters/persistence/`, `apps/api/test/sales/sale-number.int-spec.ts`
- **Done when:** the contract test passes on PostgreSQL, and the build, lint and tests still pass
- **Commit:** `SUB-5.1.16: Implement SequenceSaleNumberGenerator`
