# TASK-8.1 Backend: record one full payment per sale through POST /api/sales/{saleId}/payment, locking the sale row, allocating the sale discount to the lines and returning the receipt in one transaction

[EPIC-1 Café point of sale](../index.md) › STORY-8 Record payment › TASK-8.1

> As an owner, I expect that a sale to be paid in full by exactly one method, cash, card or QR / e-wallet, before it counts as paid so that the money taken is accounted for per method.

- Requirement: REQ-007 Record payment
- Use case: USC-016 · Endpoints: API-025
- Previous: [TASK-7.3](../STORY-07-discount-the-whole-sale/TASK-7.3-tablet.md) · Next: [TASK-8.2](../STORY-08-record-payment/TASK-8.2-frontend.md)

USC-016 lists REQ-007 first, so it is built here; STORY-9 and STORY-10 list this task under Also covered by.

## Sub-tasks

- [ ] [SUB-8.1.1](#sub-811-write-expected-failure-unit-tests-for-recordpayment) Write expected-failure unit tests for RecordPayment
- [ ] [SUB-8.1.2](#sub-812-implement-the-sale-discount-allocation) Implement the sale discount allocation
- [ ] [SUB-8.1.3](#sub-813-implement-sale-recordpayment) Implement Sale recordPayment
- [ ] [SUB-8.1.4](#sub-814-implement-recordpayment) Implement RecordPayment
- [ ] [SUB-8.1.5](#sub-815-add-the-record-payment-endpoint-api-025) Add the record payment endpoint API-025
- [ ] [SUB-8.1.6](#sub-816-test-payments-and-the-row-lock-on-postgresql) Test payments and the row lock on PostgreSQL

---

## SUB-8.1.1 Write expected-failure unit tests for RecordPayment

**What to do**

Create `apps/api/test/sales/record-payment.spec.ts` with the sale fakes (FakeSaleRepository, FakeClock, the fake TransactionRunner from `apps/api/test/support/`). Arrange each sale through the root (`start`, `addLine`, `discountSale`), never by setting fields. One behaviour per test (CONV-014):

- **ACC-022:** given an open sale with a total of 45,000 IDR, when the owner records a cash payment with 50,000 IDR tendered, then the sale is paid, `paidAt` is the clock's time, and the payment has amount paid 45,000, tendered 50,000 and change 5,000.
- **ACC-023:** given a total of 45,000 IDR, when cash with 40,000 IDR tendered is recorded, then InsufficientTendered is thrown, the sale stays open and `save` is not called.
- **ACC-024:** given a total of 45,000 IDR, when a card payment (and, in a second test, a `qr_ewallet` payment) is recorded, then the sale is paid for exactly 45,000 with no tendered amount and no change.
- **ACC-025:** given an open sale with no lines, when a payment is recorded, then SaleHasNoLines is thrown.
- **ACC-026:** given a sale already paid by cash, when a second payment by card is recorded, then SaleNotOpen is thrown and the first payment is unchanged (one sale is paid by one method; split payment is out of scope).
- **ACC-028:** a cancelled sale refuses a payment with SaleNotOpen.
- **ADR-017:** given lines with totals 20,000, 20,000 and 10,000 and a sale discount of 5,000, after payment the lines' net amounts are 18,000, 18,000 and 9,000 and add up to the total 45,000.

Commit them with vitest's `test.fails`. Implement nothing.

- **Refs:** EPIC-1 › STORY-8 › TASK-8.1 · USC-016, ACC-022, ACC-023, ACC-024, ACC-025, ACC-026, ACC-028, ADR-017, CONV-014
- **Where:** `apps/api/test/sales/record-payment.spec.ts`
- **Done when:** the new tests are committed as expected failures and fail only because the behaviour is missing, and the build, lint and tests still pass
- **Commit:** `SUB-8.1.1: Add expected-failure unit tests for RecordPayment`

---

## SUB-8.1.2 Implement the sale discount allocation

**What to do**

Replace the NotImplementedError in `apps/api/src/domains/sales/domain/sale-discount-allocation.ts`: `allocateSaleDiscount(lineTotals: Money[], discount: Money): Money[]` shares the sale discount across the lines in proportion to their line totals with the largest-remainder method, so the shares add up to the discount exactly (ADR-017). Compute each exact share as `discount × lineTotal / subtotal` with BigInt intermediates (ADR-007), take the floor, then give the remaining rupiah one each to the lines with the largest remainders; break ties by line position so the result is repeatable. A zero discount or a zero subtotal gives all-zero shares. Add a why comment for the method (CONV-016).

Domain unit tests in `apps/api/test/sales/sale-discount-allocation.spec.ts`: 5,000 over 20,000/20,000/10,000 gives 2,000/2,000/1,000; 100 over 3 equal lines gives 34/33/33; shares never exceed their line total; the sum always equals the discount (a table of cases including 1,235 over 12,345 split across uneven lines). This commit does not touch `Sale`.

- **Refs:** EPIC-1 › STORY-8 › TASK-8.1 · ADR-017, ADR-007, NFR-003, CONV-002, CONV-016
- **Where:** `apps/api/src/domains/sales/domain/sale-discount-allocation.ts`, `apps/api/test/sales/sale-discount-allocation.spec.ts`
- **Done when:** the allocation tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-8.1.2: Implement the sale discount allocation`

---

## SUB-8.1.3 Implement Sale recordPayment

**What to do**

In `apps/api/src/domains/sales/domain/sale.ts` and `payment.ts`, implement `recordPayment(method: PaymentMethod, tendered: Money | undefined, now: Date)`. Rules (ENT-003, ENT-005): SaleNotOpen unless the status is open; SaleHasNoLines when there are no lines; for `cash`, tendered is required and must be at least the total, else InsufficientTendered, and change = tendered − total; for `card` and `qr_ewallet`, tendered must be absent, amount paid = total and change is absent. On success the status becomes `paid`, `paidAt = now`, the single Payment is attached with `recordedAt = now`, and every line's net amount is set from `allocateSaleDiscount` (line total − its share). After this, every other command already refuses with SaleNotOpen.

Domain tests in `apps/api/test/sales/sale.spec.ts` with the ACC-022 to ACC-026 values and the net amounts from SUB-8.1.1. The use case and the HTTP layer are out of scope.

- **Refs:** EPIC-1 › STORY-8 › TASK-8.1 · ENT-003, ENT-005, ACC-022, ACC-023, ACC-024, ACC-025, ACC-026, ADR-017, CONV-003, CONV-005
- **Where:** `apps/api/src/domains/sales/domain/sale.ts`, `apps/api/src/domains/sales/domain/payment.ts`, `apps/api/test/sales/sale.spec.ts`
- **Done when:** the payment domain tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-8.1.3: Implement Sale recordPayment`

---

## SUB-8.1.4 Implement RecordPayment

**What to do**

Replace the NotImplementedError in `apps/api/src/domains/sales/application/use-cases/record-payment.use-case.ts`: `execute({ saleId, method, amountTendered })` converts the tendered amount to Money, then inside `TransactionRunner.run` loads the sale with `getForUpdate` (SaleNotFound when missing), calls `sale.recordPayment(method, tendered, clock.now())`, saves it and returns the paid Sale for the receipt presenter (CONV-003, ADR-008). The current time comes only from the Clock port (CONV-011). No extension port (PaymentTerminal, ReceiptPrinter) is called (ADR-011).

Turn the expected failures from SUB-8.1.1 into normal tests and make them pass.

- **Refs:** EPIC-1 › STORY-8 › TASK-8.1 · USC-016, ACC-022, ACC-023, ACC-024, ACC-025, ACC-026, ADR-008, ADR-011, CONV-003, CONV-011
- **Where:** `apps/api/src/domains/sales/application/use-cases/`, `apps/api/test/sales/record-payment.spec.ts`
- **Done when:** every test from SUB-8.1.1 passes as a normal test, and the build, lint and tests still pass
- **Commit:** `SUB-8.1.4: Implement RecordPayment`

---

## SUB-8.1.5 Add the record payment endpoint API-025

**What to do**

Create `apps/api/src/domains/sales/adapters/http/payment.controller.ts` with `POST /api/sales/{saleId}/payment` (API-025): validate the body with `recordPaymentRequest` (method `cash`, `card` or `qr_ewallet`; `amountTendered` required for cash and not allowed otherwise), call `RecordPayment.execute`, and answer 201 with a `ReceiptDto` built by a new `receipt.presenter.ts` (saleId, saleNumber, paidAt, timeZone `Asia/Jakarta`, lines, subtotal, discount, discountAmount, total, payment). Percent values go back as numbers with up to 2 decimals (CONV-015). The controller does nothing else (CONV-008). Log a refused payment at warn level with the use case name, sale number and code (CONV-013).

HTTP tests with supertest: 201 for cash 50,000 on a 45,000 sale with change 5,000 (ACC-022) and for card (ACC-024); 401 `unauthenticated`; 403 `origin_rejected`; 404 `sale_not_found`; 409 `sale_not_open` for a second payment (ACC-026); 409 `sale_has_no_lines` (ACC-025); 422 `insufficient_tendered` (ACC-023); 422 `validation_failed` for cash without `amountTendered` and for card with it.

- **Refs:** EPIC-1 › STORY-8 › TASK-8.1 · API-025, USC-016, RecordPaymentRequest, ReceiptDto, PaymentDto, SaleLineDto, ACC-022, ACC-023, ACC-024, ACC-025, ACC-026, CONV-008, CONV-013, CONV-015
- **Where:** `apps/api/src/domains/sales/adapters/http/payment.controller.ts`, `apps/api/src/domains/sales/adapters/http/receipt.presenter.ts`, `apps/api/test/sales/`
- **Done when:** the HTTP tests cover 201 and every listed error, and the build, lint and tests still pass
- **Commit:** `SUB-8.1.5: Add the record payment endpoint (API-025)`

---

## SUB-8.1.6 Test payments and the row lock on PostgreSQL

**What to do**

Extend `DrizzleSaleRepository` and `sale.mapper.ts` so `save` inserts the one `payments` row (method, amount_paid, amount_tendered, change_amount, recorded_at) and writes `sales.status`, `paid_at` and every `sale_lines.net_amount`, all in the use case's transaction. Integration tests on Testcontainers PostgreSQL (CONV-014):

- A cash payment round-trips: reloading gives the same Sale with its Payment and net amounts (ACC-022).
- **Concurrency (ADR-008):** two RecordPayment calls on the same open sale run at once; exactly one succeeds, the other gets SaleNotOpen, and there is one `payments` row (ACC-026). Fakes cannot test this lock.
- Raw inserts are refused by the constraints: a second payment for the same `sale_id` (unique), `amount_tendered < amount_paid`, and a `change_amount` that is not `amount_tendered − amount_paid`.

- **Refs:** EPIC-1 › STORY-8 › TASK-8.1 · payments, sales, sale_lines, USC-016, ACC-022, ACC-026, ADR-008, ADR-017, CONV-004, CONV-014
- **Where:** `apps/api/src/domains/sales/adapters/persistence/`, `apps/api/test/sales/sale.repository.int-spec.ts`
- **Done when:** `npm run test:integration --workspace apps/api` passes the payment and concurrency tests, and the build, lint and tests still pass
- **Commit:** `SUB-8.1.6: Test payments and the row lock on PostgreSQL`
