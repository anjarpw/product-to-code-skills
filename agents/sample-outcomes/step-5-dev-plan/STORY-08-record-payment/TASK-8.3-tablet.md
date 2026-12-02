# TASK-8.3 Frontend: record a cash, card or QR / e-wallet payment from the tablet till's payment panel and reload the sale before any retry

[EPIC-1 Café point of sale](../index.md) › STORY-8 Record payment › TASK-8.3

> As an owner, I expect that a sale to be paid in full by exactly one method, cash, card or QR / e-wallet, before it counts as paid so that the money taken is accounted for per method.

- Requirement: REQ-007 Record payment
- Use case: USC-016 · Endpoints: API-025
- Previous: [TASK-8.2](../STORY-08-record-payment/TASK-8.2-frontend.md) · Next: [TASK-9.1](../STORY-09-cancel-before-payment-final-after-payment/TASK-9.1-backend.md)

## Sub-tasks

- [ ] [SUB-8.3.1](#sub-831-add-the-tablet-record-payment-hook) Add the tablet record payment hook
- [ ] [SUB-8.3.2](#sub-832-build-the-tablet-payment-panel) Build the tablet payment panel
- [ ] [SUB-8.3.3](#sub-833-write-the-tablet-maestro-flow-for-payment) Write the tablet Maestro flow for payment

---

## SUB-8.3.1 Add the tablet record payment hook

**What to do**

Add `recordPayment(saleId, body)` (API-025, returning `ReceiptDto`) to `apps/tablet/src/api-client/sales.ts`, which sends the bearer token from the secure token store, and `useRecordPayment(saleId)` to `apps/tablet/src/features/till/hooks/` with the same cache rules as the web hook in SUB-8.2.1. Retry is 0, the receipt is cached under `receiptKeys.detail`, and a NetworkError invalidates and refetches the sale before a retry is offered (ADR-019, CONV-019).

Jest tests with the api-client mocked: success caches the receipt; NetworkError refetches the sale.

- **Refs:** EPIC-1 › STORY-8 › TASK-8.3 · API-025, RecordPaymentRequest, ReceiptDto, ADR-019, CONV-019, CONV-021
- **Where:** `apps/tablet/src/api-client/sales.ts`, `apps/tablet/src/features/till/hooks/`
- **Done when:** the tablet record payment hook tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-8.3.1: Add the tablet record payment hook`

---

## SUB-8.3.2 Build the tablet payment panel

**What to do**

Create `apps/tablet/src/features/till/components/PaymentPanel.tsx` and show it on the tablet till. It has three method buttons, at least 48 dp each (CONV-024). Cash opens a numeric `amountTendered` field in a TanStack Form validated with `recordPaymentRequest` (CONV-020). Pay is disabled with no lines. It shows the change only from the returned `payment.change` (CONV-018). On success it routes to `(authenticated)/sales/[saleId]/receipt` (the screen is built in SUB-10.3.2), and on NetworkError it shows Not recorded.

RNTL tests: Pay disabled with no lines (ACC-025); `insufficient_tendered` shows on the field and the sale stays open (ACC-023); card sends no `amountTendered` (ACC-024).

- **Refs:** EPIC-1 › STORY-8 › TASK-8.3 · API-025, RecordPaymentRequest, ACC-023, ACC-024, ACC-025, CONV-018, CONV-020, CONV-024, CONV-025
- **Where:** `apps/tablet/src/features/till/components/PaymentPanel.tsx`, `apps/tablet/src/features/till/`
- **Done when:** the tablet payment panel tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-8.3.2: Build the tablet payment panel`

---

## SUB-8.3.3 Write the tablet Maestro flow for payment

**What to do**

Write `apps/tablet/.maestro/payment.yaml` against a development build on the seeded backend, signed in. Ring up Croissant × 2 and Mineral Water × 2 with a 10% sale discount (total Rp 45.000). Paying cash with Rp 40.000 tendered is refused and the sale stays open (ACC-023). Paying cash with Rp 50.000 shows change of Rp 5.000 on the receipt route (ACC-022). A second sale paid by card shows Rp 45.000 and no change (ACC-024). Run it on an Android tablet emulator and an iPad simulator (NFR-001).

- **Refs:** EPIC-1 › STORY-8 › TASK-8.3 · ACC-022, ACC-023, ACC-024, NFR-001
- **Where:** `apps/tablet/.maestro/payment.yaml`
- **Done when:** `maestro test apps/tablet/.maestro/payment.yaml` passes on both simulators, and the build, lint and tests still pass
- **Commit:** `SUB-8.3.3: Write the tablet Maestro flow for payment`
