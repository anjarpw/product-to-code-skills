# TASK-8.2 Frontend: stock and history screens in the stock feature, then check the story end to end

[EPIC-1 Inventory management](../index.md) › STORY-8 See stock and history › TASK-8.2

> As a warehouse staff member, inventory manager or auditor, I want that stock on hand and movement history to be visible per SKU and location at any time so that I know what is available and who moved it.

- Requirement: REQ-007 See stock and history
- Use case: USC-007 · Endpoints: API-008, API-009
- Previous: [TASK-8.1](../STORY-08-see-stock-and-history/TASK-8.1-backend.md) · Next: [TASK-9.1](../STORY-09-movements-are-permanent/TASK-9.1-backend.md)

## Sub-tasks

- [ ] [SUB-8.2.1](#sub-821-add-the-liststocklevels-and-listmovements-calls-with-infinite-query-hooks) Add the listStockLevels and listMovements calls, with infinite query hooks
- [ ] [SUB-8.2.2](#sub-822-build-the-stock-screen-on-hand-per-location-and-the-total-for-a-sku) Build the stock screen: on hand per location and the total for a SKU
- [ ] [SUB-8.2.3](#sub-823-build-the-history-screen-filter-by-sku-location-and-dates) Build the history screen: filter by SKU, location and dates
- [ ] [SUB-8.2.4](#sub-824-write-the-end-to-end-test-a-user-looks-up-a-100-across-three-locations-then-filters-its-history) Write the end-to-end test: a user looks up A-100 across three locations, then filters its history

---

## SUB-8.2.1 Add the listStockLevels and listMovements calls, with infinite query hooks

**What to do**

Add the listStockLevels and listMovements calls, with infinite query hooks. Put the typed calls in `apps/web/src/api-client/`, built on the client from SUB-1.6.2 and the DTOs from `packages/shared`, and put the TanStack Query hooks in `apps/web/src/features/stock/`. After a successful change, invalidate the stock and movement queries it affects, so screens show fresh numbers.

Test the hooks with a mocked API: one success, and one error with its typed code.

- **Refs:** EPIC-1 › STORY-8 › TASK-8.2 · USC-007, API-008, API-009
- **Where:** `apps/web/src/api-client/`, `apps/web/src/features/stock/`
- **Done when:** Hook tests with a mocked API pass, and the build, lint and tests still pass
- **Commit:** `SUB-8.2.1: Add the listStockLevels and listMovements calls`

---

## SUB-8.2.2 Build the stock screen: on hand per location and the total for a SKU

**What to do**

Build the stock screen: on hand per location and the total for a SKU, in `apps/web/src/features/stock/`, using the hooks from the previous sub-task and components from `apps/web/src/ui/`. Follow the layout and messages of the prototype page `index.html`. Show an error next to the field it concerns, using the codes from ErrorBody.

Write component tests with the hooks mocked: the empty form, a success, and each refusal the story's criteria describe. No business rules in the screen (CONV-005).

- **Refs:** EPIC-1 › STORY-8 › TASK-8.2 · USC-007, CONV-005
- **Where:** `apps/web/src/features/stock/`, prototype `step-4-deliverables/prototype/index.html`
- **Done when:** Component tests pass, and the screen matches the prototype page, and the build, lint and tests still pass
- **Commit:** `SUB-8.2.2: Build the stock screen`

---

## SUB-8.2.3 Build the history screen: filter by SKU, location and dates

**What to do**

Build the history screen: filter by SKU, location and dates, in `apps/web/src/features/stock/`, using the hooks from the previous sub-task and components from `apps/web/src/ui/`. Follow the layout and messages of the prototype page `history.html`. Show an error next to the field it concerns, using the codes from ErrorBody.

Write component tests with the hooks mocked: the empty form, a success, and each refusal the story's criteria describe. No business rules in the screen (CONV-005).

- **Refs:** EPIC-1 › STORY-8 › TASK-8.2 · USC-007, CONV-005
- **Where:** `apps/web/src/features/stock/`, prototype `step-4-deliverables/prototype/history.html`
- **Done when:** Component tests pass, and the screen matches the prototype page, and the build, lint and tests still pass
- **Commit:** `SUB-8.2.3: Build the history screen`

---

## SUB-8.2.4 Write the end-to-end test: a user looks up A-100 across three locations, then filters its history

**What to do**

Write the scenario in `e2e/stock.spec.ts` against the running apps with the development seed: a user looks up A-100 across three locations, then filters its history. Cover ACC-018, ACC-019 through the screens, not by calling the API directly, and check the result on screen and in the stock or history view.

Blocked until an end-to-end tool is chosen (OI-5).

- **Refs:** EPIC-1 › STORY-8 › TASK-8.2 · USC-007, ACC-018, ACC-019
- **Where:** `e2e/stock.spec.ts`
- **Done when:** The test passes against the running apps, and the build, lint and tests still pass
- **Blocked by:** OI-5 (see [open issues](../index.md#open-issues))
- **Commit:** `SUB-8.2.4: Write the end-to-end test`
