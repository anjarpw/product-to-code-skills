# TASK-1.7 Frontend: build the Expo tablet app shell with the bearer-token fetch client and secure token store, formatters, ui theme, providers, sign-in and the protected stack

[EPIC-1 Café point of sale](../index.md) › STORY-1 Setup › TASK-1.7

> As the development team, I want that the monorepo to be scaffolded with its domain model, contracts, database, sign-in and both client shells in place, with every quality gate green, so that each feature story can be built test first, from the inside out.

- Requirement: none
- Use case: USC-021, USC-022, USC-023 · Endpoints: API-002, API-003, API-004
- Previous: [TASK-1.6](../STORY-01-setup/TASK-1.6-web-shell.md) · Next: [TASK-2.1](../STORY-02-maintain-skus/TASK-2.1-backend.md)

## Sub-tasks

- [ ] [SUB-1.7.1](#sub-171-create-the-tablet-request-wrapper-and-token-store) Create the tablet request wrapper and token store
- [ ] [SUB-1.7.2](#sub-172-create-the-tablet-formatters) Create the tablet formatters
- [ ] [SUB-1.7.3](#sub-173-build-the-tablet-ui-theme-and-primitives) Build the tablet ui theme and primitives
- [ ] [SUB-1.7.4](#sub-174-create-the-tablet-providers-and-protected-stack) Create the tablet providers and protected stack
- [ ] [SUB-1.7.5](#sub-175-add-the-tablet-session-client-and-hooks) Add the tablet session client and hooks
- [ ] [SUB-1.7.6](#sub-176-build-the-tablet-sign-in-screen-and-placeholder-routes) Build the tablet sign-in screen and placeholder routes
- [ ] [SUB-1.7.7](#sub-177-write-the-tablet-sign-in-maestro-flow) Write the tablet sign-in Maestro flow

---

## SUB-1.7.1 Create the tablet request wrapper and token store

**What to do**

Create `apps/tablet/src/api-client/session-token-store.ts`, the only reader and writer of the session token: get, set and delete one key in `expo-secure-store` (Keychain or Keystore), never logging the token (CONV-023). Create `apps/tablet/src/api-client/request.ts`: `request<T>()` over fetch with the base `EXPO_PUBLIC_API_BASE_URL`, adding `Authorization: Bearer <token>` when a token is stored, and the same `ApiError` and `NetworkError` behaviour as the web client (CONV-021, ADR-019). Unit tests with secure-store and fetch mocked: the header is added; a TypeError becomes NetworkError; an ErrorBody becomes ApiError.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.7 · CONV-021, CONV-023, ADR-012, ADR-019, NFR-002
- **Where:** `apps/tablet/src/api-client/`
- **Done when:** the request and token store tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.7.1: Create the tablet request wrapper and token store`

---

## SUB-1.7.2 Create the tablet formatters

**What to do**

Create `apps/tablet/src/ui/format.ts` with `formatRupiah`, `formatDateTimeWib` (`Intl.DateTimeFormat` with `timeZone: 'Asia/Jakarta'`) and `formatDiscount`, matching the web formatters (CONV-022, ADR-016). Step 3 requires a tablet unit test that shows a paidAt in WIB: `2026-12-01T17:30:00Z` shows 2 December 2026 at 00.30. Jest runs on Node, not Hermes, so also confirm the output on a device build of both platforms (OI-7).

- **Refs:** EPIC-1 › STORY-1 › TASK-1.7 · CONV-022, ADR-016, NFR-003
- **Where:** `apps/tablet/src/ui/format.ts`, `apps/tablet/src/ui/format.test.ts`
- **Done when:** the formatter tests pass and a development build shows the WIB time on an Android tablet and an iPad simulator, and the build, lint and tests still pass
- **Blocked by:** [OI-7](../index.md#open-issues)
- **Commit:** `SUB-1.7.2: Create the tablet formatters`

---

## SUB-1.7.3 Build the tablet ui theme and primitives

**What to do**

Create `apps/tablet/src/ui/theme.ts` with StyleSheet tokens for spacing, font sizes and a minimum touch target of 48 dp (CONV-024, NFR-001), and the presentational components `Button`, `Field`, `Money`, `DateTime`, `Notice` (including the not-recorded variant with retry) and `ConfirmDialog`. They import nothing from features, api-client or api-contract (boundary rule `tablet-ui-pure`). Component tests by role and label (CONV-025).

- **Refs:** EPIC-1 › STORY-1 › TASK-1.7 · CONV-018, CONV-024, CONV-025, NFR-001
- **Where:** `apps/tablet/src/ui/`
- **Done when:** the tablet ui component tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.7.3: Build the tablet ui theme and primitives`

---

## SUB-1.7.4 Create the tablet providers and protected stack

**What to do**

Create `apps/tablet/app/_layout.tsx` with one QueryClient whose mutations have `retry: 0` (CONV-019), TanStack Query's `focusManager` wired to `AppState` and its `onlineManager` wired to NetInfo as the step 3 notes say, the session context, and a `Stack.Protected guard={signedIn}` around the `(authenticated)` group. The NetInfo package is not chosen in step 3; settle it under OI-12 before this commit. Test: when not signed in, the protected screens are not reachable.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.7 · CONV-019, ADR-002, ADR-019, NFR-002, NFR-005
- **Where:** `apps/tablet/app/_layout.tsx`, `apps/tablet/src/app/`
- **Done when:** the protected stack test passes, and the build, lint and tests still pass
- **Blocked by:** [OI-12](../index.md#open-issues)
- **Commit:** `SUB-1.7.4: Create the tablet providers and protected stack`

---

## SUB-1.7.5 Add the tablet session client and hooks

**What to do**

Create `apps/tablet/src/api-client/session.ts`: `signIn(body)` posts to `/api/session/token` (API-002) and stores the returned token through the token store; `getSession()` (API-003); `signOut()` calls DELETE `/api/session` (API-004) and then deletes the key, even when the server answers 401 (CONV-023). Add `useSession`, `useSignIn` and `useSignOut` in `apps/tablet/src/features/sign-in/hooks/`. Tests: the token is stored after sign-in and deleted after sign-out; sign-out clears the query cache.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.7 · API-002, API-003, API-004, USC-021, USC-022, USC-023, SessionTokenDto, CONV-023
- **Where:** `apps/tablet/src/api-client/session.ts`, `apps/tablet/src/features/sign-in/hooks/`
- **Done when:** the session client and hook tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.7.5: Add the tablet session client and hooks`

---

## SUB-1.7.6 Build the tablet sign-in screen and placeholder routes

**What to do**

Create `apps/tablet/src/features/sign-in/SignInScreen.tsx` with `@tanstack/react-form` and `signInRequest` (CONV-020): password field and Sign in button, the API's message on 401, try-later on 429, and a connection message on NetworkError. Route `apps/tablet/app/sign-in.tsx` only renders it. Add placeholder routes in `app/(authenticated)/`: `till.tsx`, `sales/[saleId]/receipt.tsx`, `catalogue/skus.tsx`, `catalogue/categories.tsx` and `report.tsx`, and a navigation bar with Sign out. Component tests: empty password refused before sending; 401 shows the message.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.7 · API-002, SignInRequest, CONV-017, CONV-020, NFR-005
- **Where:** `apps/tablet/src/features/sign-in/`, `apps/tablet/app/`
- **Done when:** the tablet sign-in tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.7.6: Build the tablet sign-in screen and placeholder routes`

---

## SUB-1.7.7 Write the tablet sign-in Maestro flow

**What to do**

Write `apps/tablet/.maestro/sign-in.yaml`, run against a development build pointed at an API with the migrated, seeded database: a wrong password shows the refusal; the right password (from an environment variable, never committed) shows the till; Sign out returns to sign-in. Run it on an Android tablet emulator and an iPad simulator.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.7 · API-002, API-003, API-004, NFR-005, NFR-001
- **Where:** `apps/tablet/.maestro/sign-in.yaml`
- **Done when:** `maestro test apps/tablet/.maestro/sign-in.yaml` passes on both simulators, and the build, lint and tests still pass
- **Commit:** `SUB-1.7.7: Write the tablet sign-in Maestro flow`
