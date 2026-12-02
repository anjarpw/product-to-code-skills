# TASK-1.5 Backend: owner sign-in with one server session for the cookie and the bearer token, a global session guard with the origin check, error mapping, request logging and the HTTP bootstrap

[EPIC-1 Café point of sale](../index.md) › STORY-1 Setup › TASK-1.5

> As the development team, I want that the monorepo to be scaffolded with its domain model, contracts, database, sign-in and both client shells in place, with every quality gate green, so that each feature story can be built test first, from the inside out.

- Requirement: none
- Use case: USC-021, USC-022, USC-023 · Endpoints: API-001, API-002, API-003, API-004
- Previous: [TASK-1.4](../STORY-01-setup/TASK-1.4-database.md) · Next: [TASK-1.6](../STORY-01-setup/TASK-1.6-web-shell.md)

## Sub-tasks

- [ ] [SUB-1.5.1](#sub-151-configure-the-http-bootstrap) Configure the HTTP bootstrap
- [ ] [SUB-1.5.2](#sub-152-configure-request-logging) Configure request logging
- [ ] [SUB-1.5.3](#sub-153-implement-the-domainerrorfilter) Implement the DomainErrorFilter
- [ ] [SUB-1.5.4](#sub-154-implement-the-zodvalidationpipe) Implement the ZodValidationPipe
- [ ] [SUB-1.5.5](#sub-155-add-the-health-endpoint) Add the health endpoint
- [ ] [SUB-1.5.6](#sub-156-implement-argon2passwordverifier) Implement Argon2PasswordVerifier
- [ ] [SUB-1.5.7](#sub-157-implement-drizzlesessionstore) Implement DrizzleSessionStore
- [ ] [SUB-1.5.8](#sub-158-implement-signin-signout-and-checksession) Implement SignIn SignOut and CheckSession
- [ ] [SUB-1.5.9](#sub-159-add-the-global-sessionguard) Add the global SessionGuard
- [ ] [SUB-1.5.10](#sub-1510-add-the-origincheckguard) Add the OriginCheckGuard
- [ ] [SUB-1.5.11](#sub-1511-add-the-sign-in-endpoints-api-001-and-api-002) Add the sign-in endpoints API-001 and API-002
- [ ] [SUB-1.5.12](#sub-1512-add-the-session-endpoints-api-003-and-api-004) Add the session endpoints API-003 and API-004

---

## SUB-1.5.1 Configure the HTTP bootstrap

**What to do**

In `apps/api/src/main.ts`: `app.set('trust proxy', 1)` for the PaaS proxy, `helmet` with HSTS, `cookie-parser`, the global prefix `/api`, a redirect to HTTPS when `x-forwarded-proto` is http in production, JSON only with no other protocol (ADR-014), and serving the built web app from `apps/web/dist` on the same origin with an `index.html` fallback for paths outside `/api` (ADR-018), using Express's own static middleware. Listen on `PORT`. HTTP tests: an unknown `/api` path answers 404 JSON; in production mode a response carries `Strict-Transport-Security`; `/till` returns the web app's `index.html`.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.5 · ADR-014, ADR-018, NFR-002
- **Where:** `apps/api/src/main.ts`, `apps/api/test/infrastructure/`
- **Done when:** the bootstrap HTTP tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.5.1: Configure the HTTP bootstrap`

---

## SUB-1.5.2 Configure request logging

**What to do**

Create `apps/api/src/infrastructure/logging/` with the nestjs-pino `LoggerModule` options: `genReqId` giving ids like `req_7Hk2p9` (also echoed in ErrorBody), JSON logs with requestId, method, path, status and duration, level from `LOG_LEVEL`, and redaction of `req.headers.cookie`, `req.headers.authorization`, `res.headers['set-cookie']`, `req.body.password` and `*.token` (CONV-013). Add custom props for the use case name and sale number, which sale controllers set on the request. Import the module in `app.module.ts` and use it as the Nest logger. Test: a request carrying a cookie, a bearer token and a password logs none of their values.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.5 · CONV-013, CONV-010
- **Where:** `apps/api/src/infrastructure/logging/`, `apps/api/src/app.module.ts`, `apps/api/test/infrastructure/`
- **Done when:** the redaction test passes, and the build, lint and tests still pass
- **Commit:** `SUB-1.5.2: Configure request logging`

---

## SUB-1.5.3 Implement the DomainErrorFilter

**What to do**

Create `apps/api/src/shared/adapters/http/domain-error.filter.ts`, registered globally in `app.module.ts`, mapping each DomainError code to its documented status and an ErrorBody with the requestId: 401 `invalid_credentials` and `unauthenticated`; 403 `origin_rejected`; 404 `sale_not_found`, `line_not_found`, and `sku_not_found` or `category_not_found` with role target; 409 `sku_code_taken`, `barcode_taken`, `category_name_taken`, `category_has_skus`, `sale_not_open`, `sku_inactive`, `sale_has_no_lines` and `sale_not_paid`; 422 `discount_exceeds_amount`, `insufficient_tendered`, and `sku_not_found` or `category_not_found` with role reference; the throttler's exception becomes 429 `too_many_attempts`; anything else 500 `internal_error` with no internals (CONV-005). Log failed sign-ins and refused payments at warn with the use case and sale number (CONV-013). Unit tests cover every mapping.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.5 · CONV-005, CONV-013, ErrorBody
- **Where:** `apps/api/src/shared/adapters/http/`, `apps/api/test/shared/`
- **Done when:** the filter unit tests pass for every code, and the build, lint and tests still pass
- **Commit:** `SUB-1.5.3: Implement the DomainErrorFilter`

---

## SUB-1.5.4 Implement the ZodValidationPipe

**What to do**

Create `apps/api/src/shared/adapters/http/zod-validation.pipe.ts`, which parses a body, query or param with an api-contract schema and on failure answers 422 `validation_failed` with `fieldErrors` (field path joined with dots, message), and a `UuidPipe` for path ids that answers 422 the same way. Controllers use them and hold no validation of their own (CONV-008). Unit tests: a valid body passes through parsed; `{ sellingPrice: -1 }` gives a fieldError on `sellingPrice`; a malformed uuid gives 422.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.5 · CONV-008, CONV-015, FieldError, ErrorBody
- **Where:** `apps/api/src/shared/adapters/http/`, `apps/api/test/shared/`
- **Done when:** the pipe unit tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.5.4: Implement the ZodValidationPipe`

---

## SUB-1.5.5 Add the health endpoint

**What to do**

Create `apps/api/src/shared/adapters/http/health.controller.ts` for the platform's health checks (step 2 cross-cutting observability): public, it runs the health check query from SUB-1.4.6 and answers 200 when the database is reachable and 503 when it is not. Its path and body are not in the step 2 `api` list; settle them under OI-11 first (for example `GET /api/health` with `{ status }`) and add them to the API contract. Integration test: 200 with the harness database, 503 with the pool closed.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.5 · ADR-018, NFR-002
- **Where:** `apps/api/src/shared/adapters/http/health.controller.ts`, `apps/api/test/infrastructure/`
- **Done when:** the health integration tests pass, and the build, lint and tests still pass
- **Blocked by:** [OI-11](../index.md#open-issues)
- **Commit:** `SUB-1.5.5: Add the health endpoint`

---

## SUB-1.5.6 Implement Argon2PasswordVerifier

**What to do**

Implement `apps/api/src/infrastructure/security/argon2-password-verifier.ts`: `verify(password)` checks the password against `AppConfig.OWNER_PASSWORD_HASH` with `@node-rs/argon2` (argon2id) and returns a boolean; this is the only file importing the library (CONV-010). Add the throttler options in the same folder: a named throttler `sign-in` with limit 5 and ttl 15 minutes, in memory. Add a script `hash-password` that reads a password from standard input and prints its argon2id hash, used to fill `OWNER_PASSWORD_HASH` when deploying (ADR-013). Unit tests use a hash generated in the test for a placeholder password.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.5 · ADR-013, CONV-010, NFR-005
- **Where:** `apps/api/src/infrastructure/security/`, `apps/api/package.json`
- **Done when:** the verifier tests accept the right password and refuse a wrong one, and the build, lint and tests still pass
- **Commit:** `SUB-1.5.6: Implement Argon2PasswordVerifier`

---

## SUB-1.5.7 Implement DrizzleSessionStore

**What to do**

Implement `apps/api/src/session/adapters/persistence/drizzle-session.store.ts`. `create(now)` makes 32 random bytes as a 43-character base64url token (256 bits), stores only HMAC-SHA256 of it keyed with `SESSION_SECRET` (passed in by `session.module.ts`), and returns the token with `expiresAt` = the earlier of now plus 12 hours and created plus 30 days. `find(token, now)` returns undefined after 12 hours idle or 30 days absolute, otherwise updates `last_seen_at`. `revoke(token)` deletes the row. Integration tests: the idle timeout at 12 hours, the absolute lifetime at 30 days, revoke, and no plain token in the table.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.5 · ADR-012, ADR-013, NFR-005
- **Where:** `apps/api/src/session/adapters/persistence/`, `apps/api/test/session/`
- **Done when:** the session store integration tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.5.7: Implement DrizzleSessionStore`

---

## SUB-1.5.8 Implement SignIn SignOut and CheckSession

**What to do**

Replace the NotImplementedError in the three session use cases. SignIn (USC-021) verifies the password through PasswordVerifier and creates a session through SessionStore with the Clock's time, or throws InvalidCredentials. SignOut (USC-022) revokes the session. CheckSession (USC-023) returns the session's `expiresAt` or throws Unauthenticated. Unit tests with fakes of PasswordVerifier, SessionStore and Clock: the right password creates a session; a wrong one throws InvalidCredentials and creates none; an expired or revoked token throws Unauthenticated; sign-out then check throws Unauthenticated.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.5 · USC-021, USC-022, USC-023, ADR-012, NFR-005
- **Where:** `apps/api/src/session/application/use-cases/`, `apps/api/test/session/`, `apps/api/test/support/`
- **Done when:** the session use case unit tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.5.8: Implement the session use cases`

---

## SUB-1.5.9 Add the global SessionGuard

**What to do**

Create `apps/api/src/session/adapters/http/session.guard.ts` and `public.decorator.ts`, and register the guard as a global guard, so every endpoint is protected by default. It reads the `pos_session` cookie (scheme `sessionCookie`) or `Authorization: Bearer <token>` (scheme `sessionBearer`), calls CheckSession, records which scheme was used on the request, and answers 401 `unauthenticated` otherwise. Only `@Public()` routes skip it. HTTP tests on a probe route: no session 401; valid cookie 200; valid bearer 200; a public route open without a session.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.5 · NFR-005, ADR-012, USC-023
- **Where:** `apps/api/src/session/adapters/http/`, `apps/api/test/session/`
- **Done when:** the guard HTTP tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.5.9: Add the global SessionGuard`

---

## SUB-1.5.10 Add the OriginCheckGuard

**What to do**

Create `apps/api/src/session/adapters/http/origin-check.guard.ts`, registered globally after the session guard: for a POST, PUT, PATCH or DELETE request authenticated by the cookie, the `Origin` header must equal `APP_ORIGIN`, otherwise 403 `origin_rejected` (CSRF protection). Bearer requests are not affected. HTTP tests: cookie request with a foreign Origin 403; with the app origin 200; bearer request with a foreign Origin 200; GET with a foreign Origin 200.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.5 · ADR-012, ADR-018, NFR-005
- **Where:** `apps/api/src/session/adapters/http/`, `apps/api/test/session/`
- **Done when:** the origin check HTTP tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.5.10: Add the OriginCheckGuard`

---

## SUB-1.5.11 Add the sign-in endpoints API-001 and API-002

**What to do**

In `session.controller.ts`, both `@Public()` and throttled by the named throttler `sign-in` (5 attempts per 15 minutes per client address), validated with `signInRequest`, calling SignIn. `POST /api/session` (API-001) answers 200 `SessionDto` and sets the cookie `pos_session` (HttpOnly, Secure in production, SameSite=Strict, Path=/api). `POST /api/session/token` (API-002) answers 201 `SessionTokenDto` with the token in the body and sets no cookie. Import the ThrottlerModule in `session.module.ts`. HTTP tests for both: success with the cookie attributes or a 43-character token; 401 `invalid_credentials`; 422 `validation_failed` for an empty password; 429 `too_many_attempts` on the sixth attempt.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.5 · API-001, API-002, USC-021, SignInRequest, SessionDto, SessionTokenDto, ADR-012, CONV-008
- **Where:** `apps/api/src/session/adapters/http/session.controller.ts`, `apps/api/src/session/session.module.ts`, `apps/api/test/session/`
- **Done when:** the HTTP tests cover 200, 201, 401, 422 and 429, and the build, lint and tests still pass
- **Commit:** `SUB-1.5.11: Add the sign-in endpoints`

---

## SUB-1.5.12 Add the session endpoints API-003 and API-004

**What to do**

Add to `session.controller.ts`: `GET /api/session` (API-003, USC-023) answering 200 `SessionDto`, and `DELETE /api/session` (API-004, USC-022) answering 204, revoking the session and clearing the cookie. Both work with either scheme. HTTP tests: GET with a cookie and with a bearer token 200; GET without a session 401 `unauthenticated`; DELETE 204, after which the same token gets 401 from GET, so sign-out works everywhere; DELETE by cookie with a foreign Origin 403 `origin_rejected`.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.5 · API-003, API-004, USC-022, USC-023, SessionDto, ADR-012, NFR-005
- **Where:** `apps/api/src/session/adapters/http/session.controller.ts`, `apps/api/test/session/`
- **Done when:** the HTTP tests cover 200, 204, 401 and 403, and the build, lint and tests still pass
- **Commit:** `SUB-1.5.12: Add the session endpoints`
