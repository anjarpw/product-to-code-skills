# Example run of /step-3-refined-technical-guideline

Input: [../../step-2-architecturize/examples/step-2-architecture.json](../../step-2-architecturize/examples/step-2-architecture.json). Output: [step-3-implementation-detail.json](step-3-implementation-detail.json).
Illustrative only: never copy this content into a real output. Versions were checked with a web search on 2026-11-28; a real run checks again.

## 1. Aspects derived from the PRD and architecture
The framework (NestJS) and database were decided in step 2, so they are not aspects here.

| Aspect | Driven by |
|---|---|
| orm (with migrations) | ADR-002, ADR-003 (row locks) |
| validation | ADR-001 (shared schemas), API request bodies |
| auth (OpenID Connect client) | ADR-005 |
| server state (frontend) | features layer calls the API |
| testing | testing_strategy |

`getAvailableAspects("javascript", "nestjs")` and `getAvailableAspects("javascript", "react")` serve as a checklist; nothing on them is missing from this list. The user adds nothing and removes nothing.

## 2. Loop, one aspect at a time (shown for orm)
1. `getSpecificLibraryOptions("javascript", "orm", "nestjs")` returns `["typeorm", "prisma", "drizzle", "mikro-orm", "sequelize"]`: the NestJS presets first, then the language-wide ones.
2. **Filter.** All five support PostgreSQL. ADR-003 needs `SELECT ... FOR UPDATE` inside a transaction: Drizzle and TypeORM expose row locks in their query APIs, while Prisma needs raw SQL for it. Nothing is in a manifest yet.
3. **Ask.** "ADR-003 locks stock rows during each movement. Which ORM? Drizzle (recommended: row locks in the typed query builder, SQL-like) / TypeORM / Prisma (raw SQL for locks) / MikroORM", naming Sequelize in the question. The user picks Drizzle.
4. **Validate** with a web search: latest stable version, license, maintenance, known advisories. It passes, so it is recorded with `verified: true`.

Two aspects show the other outcomes:
- **auth:** sources disagreed on the latest version of `openid-client`, so it is recorded with `verified: false` and a note to confirm before installing.
- **testing:** no version was checked in this run, so `verified` is false.

## 3. Folder structure
1. `getAvailableScaffoldingOptionsForProject` with every `wizard_answers` tag plus the language and ORM: `["fullstack", "react", "vite", "spa", "nodejs", "nestjs", "monorepo", "backend-frontend-same-language", "postgresql", "relational", "row-locking", "oidc", "sso", "clean-architecture", "ddd-tactical", "idempotency", "typescript", "drizzle"]`.
2. The only result is `MonorepoNextJS-threeLayer`, score 0.28: it matches 5 terms and misses 13, including `vite`, `nestjs` and `clean-architecture`.
3. **Ask.** "The only scaffold is built for one Next.js app with three layers, while this design is React with Vite plus NestJS with Clean Architecture. Use it?" Options: "None, derive from step-2-architecture.json" (recommended) / `MonorepoNextJS-threeLayer`. The user picks None.
4. Claude derives the folders from `structure.layers`, the monorepo layout and each framework's conventions, and maps every layer to a folder.

## 4. Conventions and enforcement
Conventions cite the principle they come from, such as "(3.10)". Each layer rule gets an enforcement entry, here dependency-cruiser rules run in CI. Then Claude shows the library list, waits for approval and writes the file, without installing anything.
