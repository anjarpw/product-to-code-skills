# TASK-6.2 Frontend: transfer form in the movements feature, then check the story end to end

[EPIC-1 Inventory management](../index.md) › STORY-6 Transfer between locations › TASK-6.2

> As a warehouse staff member, I expect that a transfer not to be applied to only one location when stock moves between two different locations so that counts do not drift.

- Requirement: REQ-005 Transfer between locations
- Use case: USC-005 · Endpoints: API-006
- Previous: [TASK-6.1](../STORY-06-transfer-between-locations/TASK-6.1-backend.md) · Next: [TASK-7.1](../STORY-07-adjust-after-a-physical-count/TASK-7.1-backend.md)

## Sub-tasks

- [ ] [SUB-6.2.1](#sub-621-add-the-recordtransfer-call-with-the-idempotency-key-and-the-userecordtransfer-hook) Add the recordTransfer call with the Idempotency-Key, and the useRecordTransfer hook
- [ ] [SUB-6.2.2](#sub-622-build-the-transfer-screen-sku-from-to-and-quantity) Build the transfer screen: SKU, from, to and quantity
- [ ] [SUB-6.2.3](#sub-623-write-the-end-to-end-test-staff-transfer-20-from-wh-1-to-wh-2-leaving-30-and-20) Write the end-to-end test: staff transfer 20 from WH-1 to WH-2, leaving 30 and 20

---

## SUB-6.2.1 Add the recordTransfer call with the Idempotency-Key, and the useRecordTransfer hook

**What to do**

Add the recordTransfer call with the Idempotency-Key, and the useRecordTransfer hook. Put the typed calls in `apps/web/src/api-client/`, built on the client from SUB-1.6.2 and the DTOs from `packages/shared`, and put the TanStack Query hooks in `apps/web/src/features/movements/`. After a successful change, invalidate the stock and movement queries it affects, so screens show fresh numbers.

Test the hooks with a mocked API: one success, and one error with its typed code.

- **Refs:** EPIC-1 › STORY-6 › TASK-6.2 · USC-005, API-006
- **Where:** `apps/web/src/api-client/`, `apps/web/src/features/movements/`
- **Done when:** Hook tests with a mocked API pass, and the build, lint and tests still pass
- **Commit:** `SUB-6.2.1: Add the recordTransfer call`

---

## SUB-6.2.2 Build the transfer screen: SKU, from, to and quantity

**What to do**

Build the transfer screen: SKU, from, to and quantity, in `apps/web/src/features/movements/`, using the hooks from the previous sub-task and components from `apps/web/src/ui/`. Follow the layout and messages of the prototype page `transfer.html`. Show an error next to the field it concerns, using the codes from ErrorBody. Until OI-1 is resolved there is no endpoint to list SKUs or locations, so the pickers have no data; build the rest of the screen and leave the pickers behind a clearly marked placeholder, or wait for OI-1.

Write component tests with the hooks mocked: the empty form, a success, and each refusal the story's criteria describe. No business rules in the screen (CONV-005).

- **Refs:** EPIC-1 › STORY-6 › TASK-6.2 · USC-005, CONV-005
- **Where:** `apps/web/src/features/movements/`, prototype `step-4-deliverables/prototype/transfer.html`
- **Done when:** Component tests pass, and the screen matches the prototype page, and the build, lint and tests still pass
- **Blocked by:** OI-1 (see [open issues](../index.md#open-issues))
- **Commit:** `SUB-6.2.2: Build the transfer screen`

---

## SUB-6.2.3 Write the end-to-end test: staff transfer 20 from WH-1 to WH-2, leaving 30 and 20

**What to do**

Write the scenario in `e2e/movements.spec.ts` against the running apps with the development seed: staff transfer 20 from WH-1 to WH-2, leaving 30 and 20. Cover ACC-012 through the screens, not by calling the API directly, and check the result on screen and in the stock or history view.

Blocked until an end-to-end tool is chosen (OI-5).

- **Refs:** EPIC-1 › STORY-6 › TASK-6.2 · USC-005, ACC-012
- **Where:** `e2e/movements.spec.ts`
- **Done when:** The test passes against the running apps, and the build, lint and tests still pass
- **Blocked by:** OI-5 (see [open issues](../index.md#open-issues))
- **Commit:** `SUB-6.2.3: Write the end-to-end test`
