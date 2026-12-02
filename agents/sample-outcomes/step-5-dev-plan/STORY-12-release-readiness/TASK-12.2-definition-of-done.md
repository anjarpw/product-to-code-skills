# TASK-12.2 Full stack: run the tests behind each definition-of-done item and tick it with a link to the CI run

[EPIC-1 Café point of sale](../index.md) › STORY-12 Release readiness › TASK-12.2

> As the development team, I want that the release to be checked against every non-functional requirement and definition-of-done item, with every quality gate green in CI and the environment configured, so that the owner gets a point of sale that does what was agreed.

- Requirement: none
- Use case: none · Endpoints: none
- Previous: [TASK-12.1](../STORY-12-release-readiness/TASK-12.1-non-functional.md) · Next: [TASK-12.3](../STORY-12-release-readiness/TASK-12.3-release.md)

Each sub-task here only checks something. It commits the ticked box in `docs/release-checklist.md` with a link to the green CI run that holds the named tests. If a test fails, fix it in a new sub-task of the story that owns it, not here.

## Sub-tasks

- [ ] [SUB-12.2.1](#sub-1221-check-dod-001-catalogue-maintenance) Check DOD-001 catalogue maintenance
- [ ] [SUB-12.2.2](#sub-1222-check-dod-002-ringing-up-and-discounts) Check DOD-002 ringing up and discounts
- [ ] [SUB-12.2.3](#sub-1223-check-dod-003-payment-and-finality) Check DOD-003 payment and finality
- [ ] [SUB-12.2.4](#sub-1224-check-dod-004-on-screen-receipt) Check DOD-004 on-screen receipt
- [ ] [SUB-12.2.5](#sub-1225-check-dod-005-daily-sales-report) Check DOD-005 daily sales report

---

## SUB-12.2.1 Check DOD-001 catalogue maintenance

**What to do**

DOD-001: SKUs and categories can be maintained with their rules, and inactive SKUs cannot be sold. It is verified by ACC-001 to ACC-011. In the latest green CI run on the main branch, confirm the tests that cover them: the unit and HTTP tests of TASK-2.1, TASK-3.1 and TASK-4.1; the end-to-end specs from SUB-2.2.4, SUB-3.2.3 and SUB-4.2.4; the report-side ACC-011 test in SUB-11.1.5; and the Maestro flows from SUB-2.3.4, SUB-3.3.3 and SUB-4.3.4. Tick DOD-001 in `docs/release-checklist.md` with the CI run link and the list of test files.

- **Refs:** EPIC-1 › STORY-12 › TASK-12.2 · DOD-001, ACC-001, ACC-002, ACC-003, ACC-004, ACC-005, ACC-006, ACC-007, ACC-008, ACC-009, ACC-010, ACC-011
- **Where:** `docs/release-checklist.md`
- **Done when:** DOD-001 is ticked with a link to a green CI run that contains every listed test, and the build, lint and tests still pass
- **Commit:** `SUB-12.2.1: Check DOD-001 catalogue maintenance`

---

## SUB-12.2.2 Check DOD-002 ringing up and discounts

**What to do**

DOD-002: a sale can be rung up and changed before payment, with correct line and sale discounts. It is verified by ACC-012 to ACC-021. Confirm in the latest green CI run the tests of TASK-5.1, TASK-6.1 and TASK-7.1 (unit, HTTP and integration), the end-to-end specs from SUB-5.2.4, SUB-6.2.3 and SUB-7.2.3, and the Maestro flows from SUB-5.3.4, SUB-6.3.3 and SUB-7.3.3. Tick DOD-002 with the CI run link.

- **Refs:** EPIC-1 › STORY-12 › TASK-12.2 · DOD-002, ACC-012, ACC-013, ACC-014, ACC-015, ACC-016, ACC-017, ACC-018, ACC-019, ACC-020, ACC-021
- **Where:** `docs/release-checklist.md`
- **Done when:** DOD-002 is ticked with a link to a green CI run that contains every listed test, and the build, lint and tests still pass
- **Commit:** `SUB-12.2.2: Check DOD-002 ringing up and discounts`

---

## SUB-12.2.3 Check DOD-003 payment and finality

**What to do**

DOD-003: a sale is paid in full by one method, with correct change for cash, and is final once paid. It is verified by ACC-022 to ACC-028. Confirm the tests of TASK-8.1 and TASK-9.1, including the concurrency test of SUB-8.1.6 and the finality spec of SUB-9.1.5; the end-to-end specs from SUB-8.2.3 and SUB-9.2.3; and the Maestro flows from SUB-8.3.3 and SUB-9.3.3. Tick DOD-003 with the CI run link.

- **Refs:** EPIC-1 › STORY-12 › TASK-12.2 · DOD-003, ACC-022, ACC-023, ACC-024, ACC-025, ACC-026, ACC-027, ACC-028
- **Where:** `docs/release-checklist.md`
- **Done when:** DOD-003 is ticked with a link to a green CI run that contains every listed test, and the build, lint and tests still pass
- **Commit:** `SUB-12.2.3: Check DOD-003 payment and finality`

---

## SUB-12.2.4 Check DOD-004 on-screen receipt

**What to do**

DOD-004: the receipt of a paid sale is shown on screen. It is verified by ACC-029 and ACC-030. Confirm the tests of TASK-10.1, the end-to-end spec from SUB-10.2.4 and the Maestro flow from SUB-10.3.4. Tick DOD-004 with the CI run link.

- **Refs:** EPIC-1 › STORY-12 › TASK-12.2 · DOD-004, ACC-029, ACC-030
- **Where:** `docs/release-checklist.md`
- **Done when:** DOD-004 is ticked with a link to a green CI run that contains every listed test, and the build, lint and tests still pass
- **Commit:** `SUB-12.2.4: Check DOD-004 on-screen receipt`

---

## SUB-12.2.5 Check DOD-005 daily sales report

**What to do**

DOD-005: the daily sales report shows correct totals for paid sales only. It is verified by ACC-031 to ACC-037. Confirm the tests of TASK-11.1, including the WIB boundary and reconciliation tests of SUB-11.1.6, the end-to-end spec from SUB-11.2.3 and the Maestro flow from SUB-11.3.3. Tick DOD-005 with the CI run link.

- **Refs:** EPIC-1 › STORY-12 › TASK-12.2 · DOD-005, ACC-031, ACC-032, ACC-033, ACC-034, ACC-035, ACC-036, ACC-037
- **Where:** `docs/release-checklist.md`
- **Done when:** DOD-005 is ticked with a link to a green CI run that contains every listed test, and the build, lint and tests still pass
- **Commit:** `SUB-12.2.5: Check DOD-005 daily sales report`
