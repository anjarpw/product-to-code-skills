# TASK-1.1 Full stack: scaffold the npm-workspaces monorepo from Monorepo-ReactVite-NestJS-CleanArchitecture, add the Expo tablet app, pin the step 3 libraries and put every quality gate in place

[EPIC-1 Café point of sale](../index.md) › STORY-1 Setup › TASK-1.1

> As the development team, I want that the monorepo to be scaffolded with its domain model, contracts, database, sign-in and both client shells in place, with every quality gate green, so that each feature story can be built test first, from the inside out.

- Requirement: none
- Use case: none · Endpoints: none
- Previous: none · Next: [TASK-1.2](../STORY-01-setup/TASK-1.2-domain-model.md)

## Sub-tasks

- [ ] [SUB-1.1.1](#sub-111-create-the-monorepo-from-the-scaffold-template) Create the monorepo from the scaffold template
- [ ] [SUB-1.1.2](#sub-112-add-the-expo-tablet-app-to-the-workspace) Add the Expo tablet app to the workspace
- [ ] [SUB-1.1.3](#sub-113-pin-the-api-libraries) Pin the API libraries
- [ ] [SUB-1.1.4](#sub-114-pin-the-web-app-libraries) Pin the web app libraries
- [ ] [SUB-1.1.5](#sub-115-pin-the-tablet-app-libraries) Pin the tablet app libraries
- [ ] [SUB-1.1.6](#sub-116-validate-the-environment-variables-at-api-start-up) Validate the environment variables at API start-up
- [ ] [SUB-1.1.7](#sub-117-add-the-prettier-format-gate) Add the Prettier format gate
- [ ] [SUB-1.1.8](#sub-118-add-the-eslint-gate-with-the-size-warnings) Add the ESLint gate with the size warnings
- [ ] [SUB-1.1.9](#sub-119-add-the-typecheck-gate) Add the typecheck gate
- [ ] [SUB-1.1.10](#sub-1110-add-the-api-test-runner) Add the API test runner
- [ ] [SUB-1.1.11](#sub-1111-add-the-web-component-test-runner) Add the web component test runner
- [ ] [SUB-1.1.12](#sub-1112-add-the-tablet-component-test-runner) Add the tablet component test runner
- [ ] [SUB-1.1.13](#sub-1113-add-the-playwright-end-to-end-runner) Add the Playwright end-to-end runner
- [ ] [SUB-1.1.14](#sub-1114-add-the-maestro-flow-runner) Add the Maestro flow runner
- [ ] [SUB-1.1.15](#sub-1115-add-the-pre-commit-hook) Add the pre-commit hook
- [ ] [SUB-1.1.16](#sub-1116-add-the-backend-boundary-rules) Add the backend boundary rules
- [ ] [SUB-1.1.17](#sub-1117-add-the-web-boundary-rules) Add the web boundary rules
- [ ] [SUB-1.1.18](#sub-1118-add-the-tablet-boundary-rules) Add the tablet boundary rules
- [ ] [SUB-1.1.19](#sub-1119-add-the-ci-workflow) Add the CI workflow

---

## SUB-1.1.1 Create the monorepo from the scaffold template

**What to do**

Generate the repository from the step 3 scaffold `Monorepo-ReactVite-NestJS-CleanArchitecture`. The root `package.json` declares npm workspaces `apps/api`, `apps/web` and `packages/api-contract` (the tablet app follows in SUB-1.1.2), `engines` pins Node.js 24 LTS and npm 11, and `.nvmrc` says `24`. `tsconfig.base.json` holds the strict TypeScript 6.0 settings every workspace extends. `apps/api` is the NestJS 11 app from `nest new`, `apps/web` the Vite react-ts app, and `packages/api-contract` an empty package with `src/index.ts`. Add the root scripts named in `folder_structure` (lint, format, format:check, depcruise, typecheck, test, test:integration, e2e:web, build) as no-op placeholders that their gate sub-tasks fill in.

Remove the template's sample feature code. The items in `scaffold.missing` (Expo app, PostgreSQL, Drizzle, session auth, domain modules, extension ports, TanStack libraries, Tailwind) are out of scope here; later sub-tasks add them.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1 · ADR-001, ADR-004, ADR-005
- **Where:** `package.json`, `tsconfig.base.json`, `apps/api/`, `apps/web/`, `packages/api-contract/`
- **Done when:** `npm ci` and `npm run build --workspaces --if-present` succeed on a clean clone, and the build, lint and tests still pass
- **Commit:** `SUB-1.1.1: Scaffold the monorepo from the template`

---

## SUB-1.1.2 Add the Expo tablet app to the workspace

**What to do**

Create `apps/tablet` with `create-expo-app` on Expo SDK 58 (React Native 0.88, React 19.2, Hermes) and add it to the root workspaces. Configure Metro for the workspace (SDK 58 is expected to detect it; confirm this under OI-6), set `app.config.ts` with the app name and `ios.supportsTablet: true`, and add `eas.json` with development, preview and production profiles for internal distribution, each with an `EXPO_PUBLIC_API_BASE_URL` placeholder such as `<API_BASE_URL>`. Remove the example screens. The tablet app keeps all features of the web app (ADR-002); none are built here.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1 · ADR-001, ADR-002, ADR-018, NFR-001
- **Where:** `apps/tablet/`, `package.json`
- **Done when:** `npx expo-doctor` in `apps/tablet` reports no problems and the workspace still installs with `npm ci`, and the build, lint and tests still pass
- **Blocked by:** [OI-6](../index.md#open-issues)
- **Commit:** `SUB-1.1.2: Add the Expo tablet app to the workspace`

---

## SUB-1.1.3 Pin the API libraries

**What to do**

Install the API's step 3 libraries with pinned ranges and commit `package-lock.json`: `@nestjs/core` and `@nestjs/common` 11.1.x (stay on 11, because `@nestjs/throttler` 6.5 and `nestjs-pino` 4.6 do not support 12 yet), `@nestjs/platform-express` 11.1.x, `cookie-parser` 1.4.7, `helmet` 8.3.x, `drizzle-orm` 0.45.x with the paired `drizzle-kit` 0.x, `pg` 8.x, `zod` 4.x, `@node-rs/argon2` 2.0.x, `@nestjs/throttler` 6.5.x and `nestjs-pino` 4.6.x with `pino` and `pino-http`. `zod` is also the only dependency of `packages/api-contract` (CONV-015). Confirm the drizzle-kit and pg versions and their advisories first (OI-2, OI-3). No code uses the libraries yet.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1 · ADR-004, ADR-006, ADR-012, ADR-013, CONV-015
- **Where:** `apps/api/package.json`, `packages/api-contract/package.json`, `package-lock.json`
- **Done when:** `npm ls @nestjs/core drizzle-orm zod` shows the pinned majors, and the build, lint and tests still pass
- **Blocked by:** [OI-2](../index.md#open-issues), [OI-3](../index.md#open-issues)
- **Commit:** `SUB-1.1.3: Pin the API libraries`

---

## SUB-1.1.4 Pin the web app libraries

**What to do**

In `apps/web`, pin `react` and `react-dom` 19.2.x, `vite` 8.1.x, `@vitejs/plugin-react` 6.x, `@tanstack/react-router` with `@tanstack/router-plugin` 1.x, `@tanstack/react-query` 5.x, `@tanstack/react-form` 1.x and `tailwindcss` 4.2.x with `@tailwindcss/vite`. If the `@tailwindcss/vite` peer range still excludes Vite 8, use `@tailwindcss/postcss` instead (OI-8). In `vite.config.ts` put the router plugin before the React plugin, add Tailwind, and proxy `/api` to the local API so the session cookie stays first-party (ADR-018). Add `packages/api-contract` as a workspace dependency.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1 · ADR-005, ADR-018, NFR-001
- **Where:** `apps/web/package.json`, `apps/web/vite.config.ts`, `package-lock.json`
- **Done when:** `npm run build --workspace apps/web` succeeds with the router plugin generating `routeTree.gen.ts`, and the build, lint and tests still pass
- **Blocked by:** [OI-8](../index.md#open-issues)
- **Commit:** `SUB-1.1.4: Pin the web app libraries`

---

## SUB-1.1.5 Pin the tablet app libraries

**What to do**

In `apps/tablet`, install `expo-router` and `expo-secure-store` with `npx expo install` so their versions match SDK 58, and pin `@tanstack/react-query` 5.x and `@tanstack/react-form` 1.x with npm. Add `packages/api-contract` as a workspace dependency. Set the Expo Router entry point in `package.json`. The NetInfo package for the online manager is not chosen in step 3 and is not installed here (OI-12).

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1 · ADR-002, ADR-003, ADR-012
- **Where:** `apps/tablet/package.json`, `package-lock.json`
- **Done when:** `npx expo-doctor` reports no version mismatch, and the build, lint and tests still pass
- **Commit:** `SUB-1.1.5: Pin the tablet app libraries`

---

## SUB-1.1.6 Validate the environment variables at API start-up

**What to do**

Create `apps/api/src/infrastructure/config/`: `env.schema.ts` with a Zod schema for `DATABASE_URL` (URL), `OWNER_PASSWORD_HASH` (starts with `$argon2id$`), `SESSION_SECRET` (at least 32 characters), `APP_ORIGIN` (URL), `PORT` (integer), `NODE_ENV` (production, development or test) and `LOG_LEVEL` (default info); `load-config.ts`, which parses `process.env` once and throws an error naming the invalid variables but never their values; and `config.module.ts`, which provides the typed `AppConfig`. This is the only place that reads `process.env` (CONV-012). Add `.env.example` with placeholders such as `<DATABASE_URL>` only.

Unit tests: a valid environment parses; a missing `SESSION_SECRET` or a non-argon2id hash refuses; the error message contains no value.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1 · CONV-012, ADR-013
- **Where:** `apps/api/src/infrastructure/config/`, `apps/api/.env.example`, `apps/api/test/infrastructure/`
- **Done when:** the config unit tests pass and the API refuses to start with `OWNER_PASSWORD_HASH` unset, and the build, lint and tests still pass
- **Commit:** `SUB-1.1.6: Validate the environment variables at start-up`

---

## SUB-1.1.7 Add the Prettier format gate

**What to do**

Add Prettier 3.9.x at the root with `.prettierrc.json` and a `.prettierignore` for `dist`, `routeTree.gen.ts`, the drizzle-kit `meta` folder and Expo build output. Fill the root scripts `format` (`prettier --write .`) and `format:check` (`prettier --check .`). Reformat the scaffold in this commit and change nothing else, because formatting goes in its own commit (CONV-016).

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1 · CONV-016
- **Where:** `.prettierrc.json`, `.prettierignore`, `package.json`
- **Done when:** `npm run format:check` passes, and the build, lint and tests still pass
- **Commit:** `SUB-1.1.7: Add the Prettier format gate`

---

## SUB-1.1.8 Add the ESLint gate with the size warnings

**What to do**

Create `eslint.config.js` (ESLint 10 flat config, typescript-eslint 8.65+) with per-workspace blocks: Nest rules for `apps/api`, React and hooks rules for `apps/web`, the Expo preset for `apps/tablet`. Add the size warnings: for `apps/api` max-lines-per-function 40, max-params 3 and complexity 10 (CONV-007); for the clients max-lines 200 per component file and max-lines-per-function 50 (CONV-026). Add the lint-enforced conventions as restricted imports: `@nestjs/*` banned in `domain` and `application` (CONV-009), `drizzle-orm` and `pg` only in `adapters/persistence` and `infrastructure/database`, `@node-rs/argon2` only in `infrastructure/security` (CONV-010), `process.env` only in `infrastructure/config` (CONV-012), `Date.now()` and argument-less `new Date()` banned in domain and application (CONV-011), and `@react-native-async-storage/async-storage` banned in the tablet (CONV-023). Fill the `lint` script.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1 · CONV-007, CONV-009, CONV-010, CONV-011, CONV-012, CONV-023, CONV-026
- **Where:** `eslint.config.js`, `package.json`
- **Done when:** `npm run lint` passes on the scaffold, and a probe file importing `drizzle-orm` from a domain folder (not committed) is reported, and the build, lint and tests still pass
- **Commit:** `SUB-1.1.8: Add the ESLint gate with the size warnings`

---

## SUB-1.1.9 Add the typecheck gate

**What to do**

Setup work for the step 3 quality gate `npm run typecheck`. Give every workspace a `typecheck` script (`tsc --noEmit -p tsconfig.json`, with the Expo tsconfig for the tablet) and make the root `typecheck` script run them all with `--workspaces --if-present`. All workspaces extend `tsconfig.base.json` with `strict: true`.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1 · ADR-001 (setup: step 3 quality gate `npm run typecheck`)
- **Where:** `package.json`, `apps/*/package.json`, `packages/api-contract/package.json`
- **Done when:** `npm run typecheck` passes for all four workspaces, and the build, lint and tests still pass
- **Commit:** `SUB-1.1.9: Add the typecheck gate`

---

## SUB-1.1.10 Add the API test runner

**What to do**

Add Vitest 4.x to `apps/api` and `packages/api-contract`. In `apps/api/vitest.config.ts`, use `unplugin-swc` with `@swc/core` so Nest decorators get their metadata, and define two projects: unit tests `test/**/*.spec.ts` (script `test`) and integration tests `test/**/*.int-spec.ts` (script `test:integration`). Add `supertest` 7.x for HTTP tests. Add one smoke spec that compiles a Nest testing module with a decorated provider, which proves `unplugin-swc` works with Vitest 4 (OI-4), and one supertest call against it (OI-5).

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1 · CONV-014
- **Where:** `apps/api/vitest.config.ts`, `apps/api/test/smoke.spec.ts`, `packages/api-contract/vitest.config.ts`
- **Done when:** `npm run test --workspace apps/api` runs the smoke spec green, and the build, lint and tests still pass
- **Blocked by:** [OI-4](../index.md#open-issues), [OI-5](../index.md#open-issues)
- **Commit:** `SUB-1.1.10: Add the API test runner`

---

## SUB-1.1.11 Add the web component test runner

**What to do**

Configure Vitest in `apps/web` with the jsdom environment, `@testing-library/react` 16.x and the setup file for matchers. The conventions' example uses `user.click` and `toBeVisible`, which need `@testing-library/user-event` and `@testing-library/jest-dom`; confirm all versions under OI-9 before pinning. Add one smoke component test that renders a button and finds it by role (CONV-025).

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1 · CONV-025
- **Where:** `apps/web/vitest.config.ts`, `apps/web/src/test/setup.ts`, `apps/web/package.json`
- **Done when:** `npm run test --workspace apps/web` runs the smoke test green, and the build, lint and tests still pass
- **Blocked by:** [OI-9](../index.md#open-issues)
- **Commit:** `SUB-1.1.11: Add the web component test runner`

---

## SUB-1.1.12 Add the tablet component test runner

**What to do**

Run `npx expo install jest-expo jest @types/jest --dev` in `apps/tablet`, add `@testing-library/react-native` 14 or later (13.x conflicts with Expo Router), set the `jest-expo` preset in the jest config and add the `test` script. Add one smoke test that renders a `Pressable` with an accessibility label and finds it by role (CONV-025).

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1 · CONV-025
- **Where:** `apps/tablet/jest.config.js`, `apps/tablet/package.json`, `apps/tablet/src/smoke.test.tsx`
- **Done when:** `npm run test --workspace apps/tablet` runs the smoke test green, and the build, lint and tests still pass
- **Commit:** `SUB-1.1.12: Add the tablet component test runner`

---

## SUB-1.1.13 Add the Playwright end-to-end runner

**What to do**

Add `@playwright/test` 1.65.x to `apps/web` (read its 11 breaking changes before pinning). Create `playwright.config.ts` with two projects, a desktop Chrome project and an iPad landscape device project (NFR-001), and a `webServer` that serves the built web app. Add the `e2e` script in `apps/web` and point the root `e2e:web` at it. Add one smoke spec that opens `/` and checks the page title. Starting the API with a migrated, seeded PostgreSQL is added in SUB-1.6.8, not here.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1 · NFR-001, CONV-025
- **Where:** `apps/web/playwright.config.ts`, `apps/web/e2e/smoke.spec.ts`, `apps/web/package.json`
- **Done when:** `npm run e2e --workspace apps/web` passes the smoke spec on both projects, and the build, lint and tests still pass
- **Commit:** `SUB-1.1.13: Add the Playwright end-to-end runner`

---

## SUB-1.1.14 Add the Maestro flow runner

**What to do**

Create `apps/tablet/.maestro/` with a `config.yaml` and a smoke flow `smoke.yaml` that launches the app and sees its first screen. Document in `apps/tablet/README.md` how to run `maestro test apps/tablet/.maestro` against a development build on an Android tablet emulator and an iPad simulator. Confirm the current Maestro CLI version and pin it in the README and later in CI (OI-10).

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1 · NFR-001, CONV-025
- **Where:** `apps/tablet/.maestro/`, `apps/tablet/README.md`
- **Done when:** `maestro test apps/tablet/.maestro/smoke.yaml` passes on an Android tablet emulator, and the build, lint and tests still pass
- **Blocked by:** [OI-10](../index.md#open-issues)
- **Commit:** `SUB-1.1.14: Add the Maestro flow runner`

---

## SUB-1.1.15 Add the pre-commit hook

**What to do**

Wire the two step 3 pre-commit gates without a new library: `.githooks/pre-commit` runs `npx prettier --check` and `npx eslint --max-warnings=-1` on the staged files (`git diff --cached --name-only --diff-filter=ACM`), and a root `prepare` script runs `git config core.hooksPath .githooks`. The hook must handle an empty file list without failing.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1 · CONV-016 (setup: step 3 pre-commit quality gates)
- **Where:** `.githooks/pre-commit`, `package.json`
- **Done when:** staging a badly formatted file and running `git commit` is refused by the hook, and the build, lint and tests still pass
- **Commit:** `SUB-1.1.15: Add the pre-commit hook`

---

## SUB-1.1.16 Add the backend boundary rules

**What to do**

Add dependency-cruiser 18.x and `.dependency-cruiser.cjs` with the backend rules from step 3 `boundary_enforcement`: `domain-imports-nothing` (no imports outside the domain folders, and no npm or core modules), `application-only-domain`, `adapters-not-infrastructure`, `only-infrastructure-imports-modules`, `api-contract-standalone` (only zod), `module-public-api-only` (Sales reaches Catalogue only through `catalogue/index.ts`, and only from `sales/adapters/catalogue-lookup`) and `no-circular`. Use the `config_hint` patterns as given. Fill the root `depcruise` script with `npx depcruise apps packages --config .dependency-cruiser.cjs`.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1 · ADR-009, ADR-010, CONV-004, CONV-009, CONV-015
- **Where:** `.dependency-cruiser.cjs`, `package.json`
- **Done when:** `npm run depcruise` passes, and a probe import from a domain file to `drizzle-orm` (not committed) is reported as `domain-imports-nothing`, and the build, lint and tests still pass
- **Commit:** `SUB-1.1.16: Add the backend boundary rules`

---

## SUB-1.1.17 Add the web boundary rules

**What to do**

Add the web rules from `boundary_enforcement` to `.dependency-cruiser.cjs`: `web-features-allowed` (features, routes and app never import `apps/api` or `apps/tablet`) with feature isolation (a feature imports no other feature's internals), `web-ui-pure` (ui imports no features, routes, app, api-client or api-contract) and `web-api-client-only-contract`.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1 · ADR-003, ADR-005, CONV-017, CONV-018
- **Where:** `.dependency-cruiser.cjs`
- **Done when:** `npm run depcruise` passes, and a probe import from `apps/web/src/ui` to `packages/api-contract` (not committed) is reported, and the build, lint and tests still pass
- **Commit:** `SUB-1.1.17: Add the web boundary rules`

---

## SUB-1.1.18 Add the tablet boundary rules

**What to do**

Add the tablet rules from `boundary_enforcement`: `tablet-features-allowed` with feature isolation, `tablet-ui-pure`, `tablet-api-client-only-contract`, and `secure-store-only-in-api-client`, so only `apps/tablet/src/api-client/` may import `expo-secure-store` (CONV-023).

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1 · ADR-002, ADR-012, CONV-023
- **Where:** `.dependency-cruiser.cjs`
- **Done when:** `npm run depcruise` passes, and a probe import of `expo-secure-store` from a tablet feature (not committed) is reported, and the build, lint and tests still pass
- **Commit:** `SUB-1.1.18: Add the tablet boundary rules`

---

## SUB-1.1.19 Add the CI workflow

**What to do**

Add the CI pipeline for the CI system chosen under OI-13. It runs the blocking step 3 `ci` gates in order: `npm ci`, `npm run format:check`, `npm run lint`, `npm run typecheck`, `npx depcruise apps packages --config .dependency-cruiser.cjs`, `npm run test --workspaces --if-present`, `npm run test:integration --workspace apps/api` (needs Docker for Testcontainers), `npm run build --workspaces --if-present`, `npm run e2e --workspace apps/web` and `npm audit --omit=dev --audit-level=high`. The Maestro run is non-blocking and runs only before a tablet release. Secrets are referenced by name only.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1 · CONV-014 (setup: step 3 `ci` quality gates)
- **Where:** the CI configuration folder of the chosen system, `package.json`
- **Done when:** a pull request run shows every gate as its own green step, and the build, lint and tests still pass
- **Blocked by:** [OI-13](../index.md#open-issues)
- **Commit:** `SUB-1.1.19: Add the CI workflow`
