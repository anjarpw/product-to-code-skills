# TASK-11.1 Backend: report one WIB day's paid sales through GET /api/reports/daily-sales, summing stored whole-rupiah amounts in grouped PostgreSQL queries so every breakdown adds up to the day's total

[EPIC-1 Café point of sale](../index.md) › STORY-11 Daily sales report › TASK-11.1

> As an owner, I want that the paid sales of a chosen day to be totalled overall, per payment method, per SKU, per category and by discount given so that I know what the shop sold and took that day.

- Requirement: REQ-010 Daily sales report
- Use case: USC-020 · Endpoints: API-028
- Previous: [TASK-10.3](../STORY-10-show-the-receipt-on-screen/TASK-10.3-tablet.md) · Next: [TASK-11.2](../STORY-11-daily-sales-report/TASK-11.2-frontend.md)

## Sub-tasks

- [ ] [SUB-11.1.1](#sub-1111-write-expected-failure-unit-tests-for-reportdailysales) Write expected-failure unit tests for ReportDailySales
- [ ] [SUB-11.1.2](#sub-1112-write-the-daily-sales-report-fake) Write the daily sales report fake
- [ ] [SUB-11.1.3](#sub-1113-implement-reportdailysales) Implement ReportDailySales
- [ ] [SUB-11.1.4](#sub-1114-add-the-daily-sales-report-endpoint-api-028) Add the daily sales report endpoint API-028
- [ ] [SUB-11.1.5](#sub-1115-implement-drizzledailysalesreportquery) Implement DrizzleDailySalesReportQuery
- [ ] [SUB-11.1.6](#sub-1116-test-the-wib-day-boundaries-and-paid-only-filter-on-postgresql) Test the WIB day boundaries and paid-only filter on PostgreSQL

---

## SUB-11.1.1 Write expected-failure unit tests for ReportDailySales

**What to do**

Create `apps/api/test/sales/report-daily-sales.spec.ts` against the fake report query from SUB-11.1.2 (write the tests first against its interface `DailySalesReportQuery.forDay(day)`). One behaviour per test, with these criteria:

- **ACC-031:** given three sales paid on 2 December totalling 120,000 IDR, when the report for 2026-12-02 is opened, then `totalSales` is 120,000 and `saleCount` is 3.
- **ACC-032:** given paid sales by cash, card and QR / e-wallet, then `byPaymentMethod` has exactly three entries (`cash`, `card`, `qr_ewallet`, zeros included) whose amounts add up to `totalSales`.
- **ACC-033:** per SKU, the quantity sold and the amount after line discounts and the allocated sale discount share (ADR-017), sorted by amount, highest first.
- **ACC-034:** per category, totals sorted by name, with SKUs without a category in one group whose `categoryName` is null, listed last.
- **ACC-035:** `lineDiscountTotal`, `saleDiscountTotal` and `totalDiscount = lineDiscountTotal + saleDiscountTotal`.
- **ACC-037:** a day with no paid sales gives all totals 0, three zero payment-method entries and empty `bySku` and `byCategory`.
- **NFR-003:** the sums of `byPaymentMethod`, `bySku` and `byCategory` amounts each equal `totalSales`.

Commit them with `test.fails`. Implement nothing.

- **Refs:** EPIC-1 › STORY-11 › TASK-11.1 · USC-020, ACC-031, ACC-032, ACC-033, ACC-034, ACC-035, ACC-037, ADR-017, NFR-003, CONV-014
- **Where:** `apps/api/test/sales/report-daily-sales.spec.ts`
- **Done when:** the new tests are committed as expected failures and fail only because the behaviour is missing, and the build, lint and tests still pass
- **Commit:** `SUB-11.1.1: Add expected-failure unit tests for ReportDailySales`

---

## SUB-11.1.2 Write the daily sales report fake

**What to do**

Create `FakeDailySalesReportQuery` in `apps/api/test/support/`, implementing the `DailySalesReportQuery` port from SUB-1.3.9 over the sales held by FakeSaleRepository. It keeps only sales with status `paid` whose `paidAt` lies in `ReportDay.utcRange()` (start inclusive, end exclusive). It returns the raw figures the port promises: the count and total per payment method, the quantity and net amount per SKU code (with the name of the latest line), the quantity and net amount per copied category name, and the line and sale discount sums. It follows the port's contract exactly and adds no rule of its own. Contract tests for the fake: an open and a cancelled sale are left out; a sale paid at the range end belongs to the next day.

- **Refs:** EPIC-1 › STORY-11 › TASK-11.1 · USC-020, ADR-016, CONV-004, CONV-014
- **Where:** `apps/api/test/support/fake-daily-sales-report.query.ts`
- **Done when:** the fake's contract tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-11.1.2: Write the daily sales report fake`

---

## SUB-11.1.3 Implement ReportDailySales

**What to do**

Replace the NotImplementedError in `report-daily-sales.use-case.ts`: `execute({ date })` builds `ReportDay.of(date)` (ADR-016), asks `DailySalesReportQuery.forDay(day)`, and assembles the report. It fills a zero entry for any of `cash`, `card` and `qr_ewallet` that has no sales, sets `totalDiscount = lineDiscountTotal + saleDiscountTotal`, sorts `bySku` by amount (highest first) and `byCategory` by name (null last), and returns `timeZone` Asia/Jakarta. All sums are Money, so nothing drifts (NFR-003). No extension port (AccountingExport) is called (ADR-011).

Turn the expected failures from SUB-11.1.1 into normal tests and make them pass.

- **Refs:** EPIC-1 › STORY-11 › TASK-11.1 · USC-020, ACC-031, ACC-032, ACC-033, ACC-034, ACC-035, ACC-037, ADR-011, ADR-016, NFR-003, CONV-002
- **Where:** `apps/api/src/domains/sales/application/use-cases/report-daily-sales.use-case.ts`, `apps/api/test/sales/report-daily-sales.spec.ts`
- **Done when:** every test from SUB-11.1.1 passes as a normal test, and the build, lint and tests still pass
- **Commit:** `SUB-11.1.3: Implement ReportDailySales`

---

## SUB-11.1.4 Add the daily sales report endpoint API-028

**What to do**

Create `apps/api/src/domains/sales/adapters/http/daily-sales-report.controller.ts` with `GET /api/reports/daily-sales?date=YYYY-MM-DD` (API-028). It validates the query with the daily report query schema (date required, a real calendar date), calls `ReportDailySales.execute` and maps the result to `DailySalesReportDto` with `PaymentMethodTotalDto`, `SkuSalesDto` and `CategorySalesDto` (CONV-008).

HTTP tests: 200 with the ACC-031 values; 200 all zeros for an empty day (ACC-037); 401 `unauthenticated`; 422 `validation_failed` when `date` is missing and when it is `2026-02-30`.

- **Refs:** EPIC-1 › STORY-11 › TASK-11.1 · API-028, USC-020, DailySalesReportDto, PaymentMethodTotalDto, SkuSalesDto, CategorySalesDto, ACC-031, ACC-037, CONV-008
- **Where:** `apps/api/src/domains/sales/adapters/http/daily-sales-report.controller.ts`, `apps/api/test/sales/`
- **Done when:** the HTTP tests cover 200 and every listed error, and the build, lint and tests still pass
- **Commit:** `SUB-11.1.4: Add the daily sales report endpoint (API-028)`

---

## SUB-11.1.5 Implement DrizzleDailySalesReportQuery

**What to do**

Replace the NotImplementedError in `drizzle-daily-sales-report.query.ts` with grouped Drizzle queries over `sales`, `sale_lines` and `payments`. Filter on `status = 'paid'` and `paid_at >= start AND paid_at < end` from `ReportDay.utcRange()`, so the partial index on `paid_at` is used. Group:

- by `payments.method`: count and `sum(sales.total)`;
- by `sale_lines.sku_code`: `sum(quantity)`, `sum(net_amount)`, and the `sku_name` of the latest line;
- by `sale_lines.category_name` (null is its own group): `sum(quantity)`, `sum(net_amount)`;
- the day's `sum(sale_lines.discount_amount)` and `sum(sales.discount_amount)`.

Map bigint results with `Number.isSafeInteger` checks (step 3 drizzle notes). Drizzle stays in this adapter (CONV-010).

Integration tests on Testcontainers PostgreSQL, arranged with real paid sales: ACC-031 (three sales, 120,000), ACC-032, ACC-033 (net amounts after the allocated sale discount), ACC-034 (Mineral Water in the null group), ACC-035; and **ACC-011:** a SKU sold today and then marked inactive is still in `bySku`.

- **Refs:** EPIC-1 › STORY-11 › TASK-11.1 · sales, sale_lines, payments, USC-020, ACC-011, ACC-031, ACC-032, ACC-033, ACC-034, ACC-035, ADR-007, ADR-017, CONV-004, CONV-010
- **Where:** `apps/api/src/domains/sales/adapters/persistence/drizzle-daily-sales-report.query.ts`, `apps/api/test/sales/daily-sales-report.int-spec.ts`
- **Done when:** `npm run test:integration --workspace apps/api` passes the report query tests, and the build, lint and tests still pass
- **Commit:** `SUB-11.1.5: Implement DrizzleDailySalesReportQuery`

---

## SUB-11.1.6 Test the WIB day boundaries and paid-only filter on PostgreSQL

**What to do**

Add tests to `daily-sales-report.int-spec.ts`, using a FakeClock-driven Clock so `paid_at` is exact. Day boundaries (ADR-016): a sale paid at `2026-12-01T16:59:59Z` belongs to 1 December WIB, and one paid at `2026-12-01T17:00:00Z` belongs to 2 December. **ACC-036:** an open sale and a cancelled sale started on 2 December are not counted. **ACC-037:** 3 December with no paid sales gives all zeros. **NFR-003:** 50 paid sales with random lines, line discounts and percentage sale discounts produce a `totalSales` equal to `sum(sales.total)` read directly, and the method, SKU and category sums each equal it. Tests only.

- **Refs:** EPIC-1 › STORY-11 › TASK-11.1 · sales, USC-020, ACC-036, ACC-037, ADR-016, NFR-003, CONV-011, CONV-014
- **Where:** `apps/api/test/sales/daily-sales-report.int-spec.ts`
- **Done when:** `npm run test:integration --workspace apps/api` passes the boundary and reconciliation tests, and the build, lint and tests still pass
- **Commit:** `SUB-11.1.6: Test the WIB day boundaries and paid-only filter`
