# TASK-9.2 Frontend: cancel an open sale from the web till after a confirmation, and show a paid or cancelled sale without any edit controls

[EPIC-1 Café point of sale](../index.md) › STORY-9 Cancel before payment, final after payment › TASK-9.2

> As an owner, I avoid that a paid sale to be changed or cancelled after payment so that the sales report always matches the money taken.

- Requirement: REQ-008 Cancel before payment, final after payment
- Use case: USC-017 · Endpoints: API-026
- Previous: [TASK-9.1](../STORY-09-cancel-before-payment-final-after-payment/TASK-9.1-backend.md) · Next: [TASK-9.3](../STORY-09-cancel-before-payment-final-after-payment/TASK-9.3-tablet.md)

## Sub-tasks

- [ ] [SUB-9.2.1](#sub-921-add-the-web-cancel-sale-hook) Add the web cancel sale hook
- [ ] [SUB-9.2.2](#sub-922-add-cancel-and-the-read-only-state-to-the-web-till) Add cancel and the read-only state to the web till
- [ ] [SUB-9.2.3](#sub-923-write-the-web-end-to-end-test-for-cancelling-a-sale) Write the web end-to-end test for cancelling a sale

---

## SUB-9.2.1 Add the web cancel sale hook

**What to do**

Add `cancelSale(saleId): Promise<SaleDto>` (API-026) to `apps/web/src/api-client/sales.ts`, and `useCancelSale(saleId)` to `apps/web/src/features/till/hooks/`. Retry is 0. On success it writes the returned SaleDto into `saleKeys.detail` and invalidates the open-sale query, so the till offers New sale. On NetworkError it refetches the sale before offering a retry (CONV-019, ADR-019). Hook tests with the api-client faked.

- **Refs:** EPIC-1 › STORY-9 › TASK-9.2 · API-026, SaleDto, CONV-019, CONV-021, ADR-019
- **Where:** `apps/web/src/api-client/sales.ts`, `apps/web/src/features/till/hooks/`
- **Done when:** the cancel hook tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-9.2.1: Add the web cancel sale hook`

---

## SUB-9.2.2 Add cancel and the read-only state to the web till

**What to do**

Add a Cancel sale button to TillScreen that opens the `Dialog` from `apps/web/src/ui/` ("Cancel sale 1042? Its lines will not be charged.") and calls `useCancelSale`. When the SaleDto in view has status `paid` or `cancelled`, the till hides the quantity, remove, discount, payment and cancel controls and shows the status. The client decides nothing beyond hiding controls: the server enforces finality (CONV-018). A 409 `sale_not_open` from any command shows its message and reloads the sale.

Component tests: confirming the dialog calls cancel (ACC-027); a paid SaleDto renders with no edit controls (ACC-028); a 409 `sale_not_open` shows the message.

- **Refs:** EPIC-1 › STORY-9 › TASK-9.2 · API-026, USC-017, ACC-027, ACC-028, CONV-018, CONV-021, CONV-024, CONV-026
- **Where:** `apps/web/src/features/till/`
- **Done when:** the till cancel and read-only component tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-9.2.2: Add cancel and the read-only state to the web till`

---

## SUB-9.2.3 Write the web end-to-end test for cancelling a sale

**What to do**

Write `apps/web/e2e/cancel-sale.spec.ts` on the seeded database, signed in. **ACC-027:** ring up Iced Tea × 1, Cancel sale and confirm; the till offers New sale, and `GET /api/sales/{id}` from the test shows status `cancelled`. **ACC-028:** pay a sale by card, then open the till again; the paid sale is not resumed, and `PUT /api/sales/{id}/discount` from the test answers 409 `sale_not_open`. Leaving a cancelled sale out of the report is checked in SUB-11.2.3 (ACC-036). Run it on both projects.

- **Refs:** EPIC-1 › STORY-9 › TASK-9.2 · ACC-027, ACC-028, NFR-001
- **Where:** `apps/web/e2e/cancel-sale.spec.ts`
- **Done when:** `npm run e2e --workspace apps/web` passes the spec on both projects, and the build, lint and tests still pass
- **Commit:** `SUB-9.2.3: Write the web end-to-end test for cancelling a sale`
