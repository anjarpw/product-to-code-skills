# TASK-10.2 Frontend: show the receipt on the web app right after payment and again from a paid-sale lookup on the till

[EPIC-1 Café point of sale](../index.md) › STORY-10 Show the receipt on screen › TASK-10.2

> As an owner, I want that the receipt of a paid sale to be shown on screen right after payment so that the customer can see proof of the sale without a printer.

- Requirement: REQ-009 Show the receipt on screen
- Use case: USC-018, USC-019 · Endpoints: API-027, API-016
- Previous: [TASK-10.1](../STORY-10-show-the-receipt-on-screen/TASK-10.1-backend.md) · Next: [TASK-10.3](../STORY-10-show-the-receipt-on-screen/TASK-10.3-tablet.md)

## Sub-tasks

- [ ] [SUB-10.2.1](#sub-1021-add-the-web-receipt-hook) Add the web receipt hook
- [ ] [SUB-10.2.2](#sub-1022-build-the-web-receipt-screen) Build the web receipt screen
- [ ] [SUB-10.2.3](#sub-1023-build-the-web-paid-sale-lookup) Build the web paid-sale lookup
- [ ] [SUB-10.2.4](#sub-1024-write-the-web-end-to-end-test-for-the-receipt) Write the web end-to-end test for the receipt

---

## SUB-10.2.1 Add the web receipt hook

**What to do**

Add `getReceipt(saleId): Promise<ReceiptDto>` (API-027) to `apps/web/src/api-client/sales.ts`, and `useReceipt(saleId)` to `apps/web/src/features/till/hooks/`, reading `receiptKeys.detail(saleId)`. The cache already holds the receipt when the screen comes straight from payment (SUB-8.2.1), so it is not fetched twice. A paid receipt never changes, so `staleTime` is Infinity. A 409 `sale_not_paid` is passed to the caller as an ApiError (CONV-021). Hook tests: the cached receipt is used without a request; an empty cache fetches.

- **Refs:** EPIC-1 › STORY-10 › TASK-10.2 · API-027, ReceiptDto, CONV-019, CONV-021
- **Where:** `apps/web/src/api-client/sales.ts`, `apps/web/src/features/till/hooks/`
- **Done when:** the receipt hook tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-10.2.1: Add the web receipt hook`

---

## SUB-10.2.2 Build the web receipt screen

**What to do**

Create `apps/web/src/features/till/ReceiptScreen.tsx` and render it from the route `_authenticated/sales.$saleId.receipt.tsx`, replacing the placeholder from SUB-1.6.7. Per ACC-029 it shows: sale number; date and time of `paidAt` in WIB via `formatDateTimeWib` (CONV-022, ADR-016); each line with quantity, unit price, discount and line total; the sale discount; the total; the payment method; and, for cash only, the amount tendered and the change. All amounts are rupiah from the DTO, never recomputed (CONV-018). A large New sale button returns to the till. Split it into `ReceiptLines` and `ReceiptTotals` if the file grows (CONV-026).

Component tests: the cash receipt shows tendered and change; the card receipt shows neither; `paidAt` `2026-12-02T03:14:00Z` shows as 2 December 2026, 10.14 WIB; a `sale_not_paid` error shows its message.

- **Refs:** EPIC-1 › STORY-10 › TASK-10.2 · API-027, USC-018, ReceiptDto, ACC-029, ADR-016, CONV-017, CONV-018, CONV-022, CONV-024, CONV-025
- **Where:** `apps/web/src/features/till/ReceiptScreen.tsx`, `apps/web/src/routes/_authenticated/sales.$saleId.receipt.tsx`
- **Done when:** the receipt screen component tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-10.2.2: Build the web receipt screen`

---

## SUB-10.2.3 Build the web paid-sale lookup

**What to do**

Add `PaidSaleLookup.tsx` to `apps/web/src/features/till/components/` and open it from a Receipts button on the till. It lists the paid sales of a chosen WIB day, newest first, through the `useSales` hook from SUB-5.2.1 with `status=paid` and `date` (API-016, USC-019), and has a field to find one by sale number. Each row shows the sale number, time, total and method, and opens `/sales/$saleId/receipt` (ACC-030). Paging uses offset and limit 50. No new endpoint is needed.

Component tests: searching 1042 requests `saleNumber=1042&status=paid`; choosing a row navigates to its receipt.

- **Refs:** EPIC-1 › STORY-10 › TASK-10.2 · API-016, USC-019, SaleSummaryPage, SaleSummaryDto, ACC-030, CONV-017, CONV-024
- **Where:** `apps/web/src/features/till/components/PaidSaleLookup.tsx`, `apps/web/src/features/till/TillScreen.tsx`
- **Done when:** the lookup component tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-10.2.3: Build the web paid-sale lookup`

---

## SUB-10.2.4 Write the web end-to-end test for the receipt

**What to do**

Write `apps/web/e2e/receipt.spec.ts` on the seeded database, signed in. **ACC-029:** ring up Croissant × 2 and Mineral Water × 2, give a 10% sale discount and pay cash with Rp 50.000. The receipt shows the sale number, today's date and time in WIB, both lines with quantity, unit price, discount and line total, the sale discount Rp 5.000, the total Rp 45.000, Cash, tendered Rp 50.000 and change Rp 5.000. **ACC-030:** reload the page, then open the same sale from the paid-sale lookup by its number; the same receipt is shown both times. Run it on both projects.

- **Refs:** EPIC-1 › STORY-10 › TASK-10.2 · ACC-029, ACC-030, NFR-001
- **Where:** `apps/web/e2e/receipt.spec.ts`
- **Done when:** `npm run e2e --workspace apps/web` passes the spec on both projects, and the build, lint and tests still pass
- **Commit:** `SUB-10.2.4: Write the web end-to-end test for the receipt`
