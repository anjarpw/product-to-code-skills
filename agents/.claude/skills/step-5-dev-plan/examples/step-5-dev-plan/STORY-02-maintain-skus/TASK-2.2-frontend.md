# TASK-2.2 Frontend: SKU screen in the skus feature, then check the story end to end

[EPIC-1 Inventory management](../index.md) › STORY-2 Maintain SKUs › TASK-2.2

> As an inventory manager, I want that the product list to be maintained with a unique code per SKU, including which SKUs can still be moved, so that stock is recorded against the right products.

- Requirement: REQ-001 Managers maintain SKUs
- Use case: USC-001 · Endpoints: API-001, API-002
- Previous: [TASK-2.1](../STORY-02-maintain-skus/TASK-2.1-backend.md) · Next: [TASK-3.1](../STORY-03-maintain-locations/TASK-3.1-backend.md)

## Sub-tasks

- [ ] [SUB-2.2.1](#sub-221-add-the-createsku-and-updatesku-calls-with-usecreatesku-and-useupdatesku-hooks) Add the createSku and updateSku calls, with useCreateSku and useUpdateSku hooks
- [ ] [SUB-2.2.2](#sub-222-build-the-sku-screen-create-rename-and-deactivate) Build the SKU screen: create, rename and deactivate
- [ ] [SUB-2.2.3](#sub-223-write-the-end-to-end-test-a-manager-creates-sku-a-100-and-a-second-a-100-is-refused) Write the end-to-end test: a manager creates SKU A-100, and a second A-100 is refused

---

## SUB-2.2.1 Add the createSku and updateSku calls, with useCreateSku and useUpdateSku hooks

**What to do**

Add the createSku and updateSku calls, with useCreateSku and useUpdateSku hooks. Put the typed calls in `apps/web/src/api-client/`, built on the client from SUB-1.6.2 and the DTOs from `packages/shared`, and put the TanStack Query hooks in `apps/web/src/features/skus/`. After a successful change, invalidate the stock and movement queries it affects, so screens show fresh numbers.

Test the hooks with a mocked API: one success, and one error with its typed code.

- **Refs:** EPIC-1 › STORY-2 › TASK-2.2 · USC-001, API-001, API-002
- **Where:** `apps/web/src/api-client/`, `apps/web/src/features/skus/`
- **Done when:** Hook tests with a mocked API pass, and the build, lint and tests still pass
- **Commit:** `SUB-2.2.1: Add the createSku and updateSku calls`

---

## SUB-2.2.2 Build the SKU screen: create, rename and deactivate

**What to do**

Build the SKU screen: create, rename and deactivate, in `apps/web/src/features/skus/`, using the hooks from the previous sub-task and components from `apps/web/src/ui/`. Follow the layout and messages of the prototype page `skus.html`. Show an error next to the field it concerns, using the codes from ErrorBody. Until OI-1 is resolved there is no endpoint to list SKUs or locations, so the pickers have no data; build the rest of the screen and leave the pickers behind a clearly marked placeholder, or wait for OI-1.

Write component tests with the hooks mocked: the empty form, a success, and each refusal the story's criteria describe. No business rules in the screen (CONV-005).

- **Refs:** EPIC-1 › STORY-2 › TASK-2.2 · USC-001, CONV-005
- **Where:** `apps/web/src/features/skus/`, prototype `step-4-deliverables/prototype/skus.html`
- **Done when:** Component tests pass, and the screen matches the prototype page, and the build, lint and tests still pass
- **Blocked by:** OI-1 (see [open issues](../index.md#open-issues))
- **Commit:** `SUB-2.2.2: Build the SKU screen`

---

## SUB-2.2.3 Write the end-to-end test: a manager creates SKU A-100, and a second A-100 is refused

**What to do**

Write the scenario in `e2e/skus.spec.ts` against the running apps with the development seed: a manager creates SKU A-100, and a second A-100 is refused. Cover ACC-001, ACC-002 through the screens, not by calling the API directly, and check the result on screen and in the stock or history view.

Blocked until an end-to-end tool is chosen (OI-5).

- **Refs:** EPIC-1 › STORY-2 › TASK-2.2 · USC-001, ACC-001, ACC-002
- **Where:** `e2e/skus.spec.ts`
- **Done when:** The test passes against the running apps, and the build, lint and tests still pass
- **Blocked by:** OI-5 (see [open issues](../index.md#open-issues))
- **Commit:** `SUB-2.2.3: Write the end-to-end test`
