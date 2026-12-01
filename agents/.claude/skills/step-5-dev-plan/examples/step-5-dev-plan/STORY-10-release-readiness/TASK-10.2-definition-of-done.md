# TASK-10.2 Confirm the definition of done by running the criteria behind each item

[EPIC-1 Inventory management](../index.md) › STORY-10 Release readiness › TASK-10.2

> As the product owner, I expect that every non-functional requirement and the definition of done to be checked in CI before release so that the release is safe to ship.

- Requirement: none
- Use case: none · Endpoints: none
- Previous: [TASK-10.1](../STORY-10-release-readiness/TASK-10.1-non-functional.md) · Next: [TASK-10.3](../STORY-10-release-readiness/TASK-10.3-release.md)

## Sub-tasks

- [ ] [SUB-10.2.1](#sub-1021-confirm-dod-001-skus-and-locations-can-be-maintained-with-their-rules) Confirm DOD-001: SKUs and locations can be maintained with their rules
- [ ] [SUB-10.2.2](#sub-1022-confirm-dod-002-receipts-and-issues-keep-stock-correct-and-never-negative-also-under-concurrency) Confirm DOD-002: Receipts and issues keep stock correct and never negative, also under concurrency
- [ ] [SUB-10.2.3](#sub-1023-confirm-dod-003-transfers-are-all-or-nothing) Confirm DOD-003: Transfers are all-or-nothing
- [ ] [SUB-10.2.4](#sub-1024-confirm-dod-004-adjustments-are-manager-only-and-always-explained) Confirm DOD-004: Adjustments are manager-only and always explained
- [ ] [SUB-10.2.5](#sub-1025-confirm-dod-005-stock-and-a-permanent-attributed-history-are-visible) Confirm DOD-005: Stock and a permanent, attributed history are visible

---

## SUB-10.2.1 Confirm DOD-001: SKUs and locations can be maintained with their rules

**What to do**

Run the tests that verify ACC-001 to ACC-005 (SKU and location rules) and attach the CI report to DOD-001. If one fails or is missing, reopen the sub-task that owns it instead of fixing it here.

- **Refs:** EPIC-1 › STORY-10 › TASK-10.2 · DOD-001, ACC-001, ACC-002, ACC-003, ACC-004, ACC-005
- **Where:** CI test report
- **Done when:** The tests for ACC-001, ACC-002, ACC-003, ACC-004, ACC-005 pass in CI, and the build, lint and tests still pass
- **Commit:** `SUB-10.2.1: Confirm DOD-001`

---

## SUB-10.2.2 Confirm DOD-002: Receipts and issues keep stock correct and never negative, also under concurrency

**What to do**

Run the tests that verify ACC-006 to ACC-011, including the concurrent issue test from SUB-5.1.5, and attach the CI report to DOD-002: receipts and issues keep stock correct and never negative, also under concurrency. If one fails or is missing, reopen the sub-task in STORY-4 or STORY-5 that owns it, instead of patching it here.

- **Refs:** EPIC-1 › STORY-10 › TASK-10.2 · DOD-002, ACC-006, ACC-007, ACC-008, ACC-009, ACC-010, ACC-011
- **Where:** CI test report
- **Done when:** The tests for ACC-006, ACC-007, ACC-008, ACC-009, ACC-010, ACC-011 pass in CI, and the build, lint and tests still pass
- **Commit:** `SUB-10.2.2: Confirm DOD-002`

---

## SUB-10.2.3 Confirm DOD-003: Transfers are all-or-nothing

**What to do**

Run the tests that verify ACC-012 to ACC-014: a transfer moves stock between two locations completely or not at all, refuses more than is available, and refuses the same location. Attach the CI report to DOD-003. If one fails, reopen the transfer sub-task that owns it in STORY-6, instead of patching it here.

- **Refs:** EPIC-1 › STORY-10 › TASK-10.2 · DOD-003, ACC-012, ACC-013, ACC-014
- **Where:** CI test report
- **Done when:** The tests for ACC-012, ACC-013, ACC-014 pass in CI, and the build, lint and tests still pass
- **Commit:** `SUB-10.2.3: Confirm DOD-003`

---

## SUB-10.2.4 Confirm DOD-004: Adjustments are manager-only and always explained

**What to do**

Run the tests that verify ACC-015 to ACC-017 and attach the CI report to DOD-004: an adjustment records the difference from the count, needs a reason, and is refused for warehouse staff. If one fails or is missing, reopen the sub-task in STORY-7 that owns it, instead of patching it here.

- **Refs:** EPIC-1 › STORY-10 › TASK-10.2 · DOD-004, ACC-015, ACC-016, ACC-017
- **Where:** CI test report
- **Done when:** The tests for ACC-015, ACC-016, ACC-017 pass in CI, and the build, lint and tests still pass
- **Commit:** `SUB-10.2.4: Confirm DOD-004`

---

## SUB-10.2.5 Confirm DOD-005: Stock and a permanent, attributed history are visible

**What to do**

Run the tests that verify ACC-018 to ACC-020 and attach the CI report to DOD-005: stock is visible per location with a total, history can be filtered by SKU, location and dates, and recorded movements never change. If one fails or is missing, reopen the sub-task in STORY-8 or STORY-9 that owns it.

- **Refs:** EPIC-1 › STORY-10 › TASK-10.2 · DOD-005, ACC-018, ACC-019, ACC-020
- **Where:** CI test report
- **Done when:** The tests for ACC-018, ACC-019, ACC-020 pass in CI, and the build, lint and tests still pass
- **Commit:** `SUB-10.2.5: Confirm DOD-005`
