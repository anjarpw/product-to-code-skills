# TASK-4.2 Frontend: receive form in the movements feature, sending an idempotency key, then check the story end to end

[EPIC-1 Inventory management](../index.md) › STORY-4 Record stock in › TASK-4.2

> As a warehouse staff member, I want that a stock level to be increased when a positive quantity is received at my assigned location so that the quantity on hand matches what is physically there.

- Requirement: REQ-003 Record stock in
- Use case: USC-003 · Endpoints: API-004
- Previous: [TASK-4.1](../STORY-04-record-stock-in/TASK-4.1-backend.md) · Next: [TASK-5.1](../STORY-05-record-stock-out/TASK-5.1-backend.md)

## Sub-tasks

- [ ] [SUB-4.2.1](#sub-421-add-the-recordreceipt-call-with-the-idempotency-key-and-the-userecordreceipt-hook) Add the recordReceipt call with the Idempotency-Key, and the useRecordReceipt hook
- [ ] [SUB-4.2.2](#sub-422-build-the-receive-screen-sku-location-quantity-and-delivery-note) Build the receive screen: SKU, location, quantity and delivery note
- [ ] [SUB-4.2.3](#sub-423-write-the-end-to-end-test-staff-receive-100-units-of-a-100-at-wh-1-with-dn-7-and-on-hand-goes-from-40-to-140) Write the end-to-end test: staff receive 100 units of A-100 at WH-1 with DN-7, and on hand goes from 40 to 140

---

## SUB-4.2.1 Add the recordReceipt call with the Idempotency-Key, and the useRecordReceipt hook

**What to do**

Add the recordReceipt call with the Idempotency-Key, and the useRecordReceipt hook. Put the typed calls in `apps/web/src/api-client/`, built on the client from SUB-1.6.2 and the DTOs from `packages/shared`, and put the TanStack Query hooks in `apps/web/src/features/movements/`. After a successful change, invalidate the stock and movement queries it affects, so screens show fresh numbers.

Test the hooks with a mocked API: one success, and one error with its typed code.

- **Refs:** EPIC-1 › STORY-4 › TASK-4.2 · USC-003, API-004
- **Where:** `apps/web/src/api-client/`, `apps/web/src/features/movements/`
- **Done when:** Hook tests with a mocked API pass, and the build, lint and tests still pass
- **Commit:** `SUB-4.2.1: Add the recordReceipt call`

---

## SUB-4.2.2 Build the receive screen: SKU, location, quantity and delivery note

**What to do**

Build the receive screen: SKU, location, quantity and delivery note, in `apps/web/src/features/movements/`, using the hooks from the previous sub-task and components from `apps/web/src/ui/`. Follow the layout and messages of the prototype page `receive.html`. Show an error next to the field it concerns, using the codes from ErrorBody. Until OI-1 is resolved there is no endpoint to list SKUs or locations, so the pickers have no data; build the rest of the screen and leave the pickers behind a clearly marked placeholder, or wait for OI-1.

Write component tests with the hooks mocked: the empty form, a success, and each refusal the story's criteria describe. No business rules in the screen (CONV-005).

- **Refs:** EPIC-1 › STORY-4 › TASK-4.2 · USC-003, CONV-005
- **Where:** `apps/web/src/features/movements/`, prototype `step-4-deliverables/prototype/receive.html`
- **Done when:** Component tests pass, and the screen matches the prototype page, and the build, lint and tests still pass
- **Blocked by:** OI-1 (see [open issues](../index.md#open-issues))
- **Commit:** `SUB-4.2.2: Build the receive screen`

---

## SUB-4.2.3 Write the end-to-end test: staff receive 100 units of A-100 at WH-1 with DN-7, and on hand goes from 40 to 140

**What to do**

Write the scenario in `e2e/movements.spec.ts` against the running apps with the development seed: staff receive 100 units of A-100 at WH-1 with DN-7, and on hand goes from 40 to 140. Cover ACC-006 through the screens, not by calling the API directly, and check the result on screen and in the stock or history view.

Blocked until an end-to-end tool is chosen (OI-5).

- **Refs:** EPIC-1 › STORY-4 › TASK-4.2 · USC-003, ACC-006
- **Where:** `e2e/movements.spec.ts`
- **Done when:** The test passes against the running apps, and the build, lint and tests still pass
- **Blocked by:** OI-5 (see [open issues](../index.md#open-issues))
- **Commit:** `SUB-4.2.3: Write the end-to-end test`
