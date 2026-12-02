# TASK-9.1 Backend: cancel an open sale through POST /api/sales/{saleId}/cancellation and prove that a paid sale refuses every change under the row lock

[EPIC-1 Café point of sale](../index.md) › STORY-9 Cancel before payment, final after payment › TASK-9.1

> As an owner, I avoid that a paid sale to be changed or cancelled after payment so that the sales report always matches the money taken.

- Requirement: REQ-008 Cancel before payment, final after payment
- Use case: USC-017 · Endpoints: API-026
- Previous: [TASK-8.3](../STORY-08-record-payment/TASK-8.3-tablet.md) · Next: [TASK-9.2](../STORY-09-cancel-before-payment-final-after-payment/TASK-9.2-frontend.md)

USC-017 lists REQ-008 first, so it is built here. USC-011 to USC-016 also serve REQ-008; their finality checks live in [TASK-4.1](../STORY-04-hide-a-sku-from-sale/TASK-4.1-backend.md), [TASK-5.1](../STORY-05-ring-up-a-sale/TASK-5.1-backend.md), [TASK-6.1](../STORY-06-discount-an-item-line/TASK-6.1-backend.md), [TASK-7.1](../STORY-07-discount-the-whole-sale/TASK-7.1-backend.md) and [TASK-8.1](../STORY-08-record-payment/TASK-8.1-backend.md), and SUB-9.1.5 checks them all together.

## Sub-tasks

