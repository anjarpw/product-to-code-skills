# TASK-9.2 Frontend: show a correction as a new movement in the history, and check it end to end

[EPIC-1 Inventory management](../index.md) › STORY-9 Movements are permanent › TASK-9.2

> As a warehouse staff member or inventory manager, I avoid that a recorded movement to be edited or deleted when a mistake is found so that the history stays complete and traceable.

- Requirement: REQ-008 Movements are permanent
- Use case: none · Endpoints: none
- Previous: [TASK-9.1](../STORY-09-movements-are-permanent/TASK-9.1-backend.md) · Next: [TASK-10.1](../STORY-10-release-readiness/TASK-10.1-non-functional.md)

## Sub-tasks

- [ ] [SUB-9.2.1](#sub-921-write-the-end-to-end-test-a-wrong-receipt-is-corrected-by-an-adjustment-and-both-stay-in-the-history) Write the end-to-end test: a wrong receipt is corrected by an adjustment, and both stay in the history

---

## SUB-9.2.1 Write the end-to-end test: a wrong receipt is corrected by an adjustment, and both stay in the history

**What to do**

Write an end-to-end scenario: staff record a receipt with the wrong quantity, and a manager corrects it with an adjustment. Then the history shows both movements, the original unchanged and the correction with its reason (ACC-020). Run it against the apps started with the development seed.

This sub-task is blocked until an end-to-end tool is chosen (OI-5).

- **Refs:** EPIC-1 › STORY-9 › TASK-9.2 · REQ-008, ACC-020, USC-006, USC-007
- **Where:** `e2e/ledger.spec.ts`
- **Done when:** The history shows the receipt and the correcting adjustment, and the build, lint and tests still pass
- **Blocked by:** OI-5 (see [open issues](../index.md#open-issues))
- **Commit:** `SUB-9.2.1: Write the end-to-end test`
