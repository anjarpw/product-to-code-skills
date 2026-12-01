# TASK-7.2 Frontend: adjustment form with a required reason, then check the story end to end

[EPIC-1 Inventory management](../index.md) › STORY-7 Adjust after a physical count › TASK-7.2

> As an inventory manager, I want that a stock level to be corrected to the counted quantity, with a reason, after a physical count so that the records match reality and every difference is explained.

- Requirement: REQ-006 Adjust after a physical count
- Use case: USC-006 · Endpoints: API-007
- Previous: [TASK-7.1](../STORY-07-adjust-after-a-physical-count/TASK-7.1-backend.md) · Next: [TASK-8.1](../STORY-08-see-stock-and-history/TASK-8.1-backend.md)

## Sub-tasks

- [ ] [SUB-7.2.1](#sub-721-add-the-recordadjustment-call-with-the-idempotency-key-and-the-userecordadjustment-hook) Add the recordAdjustment call with the Idempotency-Key, and the useRecordAdjustment hook
- [ ] [SUB-7.2.2](#sub-722-build-the-adjust-screen-counted-quantity-and-a-required-reason) Build the adjust screen: counted quantity and a required reason
- [ ] [SUB-7.2.3](#sub-723-write-the-end-to-end-test-a-manager-counts-95-of-100-with-reason-damaged-on-hand-is-95-and-the-adjustment-is--5) Write the end-to-end test: a manager counts 95 of 100 with reason "damaged"; on hand is 95 and the adjustment is -5

---

## SUB-7.2.1 Add the recordAdjustment call with the Idempotency-Key, and the useRecordAdjustment hook

**What to do**

Add the recordAdjustment call with the Idempotency-Key, and the useRecordAdjustment hook. Put the typed calls in `apps/web/src/api-client/`, built on the client from SUB-1.6.2 and the DTOs from `packages/shared`, and put the TanStack Query hooks in `apps/web/src/features/movements/`. After a successful change, invalidate the stock and movement queries it affects, so screens show fresh numbers.

Test the hooks with a mocked API: one success, and one error with its typed code.

- **Refs:** EPIC-1 › STORY-7 › TASK-7.2 · USC-006, API-007
- **Where:** `apps/web/src/api-client/`, `apps/web/src/features/movements/`
- **Done when:** Hook tests with a mocked API pass, and the build, lint and tests still pass
- **Commit:** `SUB-7.2.1: Add the recordAdjustment call`

---

## SUB-7.2.2 Build the adjust screen: counted quantity and a required reason

**What to do**

Build the adjust screen: counted quantity and a required reason, in `apps/web/src/features/movements/`, using the hooks from the previous sub-task and components from `apps/web/src/ui/`. Follow the layout and messages of the prototype page `adjust.html`. Show an error next to the field it concerns, using the codes from ErrorBody. Until OI-1 is resolved there is no endpoint to list SKUs or locations, so the pickers have no data; build the rest of the screen and leave the pickers behind a clearly marked placeholder, or wait for OI-1.

Write component tests with the hooks mocked: the empty form, a success, and each refusal the story's criteria describe. No business rules in the screen (CONV-005).

- **Refs:** EPIC-1 › STORY-7 › TASK-7.2 · USC-006, CONV-005
- **Where:** `apps/web/src/features/movements/`, prototype `step-4-deliverables/prototype/adjust.html`
- **Done when:** Component tests pass, and the screen matches the prototype page, and the build, lint and tests still pass
- **Blocked by:** OI-1 (see [open issues](../index.md#open-issues))
- **Commit:** `SUB-7.2.2: Build the adjust screen`

---

## SUB-7.2.3 Write the end-to-end test: a manager counts 95 of 100 with reason "damaged"; on hand is 95 and the adjustment is -5

**What to do**

Write the scenario in `e2e/movements.spec.ts` against the running apps with the development seed: a manager counts 95 of 100 with reason "damaged"; on hand is 95 and the adjustment is -5. Cover ACC-015 through the screens, not by calling the API directly, and check the result on screen and in the stock or history view.

Blocked until an end-to-end tool is chosen (OI-5).

- **Refs:** EPIC-1 › STORY-7 › TASK-7.2 · USC-006, ACC-015
- **Where:** `e2e/movements.spec.ts`
- **Done when:** The test passes against the running apps, and the build, lint and tests still pass
- **Blocked by:** OI-5 (see [open issues](../index.md#open-issues))
- **Commit:** `SUB-7.2.3: Write the end-to-end test`
