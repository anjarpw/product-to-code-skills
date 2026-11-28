# TASK-1.1 Scaffold the monorepo from the chosen template, with pinned versions and every quality gate

[EPIC-1 Inventory management](../index.md) › STORY-1 Setup › TASK-1.1

> As the development team, I want that the repository to be scaffolded with its domain model, contracts, database and sign-in in place, with every gate green, so that each story can be built test first, from the inside out.

- Requirement: none
- Use case: none · Endpoints: none
- Next: [TASK-1.2](../STORY-01-setup/TASK-1.2-domain-model.md)

## Sub-tasks

- [ ] [SUB-1.1.1](#sub-111-scaffold-the-monorepo-from-monorepo-reactvite-nestjs-cleanarchitecture) Scaffold the monorepo from Monorepo-ReactVite-NestJS-CleanArchitecture
- [ ] [SUB-1.1.2](#sub-112-pin-nodejs-2212-and-the-verified-libraries-nestjscore-1213-drizzle-orm-0453-zod-467-tanstackreact-query-51014) Pin Node.js 22.12 and the verified libraries: @nestjs/core 12.1.3, drizzle-orm 0.45.3, zod 4.6.7, @tanstack/react-query 5.101.4
- [ ] [SUB-1.1.3](#sub-113-confirm-and-pin-the-versions-of-openid-client-and-vitest) Confirm and pin the versions of openid-client and vitest
- [ ] [SUB-1.1.4](#sub-114-validate-the-environment-variables-at-start-up-database_url-oidc_issuer_url-oidc_client_id-oidc_client_secret-session_secret) Validate the environment variables at start-up: DATABASE_URL, OIDC_ISSUER_URL, OIDC_CLIENT_ID, OIDC_CLIENT_SECRET, SESSION_SECRET
- [ ] [SUB-1.1.5](#sub-115-run-lint-on-pre-commit-npm-run-lint---workspaces) Run lint on pre-commit: npm run lint --workspaces
- [ ] [SUB-1.1.6](#sub-116-run-the-type-check-in-ci-npm-run-typecheck---workspaces) Run the type check in CI: npm run typecheck --workspaces
- [ ] [SUB-1.1.7](#sub-117-run-unit-tests-in-ci-npm-test---workspaces) Run unit tests in CI: npm test --workspaces
- [ ] [SUB-1.1.8](#sub-118-run-integration-tests-in-ci-against-a-postgresql-service-npm-run-testintegration--w-appsapi) Run integration tests in CI against a PostgreSQL service: npm run test:integration -w apps/api
- [ ] [SUB-1.1.9](#sub-119-run-the-build-in-ci-npm-run-build---workspaces) Run the build in CI: npm run build --workspaces
- [ ] [SUB-1.1.10](#sub-1110-add-the-backend-boundary-rules-domain-imports-nothing-outside-domain-application-only-domain-adapters-only-application-domain-and-shared-schemas-only-infrastructure-wires-ports-to-adapters-shared-schemas-imports-nothing) Add the backend boundary rules: domain imports nothing outside domain; application only domain; adapters only application, domain and shared-schemas; only infrastructure wires ports to adapters; shared-schemas imports nothing
- [ ] [SUB-1.1.11](#sub-1111-add-the-frontend-boundary-rules-and-the-dependency-gate-in-ci-features-use-only-ui-api-client-and-shared-schemas-ui-and-api-client-stay-independent-nothing-imports-the-api-app) Add the frontend boundary rules and the dependency gate in CI: features use only ui, api-client and shared-schemas; ui and api-client stay independent; nothing imports the api app

---

## SUB-1.1.1 Scaffold the monorepo from Monorepo-ReactVite-NestJS-CleanArchitecture

**What to do**

Generate the monorepo the way the `Monorepo-ReactVite-NestJS-CleanArchitecture` scaffold describes: an npm workspaces root with `apps/web` (from `npm create vite` with the react-ts template), `apps/api` (from `nest new`) and `packages/shared`. Keep every file the generators create, and add only the root `package.json` with a `workspaces` field and a script per gate (`lint`, `typecheck`, `test`, `test:integration`, `build`).

Do not add any feature code, layers or libraries beyond what the generators install. This commit only proves that the three workspaces build together.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1 · ADR-001, ADR-006
- **Where:** `package.json`, `apps/web`, `apps/api`, `packages/shared`
- **Done when:** `npm run build --workspaces` passes on the empty apps, and the build, lint and tests still pass
- **Commit:** `SUB-1.1.1: Scaffold the monorepo`

---

## SUB-1.1.2 Pin Node.js 22.12 and the verified libraries: @nestjs/core 12.1.3, drizzle-orm 0.45.3, zod 4.6.7, @tanstack/react-query 5.101.4

**What to do**

Set the Node.js version to 22.12 in an `.nvmrc` file and in the `engines` field of every `package.json`. Install the four libraries step 3 verified, at exactly these versions: `@nestjs/core` 12.1.3 and `drizzle-orm` 0.45.3 in `apps/api`, `zod` 4.6.7 in `packages/shared`, and `@tanstack/react-query` 5.101.4 in `apps/web`. Use exact versions, not ranges.

Commit the lockfile with them. Nothing imports the libraries yet; that happens in later sub-tasks.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1 · ADR-001
- **Where:** `package.json`, `apps/*/package.json`, `package-lock.json`
- **Done when:** `npm ci` installs exactly these versions, and the build, lint and tests still pass
- **Commit:** `SUB-1.1.2: Pin Node.js 22.12 and the verified libraries`

---

## SUB-1.1.3 Confirm and pin the versions of openid-client and vitest

**What to do**

Step 3 recorded `openid-client` as 6.x and `vitest` without a version, both unverified (OI-4). Look both up on the npm registry, pick the latest stable release that supports Node.js 22, and install them at that exact version: `openid-client` in `apps/api`, and `vitest` as a dev dependency in every workspace.

Write the chosen versions and the date you checked them in the commit message, so the decision can be traced.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1
- **Where:** `apps/api/package.json`, `package-lock.json`
- **Done when:** Both versions are checked on the npm registry and pinned, and the build, lint and tests still pass
- **Blocked by:** OI-4 (see [open issues](../index.md#open-issues))
- **Commit:** `SUB-1.1.3: Confirm and pin the versions of openid-client and vitest`

---

## SUB-1.1.4 Validate the environment variables at start-up: DATABASE_URL, OIDC_ISSUER_URL, OIDC_CLIENT_ID, OIDC_CLIENT_SECRET, SESSION_SECRET

**What to do**

Add a configuration module in `apps/api/src/infrastructure/config.ts` that reads DATABASE_URL, OIDC_ISSUER_URL, OIDC_CLIENT_ID, OIDC_CLIENT_SECRET and SESSION_SECRET from the environment, checks them with a schema, and returns a typed, frozen object. When one is missing or malformed, the API must refuse to start with a message that names the variable but never prints its value.

Add `.env.example` with every variable and a placeholder value, and a unit test for one missing and one malformed variable. DATABASE_URL, OIDC_CLIENT_SECRET and SESSION_SECRET are secrets: never give them real values in the example.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1
- **Where:** `apps/api/src/infrastructure/config.ts`, `.env.example`
- **Done when:** The API refuses to start, naming the variable, when one is missing; a unit test covers it, and the build, lint and tests still pass
- **Commit:** `SUB-1.1.4: Validate the environment variables at start-up`

---

## SUB-1.1.5 Run lint on pre-commit: npm run lint --workspaces

**What to do**

Add a pre-commit hook that runs `npm run lint --workspaces` and blocks the commit when it fails. Use the linter configuration the generators created, without new rules beyond what is needed to lint TypeScript in all three workspaces.

Prove it once: stage a file with a lint error and check that the commit is refused, then remove it.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1
- **Where:** `.husky/`, `.github/workflows/ci.yml`
- **Done when:** A deliberate lint error blocks the commit, and the build, lint and tests still pass
- **Commit:** `SUB-1.1.5: Run lint on pre-commit`

---

## SUB-1.1.6 Run the type check in CI: npm run typecheck --workspaces

**What to do**

Add a CI workflow, `.github/workflows/ci.yml`, that installs with `npm ci` and runs `npm run typecheck --workspaces` on every push and pull request. Add the `typecheck` script to each workspace (`tsc --noEmit`).

The job must fail the pipeline on any type error. Later gates are added to the same workflow, one per sub-task.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1
- **Where:** `.github/workflows/ci.yml`
- **Done when:** A deliberate type error blocks the pipeline, and the build, lint and tests still pass
- **Commit:** `SUB-1.1.6: Run the type check in CI`

---

## SUB-1.1.7 Run unit tests in CI: npm test --workspaces

**What to do**

Add a step to the CI workflow that runs `npm test --workspaces`. Each workspace's `test` script runs vitest once, without watch mode. With no tests yet, vitest must still pass, so allow an empty test run.

The step must block the pipeline when any test fails.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1
- **Where:** `.github/workflows/ci.yml`
- **Done when:** A deliberate failing unit test blocks the pipeline, and the build, lint and tests still pass
- **Commit:** `SUB-1.1.7: Run unit tests in CI`

---

## SUB-1.1.8 Run integration tests in CI against a PostgreSQL service: npm run test:integration -w apps/api

**What to do**

Add a CI job that starts a PostgreSQL 16 service container and runs `npm run test:integration -w apps/api` against it, with DATABASE_URL pointing at the service. Integration tests live in `apps/api/test/integration/` and are excluded from the unit test run.

There are no integration tests yet, so this job only proves the wiring. The harness itself comes in SUB-1.4.5.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1
- **Where:** `.github/workflows/ci.yml`
- **Done when:** A deliberate failing integration test blocks the pipeline, and the build, lint and tests still pass
- **Commit:** `SUB-1.1.8: Run integration tests in CI against a PostgreSQL service`

---

## SUB-1.1.9 Run the build in CI: npm run build --workspaces

**What to do**

Add a step to the CI workflow that runs `npm run build --workspaces` after the tests, so a pull request cannot merge when any workspace fails to build. The build must use the same Node.js version as `.nvmrc`.

This is the last gate in TASK-1.1. After it, every later commit is checked by lint, type check, unit tests, integration tests, the dependency rules and the build.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1
- **Where:** `.github/workflows/ci.yml`
- **Done when:** A deliberate build error blocks the pipeline, and the build, lint and tests still pass
- **Commit:** `SUB-1.1.9: Run the build in CI`

---

## SUB-1.1.10 Add the backend boundary rules: domain imports nothing outside domain; application only domain; adapters only application, domain and shared-schemas; only infrastructure wires ports to adapters; shared-schemas imports nothing

**What to do**

Add dependency-cruiser with one rule per backend layer rule in step 3:
- `domain` imports nothing outside domain.
- `application` imports only domain.
- `adapters` import only application, domain and shared-schemas.
- Only `infrastructure` wires ports to adapters.
- `shared-schemas` imports nothing in the project.

Point the rules at the folders from step 3's folder structure, even though most of them are still empty. Check that each rule works by adding a deliberately wrong import, running `npx depcruise apps packages`, and seeing it fail. Do not commit those test imports.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1
- **Where:** `.dependency-cruiser.cjs`
- **Done when:** `npx depcruise apps packages` fails on a deliberate bad import in each layer, and the build, lint and tests still pass
- **Commit:** `SUB-1.1.10: Add the backend boundary rules`

---

## SUB-1.1.11 Add the frontend boundary rules and the dependency gate in CI: features use only ui, api-client and shared-schemas; ui and api-client stay independent; nothing imports the api app

**What to do**

Add the frontend rules to the same dependency-cruiser configuration: features may import only ui, api-client and shared-schemas; ui and api-client import nothing else in the project; nothing in `apps/web` imports `apps/api`. Then add `npx depcruise apps packages` as a blocking step in the CI workflow.

As with the backend rules, prove each rule with a deliberately wrong import that you do not commit.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.1 · CONV-005
- **Where:** `.dependency-cruiser.cjs`, `.github/workflows/ci.yml`
- **Done when:** `npx depcruise apps packages` runs in CI and fails on a deliberate bad import, and the build, lint and tests still pass
- **Commit:** `SUB-1.1.11: Add the frontend boundary rules and the dependency gate in`
