# TASK-3.2 Frontend: location screen in the locations feature, then check the story end to end

[EPIC-1 Inventory management](../index.md) › STORY-3 Maintain locations › TASK-3.2

> As an inventory manager, I want that each location to be maintained and not to be deactivated while it still holds stock so that no stock drops out of the records.

- Requirement: REQ-002 Managers maintain locations
- Use case: USC-002 · Endpoints: API-003, API-010
- Previous: [TASK-3.1](../STORY-03-maintain-locations/TASK-3.1-backend.md) · Next: [TASK-4.1](../STORY-04-record-stock-in/TASK-4.1-backend.md)

## Sub-tasks

- [ ] [SUB-3.2.1](#sub-321-add-the-createlocation-and-updatelocation-calls-with-their-hooks) Add the createLocation and updateLocation calls, with their hooks
- [ ] [SUB-3.2.2](#sub-322-build-the-location-screen-create-rename-and-deactivate) Build the location screen: create, rename and deactivate
- [ ] [SUB-3.2.3](#sub-323-write-the-end-to-end-test-a-manager-creates-wh-1-and-deactivating-it-with-stock-is-refused) Write the end-to-end test: a manager creates WH-1, and deactivating it with stock is refused

---

## SUB-3.2.1 Add the createLocation and updateLocation calls, with their hooks

**What to do**

Add the createLocation and updateLocation calls, with their hooks. Put the typed calls in `apps/web/src/api-client/`, built on the client from SUB-1.6.2 and the DTOs from `packages/shared`, and put the TanStack Query hooks in `apps/web/src/features/locations/`. After a successful change, invalidate the stock and movement queries it affects, so screens show fresh numbers.

Test the hooks with a mocked API: one success, and one error with its typed code.

- **Refs:** EPIC-1 › STORY-3 › TASK-3.2 · USC-002, API-003, API-010
- **Where:** `apps/web/src/api-client/`, `apps/web/src/features/locations/`
- **Done when:** Hook tests with a mocked API pass, and the build, lint and tests still pass
- **Commit:** `SUB-3.2.1: Add the createLocation and updateLocation calls`

---

## SUB-3.2.2 Build the location screen: create, rename and deactivate

**What to do**

Build the location screen: create, rename and deactivate, in `apps/web/src/features/locations/`, using the hooks from the previous sub-task and components from `apps/web/src/ui/`. Follow the layout and messages of the prototype page `locations.html`. Show an error next to the field it concerns, using the codes from ErrorBody. Until OI-1 is resolved there is no endpoint to list SKUs or locations, so the pickers have no data; build the rest of the screen and leave the pickers behind a clearly marked placeholder, or wait for OI-1.

Write component tests with the hooks mocked: the empty form, a success, and each refusal the story's criteria describe. No business rules in the screen (CONV-005).

- **Refs:** EPIC-1 › STORY-3 › TASK-3.2 · USC-002, CONV-005
- **Where:** `apps/web/src/features/locations/`, prototype `step-4-deliverables/prototype/locations.html`
- **Done when:** Component tests pass, and the screen matches the prototype page, and the build, lint and tests still pass
- **Blocked by:** OI-1 (see [open issues](../index.md#open-issues))
- **Commit:** `SUB-3.2.2: Build the location screen`

---

## SUB-3.2.3 Write the end-to-end test: a manager creates WH-1, and deactivating it with stock is refused

**What to do**

Write the scenario in `e2e/locations.spec.ts` against the running apps with the development seed: a manager creates WH-1, and deactivating it with stock is refused. Cover ACC-004, ACC-005 through the screens, not by calling the API directly, and check the result on screen and in the stock or history view.

Blocked until an end-to-end tool is chosen (OI-5).

- **Refs:** EPIC-1 › STORY-3 › TASK-3.2 · USC-002, ACC-004, ACC-005
- **Where:** `e2e/locations.spec.ts`
- **Done when:** The test passes against the running apps, and the build, lint and tests still pass
- **Blocked by:** OI-2, OI-5 (see [open issues](../index.md#open-issues))
- **Commit:** `SUB-3.2.3: Write the end-to-end test`
