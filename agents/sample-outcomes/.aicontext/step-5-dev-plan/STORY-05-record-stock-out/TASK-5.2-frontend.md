# TASK-5.2 Frontend: issue form that shows the available quantity when refused, then check the story end to end

[EPIC-1 Inventory management](../index.md) › STORY-5 Record stock out › TASK-5.2

> As a warehouse staff member, I avoid that a stock level to be below zero when stock is issued, even at the same moment by several people, so that stock is never promised when it is not there.

- Requirement: REQ-004 Record stock out
- Use case: USC-004 · Endpoints: API-005
- Previous: [TASK-5.1](../STORY-05-record-stock-out/TASK-5.1-backend.md) · Next: [TASK-6.1](../STORY-06-transfer-between-locations/TASK-6.1-backend.md)

## Sub-tasks

- [ ] [SUB-5.2.1](#sub-521-add-the-recordissue-call-with-the-idempotency-key-and-the-userecordissue-hook) Add the recordIssue call with the Idempotency-Key, and the useRecordIssue hook
- [ ] [SUB-5.2.2](#sub-522-build-the-issue-screen-showing-the-available-quantity-when-refused) Build the issue screen, showing the available quantity when refused
- [ ] [SUB-5.2.3](#sub-523-write-the-end-to-end-test-staff-issue-30-of-140-issuing-11-of-10-is-refused-with-10-available) Write the end-to-end test: staff issue 30 of 140; issuing 11 of 10 is refused with 10 available

---

## SUB-5.2.1 Add the recordIssue call with the Idempotency-Key, and the useRecordIssue hook

**What to do**

Add the recordIssue call with the Idempotency-Key, and the useRecordIssue hook. Put the typed calls in `apps/web/src/api-client/`, built on the client from SUB-1.6.2 and the DTOs from `packages/shared`, and put the TanStack Query hooks in `apps/web/src/features/movements/`. After a successful change, invalidate the stock and movement queries it affects, so screens show fresh numbers.

Test the hooks with a mocked API: one success, and one error with its typed code.

- **Refs:** EPIC-1 › STORY-5 › TASK-5.2 · USC-004, API-005
- **Where:** `apps/web/src/api-client/`, `apps/web/src/features/movements/`
- **Done when:** Hook tests with a mocked API pass, and the build, lint and tests still pass
- **Commit:** `SUB-5.2.1: Add the recordIssue call`

---

## SUB-5.2.2 Build the issue screen, showing the available quantity when refused

**What to do**

Build the issue screen, showing the available quantity when refused, in `apps/web/src/features/movements/`, using the hooks from the previous sub-task and components from `apps/web/src/ui/`. Follow the layout and messages of the prototype page `issue.html`. Show an error next to the field it concerns, using the codes from ErrorBody. Until OI-1 is resolved there is no endpoint to list SKUs or locations, so the pickers have no data; build the rest of the screen and leave the pickers behind a clearly marked placeholder, or wait for OI-1.

Write component tests with the hooks mocked: the empty form, a success, and each refusal the story's criteria describe. No business rules in the screen (CONV-005).

- **Refs:** EPIC-1 › STORY-5 › TASK-5.2 · USC-004, CONV-005
- **Where:** `apps/web/src/features/movements/`, prototype `step-4-deliverables/prototype/issue.html`
- **Done when:** Component tests pass, and the screen matches the prototype page, and the build, lint and tests still pass
- **Blocked by:** OI-1 (see [open issues](../index.md#open-issues))
- **Commit:** `SUB-5.2.2: Build the issue screen`

---

## SUB-5.2.3 Write the end-to-end test: staff issue 30 of 140; issuing 11 of 10 is refused with 10 available

**What to do**

Write the scenario in `e2e/movements.spec.ts` against the running apps with the development seed: staff issue 30 of 140; issuing 11 of 10 is refused with 10 available. Cover ACC-009, ACC-010 through the screens, not by calling the API directly, and check the result on screen and in the stock or history view.

Blocked until an end-to-end tool is chosen (OI-5).

- **Refs:** EPIC-1 › STORY-5 › TASK-5.2 · USC-004, ACC-009, ACC-010
- **Where:** `e2e/movements.spec.ts`
- **Done when:** The test passes against the running apps, and the build, lint and tests still pass
- **Blocked by:** OI-5 (see [open issues](../index.md#open-issues))
- **Commit:** `SUB-5.2.3: Write the end-to-end test`
