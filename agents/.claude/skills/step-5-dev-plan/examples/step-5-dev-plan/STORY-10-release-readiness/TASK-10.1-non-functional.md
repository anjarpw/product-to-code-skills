# TASK-10.1 Check each non-functional requirement with a test that measures it

[EPIC-1 Inventory management](../index.md) › STORY-10 Release readiness › TASK-10.1

> As the product owner, I expect that every non-functional requirement and the definition of done to be checked in CI before release so that the release is safe to ship.

- Requirement: none
- Use case: none · Endpoints: none
- Previous: [TASK-9.2](../STORY-09-movements-are-permanent/TASK-9.2-frontend.md) · Next: [TASK-10.2](../STORY-10-release-readiness/TASK-10.2-definition-of-done.md)

## Sub-tasks

- [ ] [SUB-10.1.1](#sub-1011-check-nfr-001-run-the-concurrent-issue-test-with-20-parallel-requests-on-one-sku) Check NFR-001: run the concurrent issue test with 20 parallel requests on one SKU
- [ ] [SUB-10.1.2](#sub-1012-check-nfr-002-every-movement-records-who-and-when) Check NFR-002: every movement records who and when
- [ ] [SUB-10.1.3](#sub-1013-check-nfr-003-load-20-locations-and-50000-skus-and-page-through-stock-and-history) Check NFR-003: load 20 locations and 50,000 SKUs, and page through stock and history
- [ ] [SUB-10.1.4](#sub-1014-check-nfr-004-drop-the-response-of-a-movement-request-and-retry-it) Check NFR-004: drop the response of a movement request and retry it
- [ ] [SUB-10.1.5](#sub-1015-check-nfr-005-measure-the-stock-lookup-time-on-the-nfr-003-data-set) Check NFR-005: measure the stock lookup time on the NFR-003 data set

---

## SUB-10.1.1 Check NFR-001: run the concurrent issue test with 20 parallel requests on one SKU

**What to do**

Extend the concurrent issue test from SUB-5.1.5 to send 20 issue requests at once for one SKU and location, with more requested in total than is on hand. Afterwards on hand must be zero or more, every successful issue must have its movement, and the refused requests must account for the shortfall (NFR-001). Run it several times in CI to catch timing-dependent failures.

- **Refs:** EPIC-1 › STORY-10 › TASK-10.1 · NFR-001, ACC-011, ADR-003
- **Where:** `apps/api/test/integration/`
- **Done when:** On hand is never negative and refused issues equal the shortfall, and the build, lint and tests still pass
- **Commit:** `SUB-10.1.1: Check NFR-001`

---

## SUB-10.1.2 Check NFR-002: every movement records who and when

**What to do**

Add an integration test that records one movement of each type and checks that every one has recorded_by and recorded_at set and that they cannot be changed (NFR-002). Most of this follows from earlier tasks; this sub-task makes the requirement explicit in one place.

- **Refs:** EPIC-1 › STORY-10 › TASK-10.1 · NFR-002, stock_movements
- **Where:** `apps/api/test/integration/`
- **Done when:** A test fails if recorded_by or recorded_at is ever null, and the build, lint and tests still pass
- **Commit:** `SUB-10.1.2: Check NFR-002`

---

## SUB-10.1.3 Check NFR-003: load 20 locations and 50,000 SKUs, and page through stock and history

**What to do**

Write a data generator that loads 20 locations and 50,000 SKUs with stock and movements, the size in NFR-003. Then page through `GET /api/stock-levels` and `GET /api/movements` with the default limit and with the maximum, 200. Every page must respect the limit and return a working `nextCursor` until the end.

Keep the generator out of the normal test run: start it with a separate script.

- **Refs:** EPIC-1 › STORY-10 › TASK-10.1 · NFR-003
- **Where:** `apps/api/test/integration/volume.test.ts`
- **Done when:** Every page returns within the default and maximum limits, and the build, lint and tests still pass
- **Commit:** `SUB-10.1.3: Check NFR-003`

---

## SUB-10.1.4 Check NFR-004: drop the response of a movement request and retry it

**What to do**

Write an end-to-end test that simulates the warehouse Wi-Fi in NFR-004: send a movement request, drop the response, and retry with the same Idempotency-Key. The retry must return the first result, and exactly one movement must be recorded. Blocked until an end-to-end tool is chosen (OI-5).

- **Refs:** EPIC-1 › STORY-10 › TASK-10.1 · NFR-004, ADR-007
- **Where:** `e2e/retry.spec.ts`
- **Done when:** The retry returns the first result and one movement is recorded, and the build, lint and tests still pass
- **Blocked by:** OI-5 (see [open issues](../index.md#open-issues))
- **Commit:** `SUB-10.1.4: Check NFR-004`

---

## SUB-10.1.5 Check NFR-005: measure the stock lookup time on the NFR-003 data set

**What to do**

On the NFR-003 data set, measure how long a stock lookup for one SKU across all locations takes, and record the median and the 95th percentile. NFR-005 says only "quick", and QRQ-003 asks for a target, so this sub-task records the numbers and waits for that target (OI-6) before it can pass or fail.

- **Refs:** EPIC-1 › STORY-10 › TASK-10.1 · NFR-005, QRQ-003
- **Where:** `apps/api/test/integration/volume.test.ts`
- **Done when:** The time is recorded and compared with the agreed target, and the build, lint and tests still pass
- **Blocked by:** OI-6 (see [open issues](../index.md#open-issues))
- **Commit:** `SUB-10.1.5: Check NFR-005`
