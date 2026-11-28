# TASK-1.5 Backend: sign-in, actor guard, error mapping, idempotency and logging

[EPIC-1 Inventory management](../index.md) › STORY-1 Setup › TASK-1.5

> As the development team, I want that the repository to be scaffolded with its domain model, contracts, database and sign-in in place, with every gate green, so that each story can be built test first, from the inside out.

- Requirement: none
- Use case: none · Endpoints: none
- Previous: [TASK-1.4](../STORY-01-setup/TASK-1.4-database.md) · Next: [TASK-1.6](../STORY-01-setup/TASK-1.6-frontend-shell.md)

## Sub-tasks

- [ ] [SUB-1.5.1](#sub-151-implement-openid-connect-sign-in-with-pkce-creating-the-httponly-session-cookie) Implement OpenID Connect sign-in with PKCE, creating the httpOnly session cookie
- [ ] [SUB-1.5.2](#sub-152-add-the-actor-guard-resolve-the-user-role-and-assigned-locations-from-the-session-answer-401-unauthenticated-without-one) Add the actor guard: resolve the user, role and assigned locations from the session; answer 401 unauthenticated without one
- [ ] [SUB-1.5.3](#sub-153-add-error-mapping-each-domain-error-to-its-status-in-the-api-contract-validation-errors-to-422-every-error-as-errorbody) Add error mapping: each domain error to its status in the API contract, validation errors to 422, every error as ErrorBody
- [ ] [SUB-1.5.4](#sub-154-add-the-idempotency-check-require-the-idempotency-key-header-on-movement-requests-and-return-the-first-result-for-a-repeated-key) Add the idempotency check: require the Idempotency-Key header on movement requests and return the first result for a repeated key
- [ ] [SUB-1.5.5](#sub-155-add-structured-logs-with-request-id-and-user-id-without-tokens) Add structured logs with request ID and user ID, without tokens
- [ ] [SUB-1.5.6](#sub-156-add-metrics-count-of-refused-issues-and-lock-wait-time) Add metrics: count of refused issues and lock wait time

---

## SUB-1.5.1 Implement OpenID Connect sign-in with PKCE, creating the httpOnly session cookie

**What to do**

Implement sign-in with the company identity provider using openid-client: the authorization code flow with PKCE (ADR-005). After the callback, find or create the user by identity provider subject, and set the httpOnly, Secure, SameSite=Lax cookie named `session`, signed with SESSION_SECRET.

Step 2 lists no sign-in, callback or sign-out routes (OI-3), so agree on the paths before building. This sub-task is blocked until then.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.5 · ADR-005
- **Where:** `apps/api/src/infrastructure/auth/`, `apps/api/src/adapters/http/auth.controller.ts`
- **Done when:** Signing in with the test identity provider sets the `session` cookie, and the build, lint and tests still pass
- **Blocked by:** OI-3, OI-4 (see [open issues](../index.md#open-issues))
- **Commit:** `SUB-1.5.1: Implement OpenID Connect sign-in with PKCE`

---

## SUB-1.5.2 Add the actor guard: resolve the user, role and assigned locations from the session; answer 401 unauthenticated without one

**What to do**

Add a NestJS guard in `apps/api/src/adapters/http/actor.guard.ts` that reads the `session` cookie, loads the user with role and assigned locations through UserRepository, and passes an `Actor` to the controller. Without a valid session, it answers 401 with the error code `unauthenticated`. The guard checks only who the user is; role and location checks stay in the use cases.

Add an HTTP test per endpoint that a request without a session gets 401.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.5 · ENT-005
- **Where:** `apps/api/src/adapters/http/actor.guard.ts`
- **Done when:** HTTP test: every endpoint answers 401 without a session, and the build, lint and tests still pass
- **Commit:** `SUB-1.5.2: Add the actor guard`

---

## SUB-1.5.3 Add error mapping: each domain error to its status in the API contract, validation errors to 422, every error as ErrorBody

**What to do**

Add an exception filter in `apps/api/src/adapters/http/error-filter.ts` that turns each domain error into the status and code the API contract gives it: mostly 409, with NotAssigned and Forbidden as 403, the not-found errors as 404, and SameLocation and ReasonRequired as 422. Schema validation failures become 422 `validation_failed`, with a FieldError per field. Every body has the ErrorBody shape (CONV-004).

Unknown errors become 500 with no internal detail in the body. Add HTTP tests for one domain error, one validation error and one unknown error.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.5 · CONV-004, ErrorBody, FieldError
- **Where:** `apps/api/src/adapters/http/error-filter.ts`
- **Done when:** HTTP tests for one domain error and one validation error return the documented body, and the build, lint and tests still pass
- **Commit:** `SUB-1.5.3: Add error mapping`

---

## SUB-1.5.4 Add the idempotency check: require the Idempotency-Key header on movement requests and return the first result for a repeated key

**What to do**

Add an interceptor for the movement endpoints (receipts, issues, transfers and adjustments) that requires the `Idempotency-Key` header and answers 422 `validation_failed` without it. Then look up the key through MovementRepository: when a movement with that key and type exists, return the first result instead of running the use case again (ADR-007).

Test it with a fake repository: the same key twice returns the same body and records one movement. The two movements of a transfer share one key, which works because the key is unique per movement type.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.5 · ADR-007
- **Where:** `apps/api/src/adapters/http/idempotency.ts`
- **Done when:** HTTP test with a fake repository: the same key twice returns the same body and records one movement, and the build, lint and tests still pass
- **Commit:** `SUB-1.5.4: Add the idempotency check`

---

## SUB-1.5.5 Add structured logs with request ID and user ID, without tokens

**What to do**

Configure structured JSON logs in `apps/api/src/infrastructure/logging.ts`, with a request ID generated per request and the user ID when there is a session. Never log cookies, authorization headers, tokens or secrets.

Check with one request that the log line has both IDs and none of the sensitive values.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.5
- **Where:** `apps/api/src/infrastructure/logging.ts`
- **Done when:** A request writes one log line with both IDs and no cookie or token, and the build, lint and tests still pass
- **Commit:** `SUB-1.5.5: Add structured logs with request ID and user ID`

---

## SUB-1.5.6 Add metrics: count of refused issues and lock wait time

**What to do**

Add two metrics in `apps/api/src/infrastructure/metrics.ts`: a counter of refused issues (insufficient stock), and the time spent waiting for row locks in movement transactions. They show hot SKUs early (the lock-contention risk in step 2).

Expose them in whatever way the deployment will read metrics. That is undecided (OI-7), so keep the recording behind a small interface. Check both values after an integration test that refuses an issue.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.5
- **Where:** `apps/api/src/infrastructure/metrics.ts`
- **Done when:** Both metrics appear after an integration test that refuses an issue, and the build, lint and tests still pass
- **Commit:** `SUB-1.5.6: Add metrics`
