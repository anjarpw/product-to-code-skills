# TASK-11.2 Frontend: show one WIB day's sales report in the web app, chosen with a date search parameter

[EPIC-1 Café point of sale](../index.md) › STORY-11 Daily sales report › TASK-11.2

> As an owner, I want that the paid sales of a chosen day to be totalled overall, per payment method, per SKU, per category and by discount given so that I know what the shop sold and took that day.

- Requirement: REQ-010 Daily sales report
- Use case: USC-020 · Endpoints: API-028
- Previous: [TASK-11.1](../STORY-11-daily-sales-report/TASK-11.1-backend.md) · Next: [TASK-11.3](../STORY-11-daily-sales-report/TASK-11.3-tablet.md)

## Sub-tasks

- [ ] [SUB-11.2.1](#sub-1121-add-the-web-daily-sales-report-hook) Add the web daily sales report hook
- [ ] [SUB-11.2.2](#sub-1122-build-the-web-report-screen) Build the web report screen
- [ ] [SUB-11.2.3](#sub-1123-write-the-web-end-to-end-test-for-the-report) Write the web end-to-end test for the report

---

## SUB-11.2.1 Add the web daily sales report hook

**What to do**

Create `apps/web/src/api-client/reports.ts` with `getDailySalesReport(date): Promise<DailySalesReportDto>` (API-028), and `useDailySalesReport(date)` in `apps/web/src/features/report/hooks/` with a `reportKeys.daily(date)` query-key factory (CONV-019). Invalidate `reportKeys` after a payment succeeds (extend `useRecordPayment` by one line), so an open report shows the new sale. Hook tests with the api-client faked.

- **Refs:** EPIC-1 › STORY-11 › TASK-11.2 · API-028, DailySalesReportDto, CONV-019, CONV-021
- **Where:** `apps/web/src/api-client/reports.ts`, `apps/web/src/features/report/hooks/`, `apps/web/src/features/till/hooks/`
- **Done when:** the report hook tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-11.2.1: Add the web daily sales report hook`

---

## SUB-11.2.2 Build the web report screen

**What to do**

Create `apps/web/src/features/report/DailySalesReportScreen.tsx` and render it from `_authenticated/report.tsx`, replacing the placeholder from SUB-1.6.7. The `date` search parameter is validated by TanStack Router and defaults to today's WIB date; a date picker changes it. The screen shows: the total sales and sale count (ACC-031); a table per payment method, Cash, Card and QR / e-wallet, including zeros (ACC-032); a table per SKU with code, name, quantity and amount (ACC-033); a table per category, where the null group is labelled Without category (ACC-034); and the line, sale and total discount (ACC-035). Every amount is shown exactly as the DTO gives it, through `formatRupiah` (CONV-018, CONV-022). A day with no sales shows Rp 0 everywhere and empty tables with a short note (ACC-037).

Component tests: the zero report; the null category label; the three method rows.

- **Refs:** EPIC-1 › STORY-11 › TASK-11.2 · API-028, USC-020, DailySalesReportDto, ACC-031, ACC-032, ACC-033, ACC-034, ACC-035, ACC-037, ADR-016, CONV-017, CONV-018, CONV-022, CONV-024, CONV-025, CONV-026
- **Where:** `apps/web/src/features/report/`, `apps/web/src/routes/_authenticated/report.tsx`
- **Done when:** the report screen component tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-11.2.2: Build the web report screen`

---

## SUB-11.2.3 Write the web end-to-end test for the report

**What to do**

Write `apps/web/e2e/daily-report.spec.ts` on a freshly seeded database, signed in. Arrange through the UI or the API, all today: sale A Iced Tea × 2 + Croissant × 1 paid in cash (44,000); sale B Croissant × 2 with a 5,000 line discount paid by card (35,000); sale C Iced Tea × 1 + Mineral Water × 2 + Croissant × 1 with a 10% sale discount paid by QR / e-wallet (37,800); one open sale and one cancelled sale. Then open the report for today and check:

- **ACC-031:** total sales Rp 116.800 and 3 sales.
- **ACC-032:** Cash Rp 44.000, Card Rp 35.000, QR / e-wallet Rp 37.800.
- **ACC-033:** the per-SKU rows add up to Rp 116.800.
- **ACC-034:** Drinks, Pastries and Without category rows add up to Rp 116.800.
- **ACC-035:** total discount Rp 9.200 (line 5,000 + sale 4,200).
- **ACC-036:** the open and cancelled sales are not counted.
- **ACC-037:** tomorrow's date shows Rp 0.

Run it on both projects.

- **Refs:** EPIC-1 › STORY-11 › TASK-11.2 · ACC-031, ACC-032, ACC-033, ACC-034, ACC-035, ACC-036, ACC-037, NFR-001, NFR-003
- **Where:** `apps/web/e2e/daily-report.spec.ts`
- **Done when:** `npm run e2e --workspace apps/web` passes the spec on both projects, and the build, lint and tests still pass
- **Commit:** `SUB-11.2.3: Write the web end-to-end test for the report`
