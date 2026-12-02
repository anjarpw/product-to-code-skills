# TASK-9.3 Frontend: cancel an open sale from the tablet till after a confirmation, and show a paid or cancelled sale without any edit controls

[EPIC-1 Café point of sale](../index.md) › STORY-9 Cancel before payment, final after payment › TASK-9.3

> As an owner, I avoid that a paid sale to be changed or cancelled after payment so that the sales report always matches the money taken.

- Requirement: REQ-008 Cancel before payment, final after payment
- Use case: USC-017 · Endpoints: API-026
- Previous: [TASK-9.2](../STORY-09-cancel-before-payment-final-after-payment/TASK-9.2-frontend.md) · Next: [TASK-10.1](../STORY-10-show-the-receipt-on-screen/TASK-10.1-backend.md)

## Sub-tasks

- [ ] [SUB-9.3.1](#sub-931-add-the-tablet-cancel-sale-hook) Add the tablet cancel sale hook
- [ ] [SUB-9.3.2](#sub-932-add-cancel-and-the-read-only-state-to-the-tablet-till) Add cancel and the read-only state to the tablet till
- [ ] [SUB-9.3.3](#sub-933-write-the-tablet-maestro-flow-for-cancelling-a-sale) Write the tablet Maestro flow for cancelling a sale

---

## SUB-9.3.1 Add the tablet cancel sale hook

**What to do**

Add `cancelSale(saleId)` (API-026) to `apps/tablet/src/api-client/sales.ts` and `useCancelSale(saleId)` to `apps/tablet/src/features/till/hooks/`, with the cache rules of SUB-9.2.1: retry 0, the returned SaleDto in `saleKeys.detail`, the open-sale query invalidated, and the sale refetched on NetworkError (CONV-019, ADR-019). Jest tests with the api-client mocked.

- **Refs:** EPIC-1 › STORY-9 › TASK-9.3 · API-026, SaleDto, CONV-019, ADR-019
- **Where:** `apps/tablet/src/api-client/sales.ts`, `apps/tablet/src/features/till/hooks/`
- **Done when:** the tablet cancel hook tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-9.3.1: Add the tablet cancel sale hook`

---

## SUB-9.3.2 Add cancel and the read-only state to the tablet till

**What to do**

Add a Cancel sale button (at least 48 dp, CONV-024) to the tablet till. It opens a confirmation dialog and calls `useCancelSale`. A `paid` or `cancelled` sale renders with its status and no quantity, remove, discount, payment or cancel controls (CONV-018). A 409 `sale_not_open` shows its message and reloads the sale.

RNTL tests: confirming calls cancel (ACC-027); a paid sale shows no edit controls (ACC-028).

- **Refs:** EPIC-1 › STORY-9 › TASK-9.3 · API-026, USC-017, ACC-027, ACC-028, CONV-018, CONV-024, CONV-025
- **Where:** `apps/tablet/src/features/till/`
- **Done when:** the tablet till cancel and read-only tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-9.3.2: Add cancel and the read-only state to the tablet till`

---

## SUB-9.3.3 Write the tablet Maestro flow for cancelling a sale

**What to do**

Write `apps/tablet/.maestro/cancel-sale.yaml` on the seeded backend, signed in. Ring up Iced Tea × 1, tap Cancel sale and confirm; the till shows New sale (ACC-027). Pay another sale by card and return to the till; the paid sale is not offered for editing (ACC-028). Run it on an Android tablet emulator and an iPad simulator.

- **Refs:** EPIC-1 › STORY-9 › TASK-9.3 · ACC-027, ACC-028, NFR-001
- **Where:** `apps/tablet/.maestro/cancel-sale.yaml`
- **Done when:** `maestro test apps/tablet/.maestro/cancel-sale.yaml` passes on both simulators, and the build, lint and tests still pass
- **Commit:** `SUB-9.3.3: Write the tablet Maestro flow for cancelling a sale`