- [ ] [SUB-9.1.1](#sub-911-write-expected-failure-unit-tests-for-cancelsale) Write expected-failure unit tests for CancelSale
- [ ] [SUB-9.1.2](#sub-912-implement-sale-cancel) Implement Sale cancel
- [ ] [SUB-9.1.3](#sub-913-implement-cancelsale) Implement CancelSale
- [ ] [SUB-9.1.4](#sub-914-add-the-cancel-sale-endpoint-api-026) Add the cancel sale endpoint API-026
- [ ] [SUB-9.1.5](#sub-915-test-sale-finality-across-every-command-on-postgresql) Test sale finality across every command on PostgreSQL

---

## SUB-9.1.1 Write expected-failure unit tests for CancelSale

**What to do**

Create `apps/api/test/sales/cancel-sale.spec.ts` with the sale fakes and FakeClock:

- **ACC-027:** given an open sale, when the owner cancels it, then its status is `cancelled`, `cancelledAt` is the clock's time and it is saved once.
- **ACC-028:** given a paid sale, when the owner cancels it, then SaleNotOpen is thrown and `save` is not called. Given a paid sale, `addLine`, `changeLineQuantity`, `removeLine`, `discountLine`, `removeLineDiscount`, `discountSale` and `removeSaleDiscount` each throw SaleNotOpen (one test per command, as a table).
- A cancelled sale refuses a second cancel and every change with SaleNotOpen (ENT-003: only an open sale can be cancelled).
- An unknown sale id throws SaleNotFound.

Commit them with `test.fails`. Implement nothing.

- **Refs:** EPIC-1 › STORY-9 › TASK-9.1 · USC-017, ACC-027, ACC-028, ENT-003, CONV-014
- **Where:** `apps/api/test/sales/cancel-sale.spec.ts`
- **Done when:** the new tests are committed as expected failures and fail only because the behaviour is missing, and the build, lint and tests still pass
- **Commit:** `SUB-9.1.1: Add expected-failure unit tests for CancelSale`

---

## SUB-9.1.2 Implement Sale cancel

**What to do**

In `apps/api/src/domains/sales/domain/sale.ts` implement `cancel(now: Date)`: SaleNotOpen (code `sale_not_open`, with the sale number and status) unless the status is `open`; otherwise the status becomes `cancelled` and `cancelledAt = now`. Lines and discounts stay as they were, for the record. Domain tests in `sale.spec.ts`: an open sale cancels; paid and cancelled sales refuse. The other commands already guard on `open` (SUB-4.1.5 to SUB-8.1.3), so this commit adds no other guard.

- **Refs:** EPIC-1 › STORY-9 › TASK-9.1 · ENT-003, ACC-027, ACC-028, CONV-003, CONV-005
- **Where:** `apps/api/src/domains/sales/domain/sale.ts`, `apps/api/test/sales/sale.spec.ts`
- **Done when:** the cancel domain tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-9.1.2: Implement Sale cancel`

---

## SUB-9.1.3 Implement CancelSale

**What to do**

Replace the NotImplementedError in `cancel-sale.use-case.ts`: `execute({ saleId })` runs in `TransactionRunner.run`, loads the sale with `getForUpdate` (SaleNotFound when missing), calls `sale.cancel(clock.now())`, saves it and returns the Sale (CONV-003, ADR-008). Turn the expected failures from SUB-9.1.1 into normal tests and make them pass.

- **Refs:** EPIC-1 › STORY-9 › TASK-9.1 · USC-017, ACC-027, ACC-028, ADR-008, CONV-003, CONV-011
- **Where:** `apps/api/src/domains/sales/application/use-cases/cancel-sale.use-case.ts`, `apps/api/test/sales/cancel-sale.spec.ts`
- **Done when:** every test from SUB-9.1.1 passes as a normal test, and the build, lint and tests still pass
- **Commit:** `SUB-9.1.3: Implement CancelSale`

---

## SUB-9.1.4 Add the cancel sale endpoint API-026

**What to do**

Add `POST /api/sales/{saleId}/cancellation` (API-026) to `sale.controller.ts`: parse `saleId` as a uuid, call `CancelSale.execute`, and answer 200 with the `SaleDto` (status `cancelled`, `cancelledAt` set) through the existing sale presenter (CONV-008). HTTP tests: 200 for an open sale (ACC-027); 401 `unauthenticated`; 403 `origin_rejected` for a cookie request from another Origin; 404 `sale_not_found`; 409 `sale_not_open` for a paid sale (ACC-028).

- **Refs:** EPIC-1 › STORY-9 › TASK-9.1 · API-026, USC-017, SaleDto, ACC-027, ACC-028, CONV-008
- **Where:** `apps/api/src/domains/sales/adapters/http/sale.controller.ts`, `apps/api/test/sales/`
- **Done when:** the HTTP tests cover 200 and every listed error, and the build, lint and tests still pass
- **Commit:** `SUB-9.1.4: Add the cancel sale endpoint (API-026)`

---

## SUB-9.1.5 Test sale finality across every command on PostgreSQL

**What to do**

Write `apps/api/test/sales/sale-finality.int-spec.ts`, an HTTP-level integration test on Testcontainers PostgreSQL with the real repository. Create and pay a sale, then call every changing endpoint on it: API-018 add line, API-019 change quantity, API-020 remove line, API-021 and API-022 line discount, API-023 and API-024 sale discount, API-025 a second payment and API-026 cancel. Each must answer 409 `sale_not_open`, and the `sales`, `sale_lines` and `payments` rows must be byte-for-byte unchanged (ACC-028). Repeat for a cancelled sale.

Also check the stored cancel: `status = 'cancelled'` with `cancelled_at` set and `paid_at` null, and a raw update that sets `paid_at` on a cancelled sale is refused by the check constraint. This sub-task adds tests only.

- **Refs:** EPIC-1 › STORY-9 › TASK-9.1 · sales, sale_lines, payments, API-018, API-019, API-020, API-021, API-022, API-023, API-024, API-025, API-026, ACC-027, ACC-028, ADR-008
- **Where:** `apps/api/test/sales/sale-finality.int-spec.ts`
- **Done when:** `npm run test:integration --workspace apps/api` passes the finality spec, and the build, lint and tests still pass
- **Commit:** `SUB-9.1.5: Test sale finality across every command on PostgreSQL`
