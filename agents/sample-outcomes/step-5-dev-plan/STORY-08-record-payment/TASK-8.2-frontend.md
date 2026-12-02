# TASK-8.2 Frontend: record a cash, card or QR / e-wallet payment from the web till's payment panel and reload the sale before any retry

[EPIC-1 Café point of sale](../index.md) › STORY-8 Record payment › TASK-8.2

> As an owner, I expect that a sale to be paid in full by exactly one method, cash, card or QR / e-wallet, before it counts as paid so that the money taken is accounted for per method.

- Requirement: REQ-007 Record payment
- Use case: USC-016 · Endpoints: API-025
- Previous: [TASK-8.1](../STORY-08-record-payment/TASK-8.1-backend.md) · Next: [TASK-8.3](../STORY-08-record-payment/TASK-8.3-tablet.md)

## Sub-tasks

- [ ] [SUB-8.2.1](#sub-821-add-the-web-record-payment-hook) Add the web record payment hook
- [ ] [SUB-8.2.2](#sub-822-build-the-web-payment-panel) Build the web payment panel
- [ ] [SUB-8.2.3](#sub-823-write-the-web-end-to-end-test-for-payment) Write the web end-to-end test for payment

---

## SUB-8.2.1 Add the web record payment hook

**What to do**

Add `recordPayment(saleId, body: RecordPaymentRequest): Promise<ReceiptDto>` (API-025) to `apps/web/src/api-client/sales.ts`, and `useRecordPayment(saleId)` to `apps/web/src/features/till/hooks/`. The mutation has `retry: 0`. On success it writes the ReceiptDto under `receiptKeys.detail(saleId)` and invalidates `saleKeys.detail(saleId)` and the open-sale query, so the till starts fresh. On NetworkError it must not offer a retry straight away: it invalidates and refetches the sale first, and only if the sale is still `open` does the screen offer Pay again. If the server already committed the payment, the sale comes back `paid` and the screen goes to the receipt (ADR-019, CONV-019).

Hook tests with the api-client faked: success caches the receipt; NetworkError refetches the sale; ApiError `insufficient_tendered` is passed to the caller unchanged (CONV-021).

- **Refs:** EPIC-1 › STORY-8 › TASK-8.2 · API-025, RecordPaymentRequest, ReceiptDto, ADR-019, CONV-019, CONV-021
- **Where:** `apps/web/src/api-client/sales.ts`, `apps/web/src/features/till/hooks/`
- **Done when:** the record payment hook tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-8.2.1: Add the web record payment hook`

---

## SUB-8.2.2 Build the web payment panel

**What to do**

Create `apps/web/src/features/till/components/PaymentPanel.tsx` and show it in TillScreen. It offers three large method buttons, Cash, Card and QR / e-wallet (at least 44 px, CONV-024). Cash opens a TanStack Form with `amountTendered`, validated with `recordPaymentRequest` (CONV-020). Pay is disabled while the sale has no lines. The panel shows the total from the SaleDto and computes no change itself: the change shown comes from the returned `payment.change` (CONV-018). An ApiError's code shows on the right field (`insufficient_tendered` on Amount tendered), and a NetworkError shows Not recorded, as in SUB-8.2.1. On success it navigates to `/sales/$saleId/receipt` (the receipt screen is built in SUB-10.2.2).

Component tests: Pay is disabled with no lines (ACC-025); a 422 `insufficient_tendered` shows on the field and the sale stays on screen (ACC-023); card sends no `amountTendered` (ACC-024).

- **Refs:** EPIC-1 › STORY-8 › TASK-8.2 · API-025, RecordPaymentRequest, PaymentDto, ACC-023, ACC-024, ACC-025, CONV-018, CONV-020, CONV-024, CONV-025, CONV-026
- **Where:** `apps/web/src/features/till/components/PaymentPanel.tsx`, `apps/web/src/features/till/TillScreen.tsx`
- **Done when:** the payment panel component tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-8.2.2: Build the web payment panel`

---

## SUB-8.2.3 Write the web end-to-end test for payment

**What to do**

Write `apps/web/e2e/payment.spec.ts` on the seeded database, signed in. For each case, ring up Croissant × 2 and Mineral Water × 2 (subtotal Rp 50.000) and give a 10% sale discount (total Rp 45.000):

- **ACC-022:** pay Cash with Rp 50.000 tendered; the app goes to the receipt route and the change shown is Rp 5.000.
- **ACC-023:** pay Cash with Rp 40.000 tendered; it is refused and the till still shows the open sale.
- **ACC-024:** pay Card; the sale is paid for Rp 45.000 and no change is shown. Repeat with QR / e-wallet.
- **ACC-025:** a new sale with no lines has Pay disabled.

Run it on the desktop and iPad projects (NFR-001). ACC-026 (a second payment) is covered by the API tests, because the screen offers no second payment.

- **Refs:** EPIC-1 › STORY-8 › TASK-8.2 · ACC-022, ACC-023, ACC-024, ACC-025, NFR-001
- **Where:** `apps/web/e2e/payment.spec.ts`
- **Done when:** `npm run e2e --workspace apps/web` passes the spec on both projects, and the build, lint and tests still pass
- **Commit:** `SUB-8.2.3: Write the web end-to-end test for payment`
