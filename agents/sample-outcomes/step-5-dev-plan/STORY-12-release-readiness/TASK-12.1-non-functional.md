# TASK-12.1 Full stack: check each non-functional requirement with a repeatable test or recorded evidence before release

[EPIC-1 Café point of sale](../index.md) › STORY-12 Release readiness › TASK-12.1

> As the development team, I want that the release to be checked against every non-functional requirement and definition-of-done item, with every quality gate green in CI and the environment configured, so that the owner gets a point of sale that does what was agreed.

- Requirement: none
- Use case: none · Endpoints: none
- Previous: [TASK-11.3](../STORY-11-daily-sales-report/TASK-11.3-tablet.md) · Next: [TASK-12.2](../STORY-12-release-readiness/TASK-12.2-definition-of-done.md)

## Sub-tasks

- [ ] [SUB-12.1.1](#sub-1211-check-nfr-001-touch-use-on-desktop-and-tablet) Check NFR-001 touch use on desktop and tablet
- [ ] [SUB-12.1.2](#sub-1212-check-nfr-002-behaviour-when-the-connection-is-lost) Check NFR-002 behaviour when the connection is lost
- [ ] [SUB-12.1.3](#sub-1213-check-nfr-003-exact-rupiah-amounts) Check NFR-003 exact rupiah amounts
- [ ] [SUB-12.1.4](#sub-1214-check-nfr-004-sizing-for-one-shop) Check NFR-004 sizing for one shop
- [ ] [SUB-12.1.5](#sub-1215-check-nfr-005-owner-only-access) Check NFR-005 owner-only access

---

## SUB-12.1.1 Check NFR-001 touch use on desktop and tablet

**What to do**

NFR-001: the till works in a web browser on a desktop or laptop and on a tablet, including by touch. Add `apps/web/e2e/touch-targets.spec.ts`, which visits the till, receipt, SKU list, categories and report screens on the desktop and iPad projects and asserts that every button, link and input is at least 44 × 44 CSS px and that no screen scrolls horizontally at 768 px portrait and 1024 px landscape (CONV-024). For the tablet app, run all Maestro flows in `apps/tablet/.maestro/` on an Android tablet emulator and an iPad simulator, and record the run in the checklist in `docs/release-checklist.md` with a link to its output.

- **Refs:** EPIC-1 › STORY-12 › TASK-12.1 · NFR-001, ADR-002, ADR-005, CONV-024
- **Where:** `apps/web/e2e/touch-targets.spec.ts`, `docs/release-checklist.md`
- **Done when:** the touch-target spec passes on both Playwright projects and the checklist links a green Maestro run on both platforms, and the build, lint and tests still pass
- **Blocked by:** [OI-10](../index.md#open-issues)
- **Commit:** `SUB-12.1.1: Check touch use on desktop and tablet (NFR-001)`

---

## SUB-12.1.2 Check NFR-002 behaviour when the connection is lost

**What to do**

NFR-002: an internet connection is required, and when it is lost the owner is told that the sale cannot be recorded. Add `apps/web/e2e/offline.spec.ts`. Ring up a sale, switch the browser context offline with `context.setOffline(true)`, press Pay with card, and expect Not recorded. Then go back online and expect the sale to be reloaded and still open before Pay is offered again (ADR-019). In a second case, abort the payment response after the server has committed it (Playwright `route.abort` on the response); the reloaded sale shows as paid and goes to the receipt, with no second payment sent. For the tablet, add a Jest test with TanStack Query's `onlineManager` set offline, showing Not recorded on the payment panel.

- **Refs:** EPIC-1 › STORY-12 › TASK-12.1 · NFR-002, ADR-019, CONV-019, CONV-021
- **Where:** `apps/web/e2e/offline.spec.ts`, `apps/tablet/src/features/till/`
- **Done when:** the offline spec passes on both projects and the tablet offline test passes, and the build, lint and tests still pass
- **Blocked by:** [OI-12](../index.md#open-issues)
- **Commit:** `SUB-12.1.2: Check lost-connection behaviour (NFR-002)`

---

## SUB-12.1.3 Check NFR-003 exact rupiah amounts

**What to do**

NFR-003, measure: the report totals equal the sum of the paid sale totals to the rupiah. Confirm the evidence that already exists and add the one missing property test. The reconciliation integration test of SUB-11.1.6 must be green in CI. Add `apps/api/test/sales/money.property.spec.ts`: for 1,000 generated cases with a price of 0-100,000,000, a quantity of 1-999 and a percentage of 0.01-100%, the line and sale amounts are safe integers, `total = subtotal − discount` holds, and the allocation shares add up to the sale discount (ADR-007, ADR-017). Generate cases with a seeded pseudo-random loop, so no new library is needed and the test is repeatable (CONV-014).

- **Refs:** EPIC-1 › STORY-12 › TASK-12.1 · NFR-003, ADR-007, ADR-017, CONV-002, CONV-014
- **Where:** `apps/api/test/sales/money.property.spec.ts`
- **Done when:** the property test passes and the SUB-11.1.6 reconciliation test is green in CI, and the build, lint and tests still pass
- **Commit:** `SUB-12.1.3: Check exact rupiah amounts (NFR-003)`

---

## SUB-12.1.4 Check NFR-004 sizing for one shop

**What to do**

NFR-004, measure: 1 shop, 1 till, 1 user at a time. The design relies on this: the sign-in throttler keeps its counts in memory (step 3 `@nestjs/throttler`), and there is no cache (ADR-015). Check that the hosting configuration runs exactly one API instance with autoscaling off, and one managed PostgreSQL. Record the setting, with a link to the platform's configuration page or file, in `docs/release-checklist.md`. If the platform's configuration lives in the repository, commit it with `instances: 1` in this sub-task.

- **Refs:** EPIC-1 › STORY-12 › TASK-12.1 · NFR-004, ADR-015, ADR-018
- **Where:** `docs/release-checklist.md`, the platform configuration file if it is kept in the repository
- **Done when:** the checklist shows one API instance with autoscaling off, with a link to the evidence, and the build, lint and tests still pass
- **Blocked by:** [OI-14](../index.md#open-issues)
- **Commit:** `SUB-12.1.4: Check sizing for one shop (NFR-004)`

---

## SUB-12.1.5 Check NFR-005 owner-only access

**What to do**

NFR-005: only the owner can use the till, change the catalogue and see the reports. Add `apps/api/test/session/route-protection.int-spec.ts`. It reads every route registered in the Nest application, so a new endpoint is covered automatically, and calls each one without a session, expecting 401 `unauthenticated`. The only exceptions are API-001, API-002 and the health route from SUB-1.5.5. It then calls each state-changing route with a valid cookie and a foreign `Origin`, expecting 403 `origin_rejected`, and the same request with a bearer token, which must not get 403. Also check that the session cookie is `HttpOnly; Secure; SameSite=Strict; Path=/api` when `NODE_ENV=production`.

- **Refs:** EPIC-1 › STORY-12 › TASK-12.1 · NFR-005, ADR-012, ADR-013, API-001, API-002, API-004
- **Where:** `apps/api/test/session/route-protection.int-spec.ts`
- **Done when:** the route protection spec passes and lists every registered route, and the build, lint and tests still pass
- **Blocked by:** [OI-11](../index.md#open-issues)
- **Commit:** `SUB-12.1.5: Check owner-only access (NFR-005)`
