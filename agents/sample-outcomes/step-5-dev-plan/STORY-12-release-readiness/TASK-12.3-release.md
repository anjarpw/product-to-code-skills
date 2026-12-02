# TASK-12.3 Full stack: release with every quality gate green in CI, the environment variables filled on the platform and in the Expo build profiles, and the tablet app built for internal distribution

[EPIC-1 Café point of sale](../index.md) › STORY-12 Release readiness › TASK-12.3

> As the development team, I want that the release to be checked against every non-functional requirement and definition-of-done item, with every quality gate green in CI and the environment configured, so that the owner gets a point of sale that does what was agreed.

- Requirement: none
- Use case: none · Endpoints: none
- Previous: [TASK-12.2](../STORY-12-release-readiness/TASK-12.2-definition-of-done.md) · Next: none

## Sub-tasks

- [ ] [SUB-12.3.1](#sub-1231-check-every-quality-gate-in-ci) Check every quality gate in CI
- [ ] [SUB-12.3.2](#sub-1232-fill-the-api-environment-variables-on-the-platform) Fill the API environment variables on the platform
- [ ] [SUB-12.3.3](#sub-1233-deploy-the-api-with-the-web-app-and-run-the-migrations) Deploy the API with the web app and run the migrations
- [ ] [SUB-12.3.4](#sub-1234-fill-the-expo-build-profiles-and-build-the-tablet-app) Fill the Expo build profiles and build the tablet app
- [ ] [SUB-12.3.5](#sub-1235-run-the-maestro-flows-on-the-release-build) Run the Maestro flows on the release build

---

## SUB-12.3.1 Check every quality gate in CI

**What to do**

Run the full CI pipeline from SUB-1.1.19 on the release commit and confirm each step 3 `ci` gate is a green step of its own: `npm ci`, `npm run format:check`, `npm run lint`, `npm run typecheck`, `npx depcruise apps packages --config .dependency-cruiser.cjs`, `npm run test --workspaces --if-present`, `npm run test:integration --workspace apps/api`, `npm run build --workspaces --if-present`, `npm run e2e --workspace apps/web` and `npm audit --omit=dev --audit-level=high`. Also confirm that ESLint reports no size warnings left unexplained (CONV-007, CONV-026). Tick the gates in `docs/release-checklist.md` with the run link.

- **Refs:** EPIC-1 › STORY-12 › TASK-12.3 · CONV-007, CONV-014, CONV-026 (setup: step 3 `ci` quality gates)
- **Where:** `docs/release-checklist.md`
- **Done when:** the checklist links one CI run on the release commit with every blocking gate green, and the build, lint and tests still pass
- **Blocked by:** [OI-13](../index.md#open-issues)
- **Commit:** `SUB-12.3.1: Check every quality gate in CI`

---

## SUB-12.3.2 Fill the API environment variables on the platform

**What to do**

On the chosen PaaS, set the step 3 environment variables by name; values never go into the repository, logs or this plan (CONV-012):

- `DATABASE_URL`: the managed PostgreSQL connection string (secret).
- `OWNER_PASSWORD_HASH`: an argon2id hash generated once with a small script that uses `@node-rs/argon2` (secret, ADR-013).
- `SESSION_SECRET`: at least 32 random characters (secret).
- `APP_ORIGIN`: the HTTPS origin of the app.
- `PORT`: given by the platform.
- `NODE_ENV`: `production`.
- `LOG_LEVEL`: `info`.
- `VITE_API_BASE_URL`: `/api` at web build time (ADR-018).

Document the procedure for changing the password and rotating `SESSION_SECRET` (step 2 risks) in `docs/operations.md`, naming the variables but no values. The API refuses to start if any value is invalid (SUB-1.1.6), which is the check.

- **Refs:** EPIC-1 › STORY-12 › TASK-12.3 · ADR-013, ADR-018, CONV-012, NFR-005
- **Where:** the platform's settings, `docs/operations.md`
- **Done when:** the API starts on the platform with the variables set, and `docs/operations.md` names each variable and where it is set, and the build, lint and tests still pass
- **Blocked by:** [OI-14](../index.md#open-issues)
- **Commit:** `SUB-12.3.2: Document the platform environment variables`

---

## SUB-12.3.3 Deploy the API with the web app and run the migrations

**What to do**

Deploy the release to the PaaS. The API serves the built web app from the same origin (ADR-018). Before the new version starts, run `npm run db:migrate --workspace apps/api` against the managed database; never use `drizzle-kit push`. Do not run the development seed in production. Smoke test with HTTPS only: the health endpoint answers 200, plain HTTP redirects to HTTPS with HSTS, signing in with the owner password works, and the report for today answers 200. Record the deploy and smoke results in `docs/release-checklist.md`.

- **Refs:** EPIC-1 › STORY-12 › TASK-12.3 · ADR-006, ADR-018, NFR-002, NFR-005, API-001, API-028
- **Where:** `docs/release-checklist.md`
- **Done when:** the smoke checks pass on the production URL and are recorded in the checklist, and the build, lint and tests still pass
- **Blocked by:** [OI-11](../index.md#open-issues), [OI-14](../index.md#open-issues)
- **Commit:** `SUB-12.3.3: Record the production deploy and smoke test`

---

## SUB-12.3.4 Fill the Expo build profiles and build the tablet app

**What to do**

Set `EXPO_PUBLIC_API_BASE_URL` to the production HTTPS API URL in the `production` profile of `apps/tablet/eas.json`. It is not a secret; the tablet app holds no secrets. Build Android and iOS release builds with EAS Build for internal distribution to the owner's Android tablet and iPad (ADR-002, ADR-018). The Apple developer account and the Android signing keys are needed first (step 2 risks), and their credentials stay in EAS, never in the repository.

- **Refs:** EPIC-1 › STORY-12 › TASK-12.3 · ADR-002, ADR-018, NFR-001
- **Where:** `apps/tablet/eas.json`
- **Done when:** EAS shows a finished internal build for both platforms that signs in against production, and the build, lint and tests still pass
- **Blocked by:** [OI-14](../index.md#open-issues), [OI-15](../index.md#open-issues)
- **Commit:** `SUB-12.3.4: Fill the production Expo build profile`

---

## SUB-12.3.5 Run the Maestro flows on the release build

**What to do**

Run the non-blocking step 3 gate `maestro test apps/tablet/.maestro` against the release builds from SUB-12.3.4, on an Android tablet emulator and an iPad simulator, pointed at a staging copy of the API with the development seed (never at production data). Record the results and the Maestro version in `docs/release-checklist.md`. A failure blocks handing the app to the owner even though the gate does not block CI.

- **Refs:** EPIC-1 › STORY-12 › TASK-12.3 · NFR-001, ADR-002, CONV-025
- **Where:** `docs/release-checklist.md`
- **Done when:** every flow in `apps/tablet/.maestro/` passes on both platforms and the checklist links the run, and the build, lint and tests still pass
- **Blocked by:** [OI-10](../index.md#open-issues)
- **Commit:** `SUB-12.3.5: Record the Maestro run on the release build`
