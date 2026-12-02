# TASK-10.3 Frontend: show the receipt on the tablet right after payment and again from a paid-sale lookup on the till

[EPIC-1 Café point of sale](../index.md) › STORY-10 Show the receipt on screen › TASK-10.3

> As an owner, I want that the receipt of a paid sale to be shown on screen right after payment so that the customer can see proof of the sale without a printer.

- Requirement: REQ-009 Show the receipt on screen
- Use case: USC-018, USC-019 · Endpoints: API-027, API-016
- Previous: [TASK-10.2](../STORY-10-show-the-receipt-on-screen/TASK-10.2-frontend.md) · Next: [TASK-11.1](../STORY-11-daily-sales-report/TASK-11.1-backend.md)

## Sub-tasks

- [ ] [SUB-10.3.1](#sub-1031-add-the-tablet-receipt-hook) Add the tablet receipt hook
- [ ] [SUB-10.3.2](#sub-1032-build-the-tablet-receipt-screen) Build the tablet receipt screen
- [ ] [SUB-10.3.3](#sub-1033-build-the-tablet-paid-sale-lookup) Build the tablet paid-sale lookup
- [ ] [SUB-10.3.4](#sub-1034-write-the-tablet-maestro-flow-for-the-receipt) Write the tablet Maestro flow for the receipt

---

## SUB-10.3.1 Add the tablet receipt hook

**What to do**

Add `getReceipt(saleId)` (API-027) to `apps/tablet/src/api-client/sales.ts` and `useReceipt(saleId)` to `apps/tablet/src/features/till/hooks/`, with the rules of SUB-10.2.1: it reads `receiptKeys.detail`, uses the receipt cached at payment, and has `staleTime` Infinity (CONV-019). Jest tests with the api-client mocked.

- **Refs:** EPIC-1 › STORY-10 › TASK-10.3 · API-027, ReceiptDto, CONV-019, CONV-021
- **Where:** `apps/tablet/src/api-client/sales.ts`, `apps/tablet/src/features/till/hooks/`
- **Done when:** the tablet receipt hook tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-10.3.1: Add the tablet receipt hook`

---

## SUB-10.3.2 Build the tablet receipt screen

**What to do**

Create `apps/tablet/src/features/till/ReceiptScreen.tsx` and render it from `apps/tablet/app/(authenticated)/sales/[saleId]/receipt.tsx`, replacing the placeholder from SUB-1.7.6. It shows the ACC-029 fields: sale number, `paidAt` in WIB via the tablet `formatDateTimeWib` (CONV-022), lines with quantity, unit price, discount and line total, sale discount, total, method, and tendered and change for cash only. The text is large enough for the customer to read across the counter, and the New sale button is at least 48 dp (CONV-024). Amounts come from the DTO only (CONV-018).

RNTL tests: cash shows tendered and change; card does not; the WIB time is shown.

- **Refs:** EPIC-1 › STORY-10 › TASK-10.3 · API-027, USC-018, ReceiptDto, ACC-029, ADR-016, CONV-018, CONV-022, CONV-024, CONV-025
- **Where:** `apps/tablet/src/features/till/ReceiptScreen.tsx`, `apps/tablet/app/(authenticated)/sales/[saleId]/receipt.tsx`
- **Done when:** the tablet receipt screen tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-10.3.2: Build the tablet receipt screen`

---

## SUB-10.3.3 Build the tablet paid-sale lookup

**What to do**

Add `PaidSaleLookup.tsx` to `apps/tablet/src/features/till/components/`, opened from a Receipts button on the tablet till. It lists the day's paid sales through the tablet `useSales` hook from SUB-5.3.1 (API-016 with `status=paid` and `date`, newest first) and finds one by sale number. Tapping a row opens its receipt (ACC-030). RNTL tests: searching by number sends `saleNumber`; tapping a row navigates.

- **Refs:** EPIC-1 › STORY-10 › TASK-10.3 · API-016, USC-019, SaleSummaryPage, ACC-030, CONV-024
- **Where:** `apps/tablet/src/features/till/components/PaidSaleLookup.tsx`
- **Done when:** the tablet lookup tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-10.3.3: Build the tablet paid-sale lookup`

---

## SUB-10.3.4 Write the tablet Maestro flow for the receipt

**What to do**

Write `apps/tablet/.maestro/receipt.yaml` on the seeded backend, signed in. Pay Croissant × 2 and Mineral Water × 2 with 10% off in cash with Rp 50.000; the receipt shows the sale number, both lines, total Rp 45.000, Cash, tendered Rp 50.000 and change Rp 5.000 (ACC-029). Go back to the till, open Receipts, find the sale by number, and see the same receipt (ACC-030). Run it on both simulators.

- **Refs:** EPIC-1 › STORY-10 › TASK-10.3 · ACC-029, ACC-030, NFR-001
- **Where:** `apps/tablet/.maestro/receipt.yaml`
- **Done when:** `maestro test apps/tablet/.maestro/receipt.yaml` passes on both simulators, and the build, lint and tests still pass
- **Commit:** `SUB-10.3.4: Write the tablet Maestro flow for the receipt`
