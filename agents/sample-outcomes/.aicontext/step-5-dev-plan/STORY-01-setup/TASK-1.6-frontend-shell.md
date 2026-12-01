# TASK-1.6 Frontend: application shell and API client

[EPIC-1 Inventory management](../index.md) › STORY-1 Setup › TASK-1.6

> As the development team, I want that the repository to be scaffolded with its domain model, contracts, database and sign-in in place, with every gate green, so that each story can be built test first, from the inside out.

- Requirement: none
- Use case: none · Endpoints: none
- Previous: [TASK-1.5](../STORY-01-setup/TASK-1.5-backend-cross-cutting.md) · Next: [TASK-2.1](../STORY-02-maintain-skus/TASK-2.1-backend.md)

## Sub-tasks

- [ ] [SUB-1.6.1](#sub-161-build-the-frontend-shell-router-query-client-provider-layout-and-the-redirect-to-sign-in) Build the frontend shell: router, query client provider, layout and the redirect to sign-in
- [ ] [SUB-1.6.2](#sub-162-build-the-api-client-base-fetch-with-the-session-cookie-typed-errors-from-errorbody-and-an-idempotency-key-generated-once-per-intended-movement) Build the API client base: fetch with the session cookie, typed errors from ErrorBody, and an Idempotency-Key generated once per intended movement

---

## SUB-1.6.1 Build the frontend shell: router, query client provider, layout and the redirect to sign-in

**What to do**

In `apps/web/src/app/`, add the router with one lazy route per feature (skus, locations, movements, stock), the TanStack Query client provider, and the shared layout. When an API call answers 401, send the user to sign-in.

The sign-in path depends on OI-3, so this sub-task is blocked until the routes are agreed. Screens stay empty placeholders until their feature task.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.6 · CONV-005
- **Where:** `apps/web/src/app/`
- **Done when:** The app loads, and an unauthenticated visit is sent to sign-in, and the build, lint and tests still pass
- **Blocked by:** OI-3 (see [open issues](../index.md#open-issues))
- **Commit:** `SUB-1.6.1: Build the frontend shell`

---

## SUB-1.6.2 Build the API client base: fetch with the session cookie, typed errors from ErrorBody, and an Idempotency-Key generated once per intended movement

**What to do**

In `apps/web/src/api-client/client.ts`, write the fetch wrapper every feature uses. It sends the session cookie, parses JSON, and turns an ErrorBody response into a typed error that carries its code and field errors. For movement requests, it creates an Idempotency-Key once per intended movement and reuses it when the same request is retried (ADR-007, NFR-004).

Unit-test that a retry reuses the key and that an error response becomes a typed error.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.6 · ADR-007, ErrorBody
- **Where:** `apps/web/src/api-client/client.ts`
- **Done when:** Unit test: a retry of the same movement reuses its key, and the build, lint and tests still pass
- **Commit:** `SUB-1.6.2: Build the API client base`
