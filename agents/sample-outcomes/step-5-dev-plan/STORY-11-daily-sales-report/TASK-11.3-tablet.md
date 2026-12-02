# TASK-11.3 Frontend: show one WIB day's sales report in the tablet app, chosen with a date picker

[EPIC-1 Café point of sale](../index.md) › STORY-11 Daily sales report › TASK-11.3

> As an owner, I want that the paid sales of a chosen day to be totalled overall, per payment method, per SKU, per category and by discount given so that I know what the shop sold and took that day.

- Requirement: REQ-010 Daily sales report
- Use case: USC-020 · Endpoints: API-028
- Previous: [TASK-11.2](../STORY-11-daily-sales-report/TASK-11.2-frontend.md) · Next: [TASK-12.1](../STORY-12-release-readiness/TASK-12.1-non-functional.md)

## Sub-tasks

- [ ] [SUB-11.3.1](#sub-1131-add-the-tablet-daily-sales-report-hook) Add the tablet daily sales report hook
- [ ] [SUB-11.3.2](#sub-1132-build-the-tablet-report-screen) Build the tablet report screen
- [ ] [SUB-11.3.3](#sub-1133-write-the-tablet-maestro-flow-for-the-report) Write the tablet Maestro flow for the report

---

## SUB-11.3.1 Add the tablet daily sales report hook

**What to do**

Create `apps/tablet/src/api-client/reports.ts` with `getDailySalesReport(date)` (API-028, bearer token), and `useDailySalesReport(date)` in `apps/tablet/src/features/report/hooks/` with `reportKeys.daily(date)` (CONV-019). The tablet `useRecordPayment` invalidates `reportKeys` on success. Jest tests with the api-client mocked.

- **Refs:** EPIC-1 › STORY-11 › TASK-11.3 · API-028, DailySalesReportDto, CONV-019, CONV-021
- **Where:** `apps/tablet/src/api-client/reports.ts`, `apps/tablet/src/features/report/hooks/`, `apps/tablet/src/features/till/hooks/`
- **Done when:** the tablet report hook tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-11.3.1: Add the tablet daily sales report hook`

---

## SUB-11.3.2 Build the tablet report screen

**What to do**

Create `apps/tablet/src/features/report/DailySalesReportScreen.tsx` and render it from `apps/tablet/app/(authenticated)/report.tsx`, replacing the placeholder from SUB-1.7.6. It defaults to today's WIB date, and previous and next day buttons plus a date field change it. It shows the same sections as the web screen in SUB-11.2.2: total and count, the three payment methods with zeros, per SKU, per category with Without category for the null group, and the line, sale and total discount. Amounts come from the DTO through the tablet `formatRupiah` (CONV-018, CONV-022). Touch targets are at least 48 dp (CONV-024).

RNTL tests: the zero report (ACC-037); the null category label (ACC-034); the three method rows (ACC-032).

- **Refs:** EPIC-1 › STORY-11 › TASK-11.3 · API-028, USC-020, DailySalesReportDto, ACC-031, ACC-032, ACC-033, ACC-034, ACC-035, ACC-037, CONV-018, CONV-022, CONV-024, CONV-025
- **Where:** `apps/tablet/src/features/report/`, `apps/tablet/app/(authenticated)/report.tsx`
- **Done when:** the tablet report screen tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-11.3.2: Build the tablet report screen`

---

## SUB-11.3.3 Write the tablet Maestro flow for the report

**What to do**

Write `apps/tablet/.maestro/daily-report.yaml` on a freshly seeded backend, signed in. Arrange sales A, B and C from SUB-11.2.3, plus one open and one cancelled sale, then open the report. It shows total Rp 116.800 (ACC-031), Cash Rp 44.000, Card Rp 35.000 and QR / e-wallet Rp 37.800 (ACC-032), total discount Rp 9.200 (ACC-035), and neither the open nor the cancelled sale counted (ACC-036). The next day shows Rp 0 (ACC-037). Run it on both simulators.

- **Refs:** EPIC-1 › STORY-11 › TASK-11.3 · ACC-031, ACC-032, ACC-035, ACC-036, ACC-037, NFR-001
- **Where:** `apps/tablet/.maestro/daily-report.yaml`
- **Done when:** `maestro test apps/tablet/.maestro/daily-report.yaml` passes on both simulators, and the build, lint and tests still pass
- **Commit:** `SUB-11.3.3: Write the tablet Maestro flow for the report`
