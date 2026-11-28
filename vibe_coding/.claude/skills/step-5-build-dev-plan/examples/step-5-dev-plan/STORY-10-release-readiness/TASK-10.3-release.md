# TASK-10.3 Prepare the release: gates green on main, configuration in place

[EPIC-1 Inventory management](../index.md) › STORY-10 Release readiness › TASK-10.3

> As the product owner, I expect that every non-functional requirement and the definition of done to be checked in CI before release so that the release is safe to ship.

- Requirement: none
- Use case: none · Endpoints: none
- Previous: [TASK-10.2](../STORY-10-release-readiness/TASK-10.2-definition-of-done.md)

## Sub-tasks

- [ ] [SUB-10.3.1](#sub-1031-run-every-quality-gate-in-ci-on-the-main-branch) Run every quality gate in CI on the main branch
- [ ] [SUB-10.3.2](#sub-1032-provide-the-environment-variables-in-the-target-environment-with-the-three-secrets-in-a-secret-store) Provide the environment variables in the target environment, with the three secrets in a secret store

---

## SUB-10.3.1 Run every quality gate in CI on the main branch

**What to do**

On the main branch, run the full CI workflow: lint, type check, dependency rules, unit tests, integration tests and build. Every gate must pass with no skipped tests, apart from those blocked by an open issue, which must be listed.

- **Refs:** EPIC-1 › STORY-10 › TASK-10.3
- **Where:** `.github/workflows/ci.yml`
- **Done when:** Lint, type check, dependency rules, unit tests, integration tests and build all pass, and the build, lint and tests still pass
- **Commit:** `SUB-10.3.1: Run every quality gate in CI on the main branch`

---

## SUB-10.3.2 Provide the environment variables in the target environment, with the three secrets in a secret store

**What to do**

Provide DATABASE_URL, OIDC_ISSUER_URL, OIDC_CLIENT_ID, OIDC_CLIENT_SECRET and SESSION_SECRET in the target environment. The three secrets go in a secret store, never in files or the repository. Then start the API there, and check that the start-up check from SUB-1.1.4 passes. Blocked until a deployment target is chosen (OI-7).

- **Refs:** EPIC-1 › STORY-10 › TASK-10.3
- **Where:** deployment configuration
- **Done when:** The API starts there and the start-up check passes, and the build, lint and tests still pass
- **Blocked by:** OI-7 (see [open issues](../index.md#open-issues))
- **Commit:** `SUB-10.3.2: Provide the environment variables in the target environment`
