# TASK-10.1 Backend: return the stored receipt of a paid sale through GET /api/sales/{saleId}/receipt, identical to the one returned at payment

[EPIC-1 Café point of sale](../index.md) › STORY-10 Show the receipt on screen › TASK-10.1

> As an owner, I want that the receipt of a paid sale to be shown on screen right after payment so that the customer can see proof of the sale without a printer.

- Requirement: REQ-009 Show the receipt on screen
- Use case: USC-018 · Endpoints: API-027
- Previous: [TASK-9.3](../STORY-09-cancel-before-payment-final-after-payment/TASK-9.3-tablet.md) · Next: [TASK-10.2](../STORY-10-show-the-receipt-on-screen/TASK-10.2-frontend.md)

USC-018 lists REQ-009 first, so it is built here. The receipt right after payment (USC-016, API-025) is built in [TASK-8.1](../STORY-08-record-payment/TASK-8.1-backend.md), and finding a sale (USC-019) in [TASK-5.1](../STORY-05-ring-up-a-sale/TASK-5.1-backend.md).

## Sub-tasks

- [ ] [SUB-10.1.1](#sub-1011-write-expected-failure-unit-tests-for-showreceipt) Write expected-failure unit tests for ShowReceipt
- [ ] [SUB-10.1.2](#sub-1012-implement-sale-receipt) Implement Sale receipt
- [ ] [SUB-10.1.3](#sub-1013-implement-showreceipt) Implement ShowReceipt
- [ ] [SUB-10.1.4](#sub-1014-add-the-show-receipt-endpoint-api-027) Add the show receipt endpoint API-027
- [ ] [SUB-10.1.5](#sub-1015-test-the-receipt-reload-on-postgresql) Test the receipt reload on PostgreSQL

---

## SUB-10.1.1 Write expected-failure unit tests for ShowReceipt

**What to do**

Create `apps/api/test/sales/show-receipt.spec.ts` with FakeSaleRepository:

- **ACC-029:** given a sale just paid by cash (Croissant × 2 at 20,000 with a 5,000 line discount, Mineral Water × 2 at 5,000, a 10% sale discount, 50,000 tendered), when the receipt is asked for, then it holds the sale number, paidAt, every line with quantity, unit price, discount and line total, the sale discount, the total, the method, the amount tendered and the change.
- **ACC-030:** given a sale paid earlier, when the owner opens it, then the receipt equals the one built at payment (compare with the Sale returned by RecordPayment).
- An open or cancelled sale throws SaleNotPaid (`sale_not_paid`); an unknown id throws SaleNotFound.

Commit them with `test.fails`. Implement nothing.

- **Refs:** EPIC-1 › STORY-10 › TASK-10.1 · USC-018, ACC-029, ACC-030, CONV-014
- **Where:** `apps/api/test/sales/show-receipt.spec.ts`
- **Done when:** the new tests are committed as expected failures and fail only because the behaviour is missing, and the build, lint and tests still pass
- **Commit:** `SUB-10.1.1: Add expected-failure unit tests for ShowReceipt`

---

## SUB-10.1.2 Implement Sale receipt

**What to do**

Add `receipt()` to `apps/api/src/domains/sales/domain/sale.ts`. It returns a readonly receipt view (sale id, number, paidAt, lines, subtotal, sale discount, discount amount, total, payment) and throws SaleNotPaid unless the status is `paid`. The rule "only a paid sale has a receipt" stays in the domain, not in the controller. Domain tests: a paid sale returns its view; open and cancelled sales throw. The time zone shown (Asia/Jakarta) is added by the presenter, not here (ADR-016).

- **Refs:** EPIC-1 › STORY-10 › TASK-10.1 · ENT-003, ENT-004, ENT-005, ACC-029, CONV-003, CONV-005
- **Where:** `apps/api/src/domains/sales/domain/sale.ts`, `apps/api/test/sales/sale.spec.ts`
- **Done when:** the receipt domain tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-10.1.2: Implement Sale receipt`

---

## SUB-10.1.3 Implement ShowReceipt

**What to do**

Replace the NotImplementedError in `show-receipt.use-case.ts`: `execute({ saleId })` reads the sale with `SaleRepository.findById` (no lock, because it only reads), throws SaleNotFound when it is undefined (CONV-006), and returns `sale.receipt()`. Change RecordPayment's result to the same receipt view, so both endpoints share one presenter input (ACC-030). Turn the expected failures from SUB-10.1.1 into normal tests and make them pass.

- **Refs:** EPIC-1 › STORY-10 › TASK-10.1 · USC-018, USC-016, ACC-029, ACC-030, CONV-006
- **Where:** `apps/api/src/domains/sales/application/use-cases/`, `apps/api/test/sales/show-receipt.spec.ts`
- **Done when:** every test from SUB-10.1.1 passes as a normal test, and the RecordPayment tests still pass
- **Commit:** `SUB-10.1.3: Implement ShowReceipt`

---

## SUB-10.1.4 Add the show receipt endpoint API-027

**What to do**

Create `apps/api/src/domains/sales/adapters/http/receipt.controller.ts` with `GET /api/sales/{saleId}/receipt` (API-027): parse `saleId`, call `ShowReceipt.execute`, and map the result with `receipt.presenter.ts` from SUB-8.1.5 into a `ReceiptDto` with `timeZone: 'Asia/Jakarta'` (CONV-008).

HTTP tests: 200, where the body for a sale paid in the same test deep-equals the 201 body that API-025 returned (ACC-030) and contains every field of ACC-029; 401 `unauthenticated`; 404 `sale_not_found`; 409 `sale_not_paid` for an open sale.

- **Refs:** EPIC-1 › STORY-10 › TASK-10.1 · API-027, USC-018, ReceiptDto, PaymentDto, SaleLineDto, DiscountDto, ACC-029, ACC-030, ADR-016, CONV-008
- **Where:** `apps/api/src/domains/sales/adapters/http/receipt.controller.ts`, `apps/api/test/sales/`
- **Done when:** the HTTP tests cover 200 and every listed error, and the build, lint and tests still pass
- **Commit:** `SUB-10.1.4: Add the show receipt endpoint (API-027)`

---

## SUB-10.1.5 Test the receipt reload on PostgreSQL

**What to do**

Integration test on Testcontainers PostgreSQL: pay a sale through the real repository, then change the Croissant price in the catalogue from 20,000 to 22,000 and rename its category. `findById` must still give a receipt with the copied unit price 20,000, the old category name and the same payment, because sale lines keep their snapshot (ACC-030, ADR-009). `paid_at` must round-trip as the same UTC instant. This sub-task adds tests only; change the mapper only if they fail.

- **Refs:** EPIC-1 › STORY-10 › TASK-10.1 · sales, sale_lines, payments, USC-018, ACC-030, ADR-009, ADR-016
- **Where:** `apps/api/test/sales/sale.repository.int-spec.ts`
- **Done when:** `npm run test:integration --workspace apps/api` passes the receipt reload tests, and the build, lint and tests still pass
- **Commit:** `SUB-10.1.5: Test the receipt reload on PostgreSQL`
