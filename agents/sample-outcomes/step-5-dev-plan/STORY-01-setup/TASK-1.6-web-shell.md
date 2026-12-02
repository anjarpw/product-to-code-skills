# TASK-1.6 Frontend: build the web app shell with the typed fetch client, formatters, touch-sized ui primitives, TanStack Router and Query providers, sign-in and the protected layout

[EPIC-1 Café point of sale](../index.md) › STORY-1 Setup › TASK-1.6

> As the development team, I want that the monorepo to be scaffolded with its domain model, contracts, database, sign-in and both client shells in place, with every quality gate green, so that each feature story can be built test first, from the inside out.

- Requirement: none
- Use case: USC-021, USC-022, USC-023 · Endpoints: API-001, API-003, API-004
- Previous: [TASK-1.5](../STORY-01-setup/TASK-1.5-backend-cross-cutting.md) · Next: [TASK-1.7](../STORY-01-setup/TASK-1.7-tablet-shell.md)

## Sub-tasks

- [ ] [SUB-1.6.1](#sub-161-create-the-web-request-wrapper) Create the web request wrapper
- [ ] [SUB-1.6.2](#sub-162-create-the-web-formatters) Create the web formatters
- [ ] [SUB-1.6.3](#sub-163-build-the-web-ui-primitives) Build the web ui primitives
- [ ] [SUB-1.6.4](#sub-164-create-the-web-providers-and-router) Create the web providers and router
- [ ] [SUB-1.6.5](#sub-165-add-the-web-session-client-and-hooks) Add the web session client and hooks
- [ ] [SUB-1.6.6](#sub-166-build-the-web-sign-in-screen) Build the web sign-in screen
- [ ] [SUB-1.6.7](#sub-167-add-the-authenticated-layout-and-placeholder-routes) Add the authenticated layout and placeholder routes
- [ ] [SUB-1.6.8](#sub-168-write-the-web-sign-in-end-to-end-test) Write the web sign-in end-to-end test

---

## SUB-1.6.1 Create the web request wrapper

**What to do**

Create `apps/web/src/api-client/request.ts`: one `request<T>()` over the built-in fetch with the base `VITE_API_BASE_URL` (`/api`), `credentials: 'same-origin'` and JSON bodies. A thrown TypeError or AbortError becomes `NetworkError` (the action was not recorded, ADR-019, NFR-002); a non-2xx response with an ErrorBody becomes `ApiError(code, message, fieldErrors, requestId)`; 204 returns undefined. Functions never return null or a status code for a failure (CONV-021). Unit tests with fetch stubbed: success, ApiError with fieldErrors, NetworkError on a TypeError, 204.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.6 · CONV-021, ADR-019, NFR-002, ErrorBody
- **Where:** `apps/web/src/api-client/request.ts`, `apps/web/src/api-client/request.test.ts`
- **Done when:** the request wrapper tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.6.1: Create the web request wrapper`

---

## SUB-1.6.2 Create the web formatters

**What to do**

Create the one formatter module of the web app in `apps/web/src/ui/format.ts` (CONV-022): `formatRupiah(amount)` with `Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })`, `formatDateTimeWib(iso)` with `Intl.DateTimeFormat` and `timeZone: 'Asia/Jakarta'` (ADR-016), and `formatDiscount(kind, value)` showing `10%` or a rupiah amount. Unit tests (whitespace normalised): 45000 shows `Rp 45.000`; `2026-12-01T17:30:00Z` shows 2 December 2026 at 00.30 in WIB.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.6 · CONV-022, ADR-016, NFR-003
- **Where:** `apps/web/src/ui/format.ts`, `apps/web/src/ui/format.test.ts`
- **Done when:** the formatter tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.6.2: Create the web formatters`

---

## SUB-1.6.3 Build the web ui primitives

**What to do**

Create touch-friendly presentational components in `apps/web/src/ui/`, styled with Tailwind: `Button` (at least 44 CSS px high and wide, CONV-024), `Field` (label, input slot, error text), `Money` (renders `formatRupiah`), `DateTime` (renders `formatDateTimeWib`), `Notice` (info, error, and the not-recorded variant with a retry action) and `Dialog` (confirm and cancel). They import nothing from features, api-client or api-contract and hold no business rules (CONV-018, boundary rule `web-ui-pure`). Component tests by role and label, one behaviour each (CONV-025). Table and NumberPad are added with their first screens.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.6 · CONV-018, CONV-024, CONV-025, NFR-001
- **Where:** `apps/web/src/ui/`
- **Done when:** the ui component tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.6.3: Build the web ui primitives`

---

## SUB-1.6.4 Create the web providers and router

**What to do**

Create `apps/web/src/app/providers.tsx` with one QueryClient whose mutations have `retry: 0` (CONV-019), `apps/web/src/app/router.tsx` with `createRouter` over the generated `routeTree.gen.ts` and a router context holding the queryClient, `apps/web/src/routes/__root.tsx` rendering the outlet, and `apps/web/src/main.tsx` rendering providers and router. Remove the Vite sample app. Component test: the root route renders inside the providers.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.6 · CONV-019, ADR-005, CONV-017
- **Where:** `apps/web/src/app/`, `apps/web/src/routes/__root.tsx`, `apps/web/src/main.tsx`
- **Done when:** the root render test passes and `npm run build --workspace apps/web` succeeds, and the build, lint and tests still pass
- **Commit:** `SUB-1.6.4: Create the web providers and router`

---

## SUB-1.6.5 Add the web session client and hooks

**What to do**

Create `apps/web/src/api-client/session.ts` with `signIn(body)` (POST `/api/session`, API-001, returns SessionDto), `getSession()` (GET, API-003) and `signOut()` (DELETE, API-004), typed with the api-contract session schemas. In `apps/web/src/features/sign-in/hooks/` add a session query key, `useSession`, `useSignIn` and `useSignOut`, and `apps/web/src/app/session-context.tsx` exposing the signed-in state. Sign-out clears the whole query cache. Tests with the api-client faked at the module boundary: sign-in stores the session; sign-out clears the cache.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.6 · API-001, API-003, API-004, USC-021, USC-022, USC-023, SessionDto, CONV-019, CONV-021
- **Where:** `apps/web/src/api-client/session.ts`, `apps/web/src/features/sign-in/hooks/`, `apps/web/src/app/session-context.tsx`
- **Done when:** the session hook tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.6.5: Add the web session client and hooks`

---

## SUB-1.6.6 Build the web sign-in screen

**What to do**

Create `apps/web/src/features/sign-in/SignInScreen.tsx` and the route `apps/web/src/routes/sign-in.tsx` that only renders it. The form uses `@tanstack/react-form` with `signInRequest` as the validator (CONV-020): one password field and a Sign in button. On 401 `invalid_credentials` show the API's message; on 429 `too_many_attempts` say to try again later; on NetworkError say the server could not be reached; on success navigate to `/till`. Component tests: empty password is refused before sending; a 401 shows the message and keeps the input; success navigates.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.6 · API-001, SignInRequest, CONV-020, CONV-021, NFR-005
- **Where:** `apps/web/src/features/sign-in/`, `apps/web/src/routes/sign-in.tsx`
- **Done when:** the sign-in screen tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.6.6: Build the web sign-in screen`

---

## SUB-1.6.7 Add the authenticated layout and placeholder routes

**What to do**

Create `apps/web/src/routes/_authenticated.tsx`, whose `beforeLoad` fetches the session (API-003) through the query cache and redirects to `/sign-in` on 401, and whose layout has touch-sized navigation to Till, SKUs, Categories and Report plus Sign out. Add placeholder route files that only render an empty feature screen: `_authenticated/till.tsx`, `_authenticated/sales.$saleId.receipt.tsx`, `_authenticated/catalogue/skus.tsx` (validated search params search, categoryId, active, offset, limit), `_authenticated/catalogue/categories.tsx` and `_authenticated/report.tsx` (validated `date` search param). Feature stories fill the screens. Tests: an unauthenticated visit to `/till` redirects to `/sign-in`; a signed-in visit shows the navigation.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.6 · API-003, NFR-005, ADR-005, CONV-017, CONV-024
- **Where:** `apps/web/src/routes/`, `apps/web/src/features/*/`
- **Done when:** the redirect and layout tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.6.7: Add the authenticated layout and placeholder routes`

---

## SUB-1.6.8 Write the web sign-in end-to-end test

**What to do**

Extend the Playwright setup so it starts a Testcontainers PostgreSQL, applies the migrations and the seed (SUB-1.4.8), and starts the API serving the built web app, with `OWNER_PASSWORD_HASH` generated for an e2e password read from an environment variable such as `<E2E_OWNER_PASSWORD>`, never committed. Add a `signedInPage` fixture for later specs. Spec `apps/web/e2e/sign-in.spec.ts`: a wrong password shows the refusal; the right password lands on the till; Sign out returns to sign-in and `/till` then redirects. Both projects (desktop and iPad).

- **Refs:** EPIC-1 › STORY-1 › TASK-1.6 · API-001, API-003, API-004, NFR-005, NFR-001
- **Where:** `apps/web/e2e/`, `apps/web/playwright.config.ts`
- **Done when:** `npm run e2e --workspace apps/web` passes the sign-in spec on both projects, and the build, lint and tests still pass
- **Commit:** `SUB-1.6.8: Write the web sign-in end-to-end test`
