# Graph Report - product-to-code-skills  (2026-12-03)

## Corpus Check
- 257 files · ~228,439 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 21 file(s) not represented in the graph (top: .css 16, (none) 3, .csv 1)

## Summary
- 1802 nodes · 2980 edges · 150 communities (130 shown, 20 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 23 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fc061b91`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- prototype.js
- [[...path]]/page.tsx
- local-fs.ts
- TASK-3.1 Backend: create, rename, list and remove categories through /api/categories, refusing a name taken in any letter case and a category that still has SKUs
- definitions.ts
- ui-wizard/package.json
- JsonView.tsx
- step-2-architecture/output.types.ts
- Generate the prototype
- Submissions
- Markdown.tsx
- workspace-service.ts
- workspace-progress.tsx
- file-tab.tsx
- TASK-2.3 Frontend: maintain SKUs in the tablet app with the same list and form, sending the bearer token
- server.ts
- configuration.ts
- Contents
- TASK-1.1 Full stack: scaffold the npm-workspaces monorepo from Monorepo-ReactVite-NestJS-CleanArchitecture, add the Expo tablet app, pin the step 3 libraries and put every quality gate in place
- Contents
- Contents
- claude-jobs.ts
- stage.tsx
- compilerOptions
- TASK-1.2 Model the domain in plain TypeScript: entities, value objects and errors
- deliverables-stage.tsx
- TASK-5.1 Backend: start, change and look up sales through /api/sales, with the Sale aggregate recomputing the subtotal under a row lock and a sequence giving each sale its number
- TASK-1.5 Backend: sign-in, actor guard, error mapping, idempotency and logging
- step-1-req-refinement/output.types.ts
- EPIC-1 Inventory management
- product-to-code-skills
- dev-plan-stage.tsx
- TASK-2.1 Backend: create and update SKUs through POST and PATCH /api/skus, with the unique code enforced by the database
- Build the development plan
- TASK-1.3 Full stack: lay out the folders per domain and write the api-contract schemas, the ports, and use case and adapter classes that throw NotImplementedError, wired in one composition root
- requirement-stage.tsx
- TASK-9.2 Frontend: cancel an open sale from the web till after a confirmation, and show a paid or cancelled sale without any edit controls
- TASK-6.1 Backend: give, replace or remove a line discount through /api/sales/{saleId}/lines/{lineId}/discount, computed by Money in whole rupiah with half-up rounding and never above the line amount
- FolderDialog
- Technical Requirement Document: Point of Sale MVP
- TASK-1.5 Backend: owner sign-in with one server session for the cookie and the bearer token, a global session guard with the origin check, error mapping, request logging and the HTTP bootstrap
- TASK-4.1 Backend: hide or offer a SKU through PUT /api/skus/{skuId}/availability, and let the till find and add only active SKUs through /api/sellable-skus and POST /api/sales/{saleId}/lines under a row lock
- cleancode MCP server
- step-3-implementation-detail/output.types.ts
- TASK-1.1 Scaffold the monorepo from the chosen template, with pinned versions and every quality gate
- Refined product requirements: point of sale for a café or food counter
- TASK-8.1 Backend: record one full payment per sale through POST /api/sales/{saleId}/payment, locking the sale row, allocating the sale discount to the lines and returning the receipt in one transaction
- types.ts
- Extract PRD
- TASK-1.3 Lay out the folders and contracts, with every class throwing a not-implemented error
- TASK-1.2 Backend: model the Catalogue and Sales domains in plain TypeScript, with value objects, errors and aggregate stubs whose behaviour throws NotImplementedError
- TASK-2.1 Backend: create, change and browse SKUs through /api/skus, refusing a taken code or barcode in the use case and again through the unique indexes of skus
- TASK-7.2 Frontend: give, replace and remove a sale discount on the web till from the totals panel
- ChecklistField.tsx
- TASK-1.4 Backend: prepare PostgreSQL with the Drizzle schema, the first migrations with their CHECK constraints, the transaction runner, the Testcontainers harness and a development seed
- 5. Requirements
- TASK-4.2 Frontend: toggle a SKU's availability in the web SKU list and search only sellable SKUs on the web till
- Refined technical guideline
- Generate the API contract and its TypeScript types
- Architecturize
- TASK-1.6 Frontend: build the web app shell with the typed fetch client, formatters, touch-sized ui primitives, TanStack Router and Query providers, sign-in and the protected layout
- cleancode/package.json
- IdDetailProvider.tsx
- answers.ts
- ID notation
- Inventory management: product requirements
- TASK-1.4 Prepare PostgreSQL: schema, first migration, roles and test harness
- TASK-3.1 Backend: create and update locations through POST and PATCH /api/locations, refusing to deactivate one that holds stock
- 4.2 Entities
- TASK-11.2 Frontend: show one WIB day's sales report in the web app, chosen with a date search parameter
- README.md
- TASK-9.1 Backend: cancel an open sale through POST /api/sales/{saleId}/cancellation and prove that a paid sale refuses every change under the row lock
- Example run of /step-2-architecture
- Generate the refined PRD
- Generate the technical requirement document
- TASK-4.1 Backend: record a receipt through POST /api/receipts, locking the stock row in one transaction
- TASK-1.7 Frontend: build the Expo tablet app shell with the bearer-token fetch client and secure token store, formatters, ui theme, providers, sign-in and the protected stack
- Generate deliverables
- TASK-7.1 Backend: give, replace or remove a sale discount through /api/sales/{saleId}/discount, applied after line discounts, rounded half up to whole rupiah and never above the subtotal
- TASK-10.1 Check each non-functional requirement with a test that measures it
- TASK-3.3 Frontend: maintain categories in the tablet app on one screen with list, create, rename and remove
- GENERAL_QUESTIONER
- TASK-2.2 Frontend: maintain SKUs in the web app with a filtered SKU list and a SKU form validated by the api-contract schemas
- Example run of /step-3-implementation-detail
- Generate migration scripts
- TASK-5.1 Backend: record an issue through POST /api/issues, refusing more than is on hand even under concurrent requests
- TASK-6.1 Backend: record a transfer through POST /api/transfers as two paired movements, locking both rows in a fixed order
- TASK-7.1 Backend: record an adjustment through POST /api/adjustments as the difference from the count, managers only
- TASK-8.1 Backend: serve stock levels and movements through GET /api/stock-levels and /api/movements, filtered and paged
- TASK-10.2 Confirm the definition of done by running the criteria behind each item
- useWorkspaces
- plan.types.ts
- PostgreSQL migrations
- TASK-6.3 Frontend: give, replace and remove a line discount on the tablet till with a percentage or rupiah form per line
- react
- TASK-3.2 Frontend: maintain categories in the web app on one screen with list, create, rename and remove
- text-form.tsx
- TASK-12.1 Full stack: check each non-functional requirement with a repeatable test or recorded evidence before release
- [name]/actions.ts
- TASK-8.2 Frontend: stock and history screens in the stock feature, then check the story end to end
- Format of the step 5 outputs
- TASK-10.2 Frontend: show the receipt on the web app right after payment and again from a paid-sale lookup on the till
- local-fs: pick a local folder in a Next.js page
- TASK-10.3 Frontend: show the receipt on the tablet right after payment and again from a paid-sale lookup on the till
- TASK-6.2 Frontend: give, replace and remove a line discount on the web till with a percentage or rupiah form per line
- TASK-11.1 Backend: report one WIB day's paid sales through GET /api/reports/daily-sales, summing stored whole-rupiah amounts in grouped PostgreSQL queries so every breakdown adds up to the day's total
- TASK-1.6 Frontend: application shell and API client
- JsonTree.tsx
- Select
- TASK-2.2 Frontend: SKU screen in the skus feature, then check the story end to end
- TASK-3.2 Frontend: location screen in the locations feature, then check the story end to end
- TASK-4.2 Frontend: receive form in the movements feature, sending an idempotency key, then check the story end to end
- TASK-5.2 Frontend: issue form that shows the available quantity when refused, then check the story end to end
- TASK-6.2 Frontend: transfer form in the movements feature, then check the story end to end
- TASK-7.2 Frontend: adjustment form with a required reason, then check the story end to end
- TASK-9.1 Backend: keep the ledger append-only in the port, the API and the database role
- 10. Code organisation
- TASK-8.2 Frontend: record a cash, card or QR / e-wallet payment from the web till's payment panel and reload the sale before any retry
- ChoiceField.tsx
- TASK-7.3 Frontend: give, replace and remove a sale discount on the tablet till from the totals panel
- TASK-10.1 Backend: return the stored receipt of a paid sale through GET /api/sales/{saleId}/receipt, identical to the one returned at payment
- TASK-12.2 Full stack: run the tests behind each definition-of-done item and tick it with a link to the CI run
- 12. Risks and open items
- 4. Domain and data model
- 5. API
- TASK-12.3 Full stack: release with every quality gate green in CI, the environment variables filled on the platform and in the Expo build profiles, and the tablet app built for internal distribution
- ui-wizard/README.md
- ProportionField
- questions.ts
- 7. Constraints and assumptions
- 3. Stack and decisions
- aicontext-outputs.md
- rules/clean-architecture.md
- rules/clean-code.md
- commits.md
- rules/domain-driven-design.md
- .mcp.json
- prototype/README.md
- CLAUDE.md
- AGENTS.md
- eslint.config.mjs

## God Nodes (most connected - your core abstractions)
1. `react` - 37 edges
2. `substepConfig()` - 23 edges
3. `Contents` - 21 edges
4. `Contents` - 21 edges
5. `Contents` - 21 edges
6. `TASK-1.1 Full stack: scaffold the npm-workspaces monorepo from Monorepo-ReactVite-NestJS-CleanArchitecture, add the Expo tablet app, pin the step 3 libraries and put every quality gate in place` - 21 edges
7. `showCall()` - 18 edges
8. `TASK-5.1 Backend: start, change and look up sales through /api/sales, with the Sale aggregate recomputing the subtotal under a row lock and a sequence giving each sale its number` - 18 edges
9. `FolderDialog()` - 17 edges
10. `compilerOptions` - 16 edges

## Surprising Connections (you probably didn't know these)
- `ProductRequirementDesc` --references--> `Submissions`  [EXTRACTED]
  agents/.claude/skills/step-1-req-refinement/output.types.ts → agents/.claude/skills/general-questioner/question.types.ts
- `ImplementationDetail` --references--> `Submissions`  [EXTRACTED]
  agents/.claude/skills/step-3-implementation-detail/output.types.ts → agents/.claude/skills/general-questioner/question.types.ts
- `run()` --indirect_call--> `unreachable()`  [INFERRED]
  ui-wizard/src/app/workspaces/[name]/stages/stage.tsx → ui-wizard/src/app/workspaces/[name]/use-workspace-status.ts
- `definingFiles()` --indirect_call--> `parseStepFileName()`  [INFERRED]
  ui-wizard/src/lib/step-commands/definitions.ts → ui-wizard/src/lib/step-commands/step-files.ts
- `Architecture` --references--> `Submissions`  [EXTRACTED]
  agents/.claude/skills/step-2-architecture/output.types.ts → agents/.claude/skills/general-questioner/question.types.ts

## Import Cycles
- None detected.

## Communities (150 total, 20 thin omitted)

### Community 0 - "prototype.js"
Cohesion: 0.06
Nodes (81): addMinutes(), applyRole(), attachTooltip(), blockedReason(), categoryById(), categoryDto(), categoryOptions(), copy() (+73 more)

### Community 1 - "[[...path]]/page.tsx"
Cohesion: 0.28
Nodes (8): Content(), decode(), segmentsOf(), getClaudeFile(), isLocallyHosted(), insideClaude(), listClaudeDir(), readClaudeFile()

### Community 2 - "local-fs.ts"
Cohesion: 0.16
Nodes (27): FolderPicker(), Props, cancelled(), fileExists(), forgetHandle(), FsEntry, isFsAccessSupported(), listDir() (+19 more)

### Community 3 - "TASK-3.1 Backend: create, rename, list and remove categories through /api/categories, refusing a name taken in any letter case and a category that still has SKUs"
Cohesion: 0.13
Nodes (15): SUB-3.1.10 Add the create category endpoint API-006, SUB-3.1.11 Add the rename category endpoint API-007, SUB-3.1.12 Add the remove category endpoint API-008, SUB-3.1.13 Implement DrizzleCategoryRepository, SUB-3.1.1 Write expected-failure unit tests for CreateCategory and RenameCategory, SUB-3.1.2 Write expected-failure unit tests for RemoveCategory and ListCategories, SUB-3.1.3 Write the catalogue fakes, SUB-3.1.4 Implement Category create and rename (+7 more)

### Community 4 - "definitions.ts"
Cohesion: 0.12
Nodes (25): cache, Cached, findDefinition(), indexOf(), ID_PATTERN, ID_PREFIXES, IdPrefix, IDS_IN_TEXT (+17 more)

### Community 5 - "ui-wizard/package.json"
Cohesion: 0.06
Nodes (29): eslint, eslint-config-next, next, react-dom, @types/node, @types/react, @types/react-dom, typescript (+21 more)

### Community 6 - "JsonView.tsx"
Cohesion: 0.15
Nodes (27): DetailButton(), showModal(), Cell(), isEmpty(), isObject(), isPrimitive(), isPrimitiveArray(), isShort() (+19 more)

### Community 7 - "step-2-architecture/output.types.ts"
Cohesion: 0.07
Nodes (29): AccessPolicy, ApiConventions, ApiError, App, CacheEntry, ContentField, ContentType, ContentTypeId (+21 more)

### Community 8 - "Generate the prototype"
Cohesion: 0.20
Nodes (9): Backend-only prototype, Generate the prototype, Inputs, Output, README, Return, Rules, Verify (+1 more)

### Community 9 - "Submissions"
Cohesion: 0.24
Nodes (6): Submissions, Architecture, sampleSubmissions, WizardDemo(), WizardStep(), WizardStepProps

### Community 10 - "Markdown.tsx"
Cohesion: 0.30
Nodes (11): cellsOf(), inline(), isTableStart(), LinkContext, List(), Markdown(), MdLink(), parseBlocks() (+3 more)

### Community 11 - "workspace-service.ts"
Cohesion: 0.05
Nodes (106): cleanChoice(), mcpOn(), runFlags(), substepConfig(), webOn(), aicontextFileNames(), describe(), entriesOf() (+98 more)

### Community 12 - "workspace-progress.tsx"
Cohesion: 0.21
Nodes (19): FileSidebar(), Props, CompleteStage(), configOf(), LockedStage(), resultFileOf(), stageTitle(), actionStage() (+11 more)

### Community 13 - "file-tab.tsx"
Cohesion: 0.17
Nodes (13): FileTab(), parseJson(), OpenPageLink(), claudePathOf(), isClaudeTab(), OpenTabContext, skillOfPath(), instant (+5 more)

### Community 14 - "TASK-2.3 Frontend: maintain SKUs in the tablet app with the same list and form, sending the bearer token"
Cohesion: 0.25
Nodes (6): SUB-2.3.1 Add the tablet SKU hooks, SUB-2.3.2 Build the tablet SKU list screen, SUB-2.3.3 Build the tablet SKU form, SUB-2.3.4 Write the tablet Maestro flow for SKUs, Sub-tasks, TASK-2.3 Frontend: maintain SKUs in the tablet app with the same list and form, sending the bearer token

### Community 15 - "server.ts"
Cohesion: 0.07
Nodes (37): Args, Catalog, catalogPath(), errorText(), fail(), Framework, handle(), Id (+29 more)

### Community 16 - "configuration.ts"
Cohesion: 0.12
Nodes (20): runStep(), AgentStepStage(), MARKS, Props, Tag, tagOf(), Level, Props (+12 more)

### Community 17 - "Contents"
Cohesion: 0.10
Nodes (21): 2.10 Simple data crosses boundaries, 2.11 Ports and adapters, 2.12 One composition root, 2.13 Screaming architecture, 2.14 Separate by reason to change, 2.15 Extend by adding code, 2.16 Component cohesion, 2.17 No dependency cycles (+13 more)

### Community 18 - "TASK-1.1 Full stack: scaffold the npm-workspaces monorepo from Monorepo-ReactVite-NestJS-CleanArchitecture, add the Expo tablet app, pin the step 3 libraries and put every quality gate in place"
Cohesion: 0.10
Nodes (21): SUB-1.1.10 Add the API test runner, SUB-1.1.11 Add the web component test runner, SUB-1.1.12 Add the tablet component test runner, SUB-1.1.13 Add the Playwright end-to-end runner, SUB-1.1.14 Add the Maestro flow runner, SUB-1.1.15 Add the pre-commit hook, SUB-1.1.16 Add the backend boundary rules, SUB-1.1.17 Add the web boundary rules (+13 more)

### Community 19 - "Contents"
Cohesion: 0.10
Nodes (21): 1.10 Readable formatting, 1.11 Objects hide data, structures expose it, 1.12 Law of Demeter, 1.13 Exceptions over error codes, 1.14 Don't return or pass null, 1.15 Errors carry context, 1.16 Wrap third-party code, 1.17 Clean tests (F.I.R.S.T.) (+13 more)

### Community 20 - "Contents"
Cohesion: 0.10
Nodes (21): 3.10 Value object, 3.11 Aggregate, 3.12 Invariants and consistency, 3.13 Aggregate design rules, 3.14 Repository, 3.15 Factory, 3.16 Domain service, 3.17 Application service (+13 more)

### Community 21 - "claude-jobs.ts"
Cohesion: 0.09
Nodes (32): minutes(), number(), RunFacts(), RunningJob(), failureReason(), filesIn(), jobOf(), JobRequest (+24 more)

### Community 23 - "stage.tsx"
Cohesion: 0.22
Nodes (11): getWorkspaceStatus(), complete(), NarrationContext, ICONS, LABELS, StatusIcon(), StatusKind, unreachable() (+3 more)

### Community 24 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 25 - "TASK-1.2 Model the domain in plain TypeScript: entities, value objects and errors"
Cohesion: 0.22
Nodes (9): SUB-1.2.1 Create the value objects Quantity (whole, positive units), SkuCode and LocationCode, SUB-1.2.2 Create the Sku entity with code, name, unit and the active and inactive states, SUB-1.2.3 Create the Location entity with code, name and the active and inactive states, SUB-1.2.4 Create the StockLevel aggregate with on hand and the method signatures receive, issue, transferOut, transferIn and adjustTo, each throwing a not-implemented error, SUB-1.2.5 Create the Movement entity with the five movement types, transfer ID and idempotency key, SUB-1.2.6 Create the User and the actor: role (staff, manager, auditor) and assigned locations, SUB-1.2.7 Create the domain errors from the API error codes: InsufficientStock, SkuInactive, LocationInactive, SameLocation, ReasonRequired, LocationHasStock, SkuCodeTaken, LocationCodeTaken, NotAssigned, Forbidden, Sub-tasks (+1 more)

### Community 26 - "deliverables-stage.tsx"
Cohesion: 0.31
Nodes (8): generateDeliverable(), DeliverableRow(), DeliverablesStage(), KINDS, RowProps, deliverableConfig(), stepConfig, Deliverable

### Community 27 - "TASK-5.1 Backend: start, change and look up sales through /api/sales, with the Sale aggregate recomputing the subtotal under a row lock and a sequence giving each sale its number"
Cohesion: 0.05
Nodes (36): SUB-4.3.1 Add the tablet availability and sellable SKU hooks, SUB-4.3.2 Add the availability toggle to the tablet SKU list, SUB-4.3.3 Build the tablet till SKU search panel, SUB-4.3.4 Write the tablet Maestro flow for hiding a SKU, Sub-tasks, TASK-4.3 Frontend: toggle a SKU's availability in the tablet SKU list and search only sellable SKUs on the tablet till, SUB-5.1.10 Add the start sale endpoint API-015, SUB-5.1.11 Add the list sales endpoint API-016 (+28 more)

### Community 29 - "TASK-1.5 Backend: sign-in, actor guard, error mapping, idempotency and logging"
Cohesion: 0.25
Nodes (8): SUB-1.5.1 Implement OpenID Connect sign-in with PKCE, creating the httpOnly session cookie, SUB-1.5.2 Add the actor guard: resolve the user, role and assigned locations from the session; answer 401 unauthenticated without one, SUB-1.5.3 Add error mapping: each domain error to its status in the API contract, validation errors to 422, every error as ErrorBody, SUB-1.5.4 Add the idempotency check: require the Idempotency-Key header on movement requests and return the first result for a repeated key, SUB-1.5.5 Add structured logs with request ID and user ID, without tokens, SUB-1.5.6 Add metrics: count of refused issues and lock wait time, Sub-tasks, TASK-1.5 Backend: sign-in, actor guard, error mapping, idempotency and logging

### Community 30 - "step-1-req-refinement/output.types.ts"
Cohesion: 0.11
Nodes (17): AcceptanceCriterion, AcceptanceCriterionId, Actor, ActorId, Domain, DomainId, DoneCriterion, DoneId (+9 more)

### Community 31 - "EPIC-1 Inventory management"
Cohesion: 0.12
Nodes (16): Development plan: Inventory management, EPIC-1 Inventory management, How to use this plan, Open issues, Overview, STORY-10 Release readiness, STORY-1 Setup, STORY-2 Maintain SKUs (+8 more)

### Community 32 - "product-to-code-skills"
Cohesion: 0.09
Nodes (22): 1. Goal, 2. Structure, 3. How to, 4. Skills, 5. Skills in detail, a. Run the MCP server, b. Run the UI wizard, How they fit together (+14 more)

### Community 33 - "dev-plan-stage.tsx"
Cohesion: 0.31
Nodes (11): act(), generateDevPlan(), generateDevPlanIndex(), generateStoryTasks(), MarkdownContent(), CLAUDE_TAB, claudeTab(), skillTab() (+3 more)

### Community 34 - "TASK-2.1 Backend: create and update SKUs through POST and PATCH /api/skus, with the unique code enforced by the database"
Cohesion: 0.22
Nodes (9): SUB-2.1.1 Write failing unit tests for Maintain SKUs (USC-001) from its acceptance criteria, mocking SkuRepository, SUB-2.1.2 Create the in-memory fake InMemorySkuRepository, implementing its port, SUB-2.1.3 Implement Sku: create and deactivate; an inactive SKU reports that it cannot move, SUB-2.1.4 Implement CreateSku and UpdateSku: managers only; refuse a code already taken, SUB-2.1.5 Add the endpoint POST /api/skus (API-001): NewSkuRequest validated, 201 with SkuDto, and the errors unauthenticated, forbidden, sku_code_taken, validation_failed, SUB-2.1.6 Add the endpoint PATCH /api/skus/{skuId} (API-002): SkuPatchRequest validated, 200 with SkuDto, and the errors unauthenticated, forbidden, sku_not_found, validation_failed, SUB-2.1.7 Implement the repository layer: DrizzleSkuRepository, with the unique code enforced by the database, Sub-tasks (+1 more)

### Community 35 - "Build the development plan"
Cohesion: 0.13
Nodes (15): Build the development plan, Example, Feature story tasks, Hierarchy, Phase A: plan the epic and the stories, Phase B: write the tasks of one story, Phase C: index and Jira CSV, References (+7 more)

### Community 36 - "TASK-1.3 Full stack: lay out the folders per domain and write the api-contract schemas, the ports, and use case and adapter classes that throw NotImplementedError, wired in one composition root"
Cohesion: 0.13
Nodes (15): SUB-1.3.10 Create the extension ports and not-implemented adapters, SUB-1.3.11 Create the session ports and use case stubs, SUB-1.3.12 Create the adapter stubs, SUB-1.3.13 Wire the composition root, SUB-1.3.1 Create the common api-contract schemas, SUB-1.3.2 Create the session schemas, SUB-1.3.3 Create the catalogue request schemas, SUB-1.3.4 Create the catalogue DTOs (+7 more)

### Community 37 - "requirement-stage.tsx"
Cohesion: 0.22
Nodes (15): getQuestions(), getRequirement(), saveAnswers(), saveRequirement(), setUpWorkspace(), QuestionForm(), Props, RequirementStage() (+7 more)

### Community 38 - "TASK-9.2 Frontend: cancel an open sale from the web till after a confirmation, and show a paid or cancelled sale without any edit controls"
Cohesion: 0.17
Nodes (10): SUB-9.2.1 Add the web cancel sale hook, SUB-9.2.2 Add cancel and the read-only state to the web till, SUB-9.2.3 Write the web end-to-end test for cancelling a sale, Sub-tasks, TASK-9.2 Frontend: cancel an open sale from the web till after a confirmation, and show a paid or cancelled sale without any edit controls, SUB-9.3.1 Add the tablet cancel sale hook, SUB-9.3.2 Add cancel and the read-only state to the tablet till, SUB-9.3.3 Write the tablet Maestro flow for cancelling a sale (+2 more)

### Community 39 - "TASK-6.1 Backend: give, replace or remove a line discount through /api/sales/{saleId}/lines/{lineId}/discount, computed by Money in whole rupiah with half-up rounding and never above the line amount"
Cohesion: 0.25
Nodes (8): SUB-6.1.1 Write expected-failure unit tests for DiscountLine, SUB-6.1.2 Implement Sale discountLine and removeLineDiscount, SUB-6.1.3 Implement DiscountLine, SUB-6.1.4 Add the line discount endpoint API-021, SUB-6.1.5 Add the remove line discount endpoint API-022, SUB-6.1.6 Test the line discount columns on PostgreSQL, Sub-tasks, TASK-6.1 Backend: give, replace or remove a line discount through /api/sales/{saleId}/lines/{lineId}/discount, computed by Money in whole rupiah with half-up rounding and never above the line amount

### Community 40 - "FolderDialog"
Cohesion: 0.15
Nodes (22): explore(), ExploreResult, FolderDialog(), goTo(), goToTyped(), load(), open(), show() (+14 more)

### Community 41 - "Technical Requirement Document: Point of Sale MVP"
Cohesion: 0.14
Nodes (12): 11. Testing strategy, 13. Traceability matrix, 14. Appendix: Step 2 questions and answers, 1. Overview, 2.1 Layers and allowed dependencies, 2.2 Repository layout, 2. Architecture, 6. Security (+4 more)

### Community 42 - "TASK-1.5 Backend: owner sign-in with one server session for the cookie and the bearer token, a global session guard with the origin check, error mapping, request logging and the HTTP bootstrap"
Cohesion: 0.14
Nodes (14): SUB-1.5.10 Add the OriginCheckGuard, SUB-1.5.11 Add the sign-in endpoints API-001 and API-002, SUB-1.5.12 Add the session endpoints API-003 and API-004, SUB-1.5.1 Configure the HTTP bootstrap, SUB-1.5.2 Configure request logging, SUB-1.5.3 Implement the DomainErrorFilter, SUB-1.5.4 Implement the ZodValidationPipe, SUB-1.5.5 Add the health endpoint (+6 more)

### Community 43 - "TASK-4.1 Backend: hide or offer a SKU through PUT /api/skus/{skuId}/availability, and let the till find and add only active SKUs through /api/sellable-skus and POST /api/sales/{saleId}/lines under a row lock"
Cohesion: 0.12
Nodes (16): SUB-4.1.10 Add the sellable SKUs endpoint API-014, SUB-4.1.11 Add the add line endpoint API-018, SUB-4.1.12 Implement the sellable SKU queries, SUB-4.1.13 Implement DrizzleSaleRepository with the row lock, SUB-4.1.14 Implement the CatalogueLookup adapter, SUB-4.1.1 Write expected-failure unit tests for ChangeSkuAvailability and FindSkuToSell, SUB-4.1.2 Write expected-failure unit tests for AddSkuToSale, SUB-4.1.3 Write the sale and catalogue lookup fakes (+8 more)

### Community 44 - "cleancode MCP server"
Cohesion: 0.09
Nodes (23): catalog.json, Check it in Claude Code, Choosing a stack (step 2), Choosing libraries (step 3), cleancode MCP server, Contents, Data files, Extend the presets (+15 more)

### Community 45 - "step-3-implementation-detail/output.types.ts"
Cohesion: 0.17
Nodes (11): App, AppRuntime, BoundaryRule, Convention, ConventionId, EnvironmentVariable, FolderEntry, ImplementationDetail (+3 more)

### Community 46 - "TASK-1.1 Scaffold the monorepo from the chosen template, with pinned versions and every quality gate"
Cohesion: 0.15
Nodes (13): SUB-1.1.10 Add the backend boundary rules: domain imports nothing outside domain; application only domain; adapters only application, domain and shared-schemas; only infrastructure wires ports to adapters; shared-schemas imports nothing, SUB-1.1.11 Add the frontend boundary rules and the dependency gate in CI: features use only ui, api-client and shared-schemas; ui and api-client stay independent; nothing imports the api app, SUB-1.1.1 Scaffold the monorepo from Monorepo-ReactVite-NestJS-CleanArchitecture, SUB-1.1.2 Pin Node.js 22.12 and the verified libraries: @nestjs/core 12.1.3, drizzle-orm 0.45.3, zod 4.6.7, @tanstack/react-query 5.101.4, SUB-1.1.3 Confirm and pin the versions of openid-client and vitest, SUB-1.1.4 Validate the environment variables at start-up: DATABASE_URL, OIDC_ISSUER_URL, OIDC_CLIENT_ID, OIDC_CLIENT_SECRET, SESSION_SECRET, SUB-1.1.5 Run lint on pre-commit: npm run lint --workspaces, SUB-1.1.6 Run the type check in CI: npm run typecheck --workspaces (+5 more)

### Community 47 - "Refined product requirements: point of sale for a café or food counter"
Cohesion: 0.15
Nodes (13): 10.1 Inferred acceptance criteria (origin: inferred), 10.2 Concluded questions and their answers, 10. Changes from the original PRD, 11. Traceability, 1. Summary, 2. Users and their goals, 3. Glossary, 6. Quality requirements (NFRs) (+5 more)

### Community 48 - "TASK-8.1 Backend: record one full payment per sale through POST /api/sales/{saleId}/payment, locking the sale row, allocating the sale discount to the lines and returning the receipt in one transaction"
Cohesion: 0.25
Nodes (8): SUB-8.1.1 Write expected-failure unit tests for RecordPayment, SUB-8.1.2 Implement the sale discount allocation, SUB-8.1.3 Implement Sale recordPayment, SUB-8.1.4 Implement RecordPayment, SUB-8.1.5 Add the record payment endpoint API-025, SUB-8.1.6 Test payments and the row lock on PostgreSQL, Sub-tasks, TASK-8.1 Backend: record one full payment per sale through POST /api/sales/{saleId}/payment, locking the sale row, allocating the sale discount to the lines and returning the receipt in one transaction

### Community 49 - "types.ts"
Cohesion: 0.16
Nodes (15): Answer, Field, FieldBase, FieldType, WizardDefinition, NumberField(), NumberInput(), Props (+7 more)

### Community 50 - "Extract PRD"
Cohesion: 0.18
Nodes (11): Example, Extract PRD, Format, ID notation, Loop, Phase A: ask, Phase C: complete, References (+3 more)

### Community 51 - "TASK-1.3 Lay out the folders and contracts, with every class throwing a not-implemented error"
Cohesion: 0.22
Nodes (9): SUB-1.3.1 Create the folders from step 3's folder structure, with a features folder each for skus, locations, movements and stock, SUB-1.3.2 Add the shared request schemas: NewSkuRequest, SkuPatchRequest, NewLocationRequest, LocationPatchRequest, ReceiptRequest, IssueRequest, TransferRequest, AdjustmentRequest, plus the stock and movement filters, SUB-1.3.3 Add the response types: ErrorBody, FieldError, SkuDto, LocationDto, MovementDto, MovementResult, TransferResult, AdjustmentResult, StockLevelDto, StockLevelPage, MovementPage, SUB-1.3.4 Create the ports: SkuRepository, LocationRepository, StockLevelRepository (lock rows for update), MovementRepository (append and find by idempotency key, no update or delete), UserRepository, Clock and TransactionRunner, SUB-1.3.5 Create use case classes that throw a not-implemented error: CreateSku, UpdateSku, CreateLocation, UpdateLocation, RecordReceipt, RecordIssue, RecordTransfer, RecordAdjustment, ListStockLevels, ListMovements, SUB-1.3.6 Create adapter stubs: a controller method for each of the 10 endpoints and a Drizzle repository for each port, throwing a not-implemented error, SUB-1.3.7 Wire the composition root: NestJS modules that bind each port to its adapter, Sub-tasks (+1 more)

### Community 52 - "TASK-1.2 Backend: model the Catalogue and Sales domains in plain TypeScript, with value objects, errors and aggregate stubs whose behaviour throws NotImplementedError"
Cohesion: 0.14
Nodes (12): SUB-1.2.10 Create the report day and allocation stubs, SUB-1.2.1 Create the DomainError base class, SUB-1.2.2 Create the Catalogue domain errors, SUB-1.2.3 Create the Sales domain errors, SUB-1.2.4 Create the Money and BasisPoints value objects, SUB-1.2.5 Create the other Sales value objects, SUB-1.2.6 Create the Catalogue value objects, SUB-1.2.7 Create the Sku entity (+4 more)

### Community 53 - "TASK-2.1 Backend: create, change and browse SKUs through /api/skus, refusing a taken code or barcode in the use case and again through the unique indexes of skus"
Cohesion: 0.14
Nodes (14): SUB-2.1.10 Add the get SKU endpoint API-011, SUB-2.1.11 Add the change SKU endpoint API-012, SUB-2.1.12 Implement DrizzleSkuRepository, SUB-2.1.1 Write expected-failure unit tests for CreateSku, SUB-2.1.2 Write expected-failure unit tests for ChangeSku and BrowseSkus, SUB-2.1.3 Extend the SKU fake, SUB-2.1.4 Implement Sku create and change, SUB-2.1.5 Implement CreateSku (+6 more)

### Community 54 - "TASK-7.2 Frontend: give, replace and remove a sale discount on the web till from the totals panel"
Cohesion: 0.40
Nodes (5): SUB-7.2.1 Add the web sale discount hooks, SUB-7.2.2 Build the web sale discount form, SUB-7.2.3 Write the web end-to-end test for sale discounts, Sub-tasks, TASK-7.2 Frontend: give, replace and remove a sale discount on the web till from the totals panel

### Community 55 - "ChecklistField.tsx"
Cohesion: 0.21
Nodes (9): LinkedText(), DEFAULT_TOTAL, withoutOrphans(), visit(), AddItem(), ChecklistField(), toggle(), RemoveItem() (+1 more)

### Community 56 - "TASK-1.4 Backend: prepare PostgreSQL with the Drizzle schema, the first migrations with their CHECK constraints, the transaction runner, the Testcontainers harness and a development seed"
Cohesion: 0.17
Nodes (10): SUB-1.4.1 Write the catalogue Drizzle schema, SUB-1.4.2 Write the sales Drizzle schema, SUB-1.4.3 Write the sessions Drizzle schema, SUB-1.4.4 Generate the first migration, SUB-1.4.5 Add the constraints migration, SUB-1.4.6 Implement DrizzleTransactionRunner, SUB-1.4.7 Create the integration test harness, SUB-1.4.8 Add the development seed (+2 more)

### Community 57 - "5. Requirements"
Cohesion: 0.18
Nodes (11): 5. Requirements, REQ-001 Maintain SKUs, REQ-002 Maintain categories, REQ-003 Hide a SKU from sale, REQ-004 Ring up a sale, REQ-005 Discount an item line, REQ-006 Discount the whole sale, REQ-007 Record payment (+3 more)

### Community 58 - "TASK-4.2 Frontend: toggle a SKU's availability in the web SKU list and search only sellable SKUs on the web till"
Cohesion: 0.25
Nodes (6): SUB-4.2.1 Add the web availability and sellable SKU hooks, SUB-4.2.2 Add the availability toggle to the web SKU list, SUB-4.2.3 Build the web till SKU search panel, SUB-4.2.4 Write the web end-to-end test for hiding a SKU, Sub-tasks, TASK-4.2 Frontend: toggle a SKU's availability in the web SKU list and search only sellable SKUs on the web till

### Community 59 - "Refined technical guideline"
Cohesion: 0.22
Nodes (9): Clean Code and Clean Architecture, Example, Finish (Phase C), Format, ID notation, Loop, References, Refined technical guideline (+1 more)

### Community 60 - "Generate the API contract and its TypeScript types"
Cohesion: 0.25
Nodes (7): Generate the API contract and its TypeScript types, Inputs, Mapping, Output, Return, TypeScript types, Verify

### Community 61 - "Architecturize"
Cohesion: 0.15
Nodes (13): Architecturize, Before asking (Phase A), Design rules, Example, Finish (Phase C), Format, ID notation, Loop (+5 more)

### Community 62 - "TASK-1.6 Frontend: build the web app shell with the typed fetch client, formatters, touch-sized ui primitives, TanStack Router and Query providers, sign-in and the protected layout"
Cohesion: 0.20
Nodes (10): SUB-1.6.1 Create the web request wrapper, SUB-1.6.2 Create the web formatters, SUB-1.6.3 Build the web ui primitives, SUB-1.6.4 Create the web providers and router, SUB-1.6.5 Add the web session client and hooks, SUB-1.6.6 Build the web sign-in screen, SUB-1.6.7 Add the authenticated layout and placeholder routes, SUB-1.6.8 Write the web sign-in end-to-end test (+2 more)

### Community 63 - "cleancode/package.json"
Cohesion: 0.20
Nodes (9): description, engines, node, name, private, scripts, start, type (+1 more)

### Community 64 - "IdDetailProvider.tsx"
Cohesion: 0.15
Nodes (8): Props, StandaloneFile(), getDetail(), DetailResult, IdDetailProvider(), showModal(), Shown, OpenIdContext

### Community 65 - "answers.ts"
Cohesion: 0.24
Nodes (14): FieldWithAnswer, Submission, AnyAnswer, boundsError(), fieldError(), finishSubmission(), isAnswered(), withAnswer() (+6 more)

### Community 66 - "ID notation"
Cohesion: 0.22
Nodes (8): Format (steps 1 to 3), ID notation, Renamed prefixes, Step 1: requirement refinement, Step 2: architecture, Step 3: implementation detail, Step 5: development plan, Where each is defined

### Community 67 - "Inventory management: product requirements"
Cohesion: 0.25
Nodes (6): Features, Inventory management: product requirements, Out of scope, Problem, Quality, Users

### Community 68 - "TASK-1.4 Prepare PostgreSQL: schema, first migration, roles and test harness"
Cohesion: 0.29
Nodes (7): SUB-1.4.1 Define the Drizzle schema for skus, locations, stock_levels, stock_movements, users and user_locations, SUB-1.4.2 Add the first migration, from step 4's 0001-create-schema.up.sql and .down.sql: CHECK (on_hand >= 0), unique (idempotency_key, type) and the indexes, SUB-1.4.3 Create the application database role with no UPDATE or DELETE on stock_movements, SUB-1.4.4 Add the development seed from step 4's dev-seed.sql, including users and location assignments, SUB-1.4.5 Set up the integration test harness: a fresh database per run with migrations applied, and each test in a rolled-back transaction, Sub-tasks, TASK-1.4 Prepare PostgreSQL: schema, first migration, roles and test harness

### Community 69 - "TASK-3.1 Backend: create and update locations through POST and PATCH /api/locations, refusing to deactivate one that holds stock"
Cohesion: 0.22
Nodes (9): SUB-3.1.1 Write failing unit tests for Maintain locations (USC-002) from its acceptance criteria, mocking LocationRepository and StockLevelRepository, SUB-3.1.2 Create the in-memory fake InMemoryLocationRepository, implementing its port, SUB-3.1.3 Implement Location: create and deactivate; deactivation is refused while stock is on hand, listing the SKUs, SUB-3.1.4 Implement CreateLocation and UpdateLocation: managers only; check stock on hand before deactivating, SUB-3.1.5 Add the endpoint POST /api/locations (API-003): NewLocationRequest validated, 201 with LocationDto, and the errors unauthenticated, forbidden, location_code_taken, validation_failed, SUB-3.1.6 Add the endpoint PATCH /api/locations/{locationId} (API-010): LocationPatchRequest validated, 200 with LocationDto, and the errors unauthenticated, forbidden, location_not_found, location_has_stock, validation_failed, SUB-3.1.7 Implement the repository layer: DrizzleLocationRepository, and the query for stock still held at a location, Sub-tasks (+1 more)

### Community 70 - "4.2 Entities"
Cohesion: 0.22
Nodes (9): 4.1 Domains, 4.2 Entities, 4.3 Relationships, 4. Domain model, ENT-001 SKU, ENT-002 Category, ENT-003 Sale, ENT-004 Sale line (+1 more)

### Community 71 - "TASK-11.2 Frontend: show one WIB day's sales report in the web app, chosen with a date search parameter"
Cohesion: 0.17
Nodes (10): SUB-11.2.1 Add the web daily sales report hook, SUB-11.2.2 Build the web report screen, SUB-11.2.3 Write the web end-to-end test for the report, Sub-tasks, TASK-11.2 Frontend: show one WIB day's sales report in the web app, chosen with a date search parameter, SUB-11.3.1 Add the tablet daily sales report hook, SUB-11.3.2 Build the tablet report screen, SUB-11.3.3 Write the tablet Maestro flow for the report (+2 more)

### Community 72 - "README.md"
Cohesion: 0.32
Nodes (3): Clean Architecture: 20 rules, Clean Code: 20 concepts, Domain-Driven Design: 20 concepts

### Community 73 - "TASK-9.1 Backend: cancel an open sale through POST /api/sales/{saleId}/cancellation and prove that a paid sale refuses every change under the row lock"
Cohesion: 0.29
Nodes (7): SUB-9.1.1 Write expected-failure unit tests for CancelSale, SUB-9.1.2 Implement Sale cancel, SUB-9.1.3 Implement CancelSale, SUB-9.1.4 Add the cancel sale endpoint API-026, SUB-9.1.5 Test sale finality across every command on PostgreSQL, Sub-tasks, TASK-9.1 Backend: cancel an open sale through POST /api/sales/{saleId}/cancellation and prove that a paid sale refuses every change under the row lock

### Community 74 - "Example run of /step-2-architecture"
Cohesion: 0.22
Nodes (6): 1. Findings before asking, 2. Questions, in order (QAR-001 to QAR-003 and the rest in round 1; QAR-004 and QAR-005 depend on those answers and are asked in round 2), 3. Recorded, 4. Design choices worth noting, 5. Approval, write, verify, Example run of /step-2-architecture

### Community 75 - "Generate the refined PRD"
Cohesion: 0.25
Nodes (7): Generate the refined PRD, Inputs, Output, Return, Rules, Structure, Verify

### Community 76 - "Generate the technical requirement document"
Cohesion: 0.25
Nodes (7): Generate the technical requirement document, Inputs, Output, Return, Rules, Structure, Verify

### Community 77 - "TASK-4.1 Backend: record a receipt through POST /api/receipts, locking the stock row in one transaction"
Cohesion: 0.25
Nodes (8): SUB-4.1.1 Write failing unit tests for Receive stock (USC-003) from its acceptance criteria, mocking StockLevelRepository, MovementRepository, SkuRepository, LocationRepository and Clock, SUB-4.1.2 Create the in-memory fakes InMemoryStockLevelRepository, InMemoryMovementRepository and FixedClock, each implementing its port, SUB-4.1.3 Implement StockLevel.receive: adds the quantity and returns the receipt movement with its reference, SUB-4.1.4 Implement RecordReceipt: staff assigned to the location only; refuse an inactive SKU or location; one transaction that locks the stock row, SUB-4.1.5 Add the endpoint POST /api/receipts (API-004): ReceiptRequest validated, 201 with MovementResult, and the errors unauthenticated, not_assigned, sku_inactive, location_inactive, validation_failed, SUB-4.1.6 Implement the repository layer: DrizzleStockLevelRepository and DrizzleMovementRepository, which lock the row with SELECT ... FOR UPDATE, create it on the first receipt and append the movement, Sub-tasks, TASK-4.1 Backend: record a receipt through POST /api/receipts, locking the stock row in one transaction

### Community 78 - "TASK-1.7 Frontend: build the Expo tablet app shell with the bearer-token fetch client and secure token store, formatters, ui theme, providers, sign-in and the protected stack"
Cohesion: 0.22
Nodes (9): SUB-1.7.1 Create the tablet request wrapper and token store, SUB-1.7.2 Create the tablet formatters, SUB-1.7.3 Build the tablet ui theme and primitives, SUB-1.7.4 Create the tablet providers and protected stack, SUB-1.7.5 Add the tablet session client and hooks, SUB-1.7.6 Build the tablet sign-in screen and placeholder routes, SUB-1.7.7 Write the tablet sign-in Maestro flow, Sub-tasks (+1 more)

### Community 79 - "Generate deliverables"
Cohesion: 0.33
Nodes (5): 1. Check the inputs, 2. Choose, 3. Run the skills, 4. Report, Generate deliverables

### Community 80 - "TASK-7.1 Backend: give, replace or remove a sale discount through /api/sales/{saleId}/discount, applied after line discounts, rounded half up to whole rupiah and never above the subtotal"
Cohesion: 0.25
Nodes (8): SUB-7.1.1 Write expected-failure unit tests for DiscountSale, SUB-7.1.2 Implement Sale discountSale and removeSaleDiscount, SUB-7.1.3 Implement DiscountSale, SUB-7.1.4 Add the sale discount endpoint API-023, SUB-7.1.5 Add the remove sale discount endpoint API-024, SUB-7.1.6 Test the sale discount columns on PostgreSQL, Sub-tasks, TASK-7.1 Backend: give, replace or remove a sale discount through /api/sales/{saleId}/discount, applied after line discounts, rounded half up to whole rupiah and never above the subtotal

### Community 81 - "TASK-10.1 Check each non-functional requirement with a test that measures it"
Cohesion: 0.29
Nodes (7): SUB-10.1.1 Check NFR-001: run the concurrent issue test with 20 parallel requests on one SKU, SUB-10.1.2 Check NFR-002: every movement records who and when, SUB-10.1.3 Check NFR-003: load 20 locations and 50,000 SKUs, and page through stock and history, SUB-10.1.4 Check NFR-004: drop the response of a movement request and retry it, SUB-10.1.5 Check NFR-005: measure the stock lookup time on the NFR-003 data set, Sub-tasks, TASK-10.1 Check each non-functional requirement with a test that measures it

### Community 82 - "TASK-3.3 Frontend: maintain categories in the tablet app on one screen with list, create, rename and remove"
Cohesion: 0.29
Nodes (5): SUB-3.3.1 Add the tablet category hooks, SUB-3.3.2 Build the tablet categories screen, SUB-3.3.3 Write the tablet Maestro flow for categories, Sub-tasks, TASK-3.3 Frontend: maintain categories in the tablet app on one screen with list, create, rename and remove

### Community 83 - "GENERAL_QUESTIONER"
Cohesion: 0.25
Nodes (8): Asking again, GENERAL_QUESTIONER, Reading the answers, Rules, Used by steps 1 to 3, Weight and status, Wizard definition, Writing the questions

### Community 84 - "TASK-2.2 Frontend: maintain SKUs in the web app with a filtered SKU list and a SKU form validated by the api-contract schemas"
Cohesion: 0.33
Nodes (6): SUB-2.2.1 Add the web SKU hooks, SUB-2.2.2 Build the web SKU list screen, SUB-2.2.3 Build the web SKU form, SUB-2.2.4 Write the web end-to-end test for SKUs, Sub-tasks, TASK-2.2 Frontend: maintain SKUs in the web app with a filtered SKU list and a SKU form validated by the api-contract schemas

### Community 85 - "Example run of /step-3-implementation-detail"
Cohesion: 0.29
Nodes (5): 1. Aspects derived from the PRD and architecture, 2. Loop, one aspect at a time (shown for orm), 3. Folder structure, 4. Conventions and enforcement, Example run of /step-3-implementation-detail

### Community 86 - "Generate migration scripts"
Cohesion: 0.29
Nodes (6): Generate migration scripts, Inputs, Output, Return, Rules, Verify

### Community 87 - "TASK-5.1 Backend: record an issue through POST /api/issues, refusing more than is on hand even under concurrent requests"
Cohesion: 0.29
Nodes (7): SUB-5.1.1 Write failing unit tests for Issue stock (USC-004) from its acceptance criteria, mocking StockLevelRepository, MovementRepository, SkuRepository and Clock, SUB-5.1.2 Implement StockLevel.issue: subtracts the quantity, or throws InsufficientStock with the available quantity, SUB-5.1.3 Implement RecordIssue: staff assigned to the location only; refuse an inactive SKU; one transaction that locks the stock row, SUB-5.1.4 Add the endpoint POST /api/issues (API-005): IssueRequest validated, 201 with MovementResult, and the errors unauthenticated, not_assigned, insufficient_stock, sku_inactive, validation_failed, SUB-5.1.5 Test the repository layer on real PostgreSQL with two issues of the last 10 units at once, Sub-tasks, TASK-5.1 Backend: record an issue through POST /api/issues, refusing more than is on hand even under concurrent requests

### Community 88 - "TASK-6.1 Backend: record a transfer through POST /api/transfers as two paired movements, locking both rows in a fixed order"
Cohesion: 0.29
Nodes (7): SUB-6.1.1 Write failing unit tests for Transfer stock (USC-005) from its acceptance criteria, mocking StockLevelRepository, MovementRepository, SkuRepository and Clock, SUB-6.1.2 Implement StockLevel.transferOut and transferIn, paired under one transfer ID; refuse the same location, SUB-6.1.3 Implement RecordTransfer: staff assigned to the source location; lock both rows in (sku_id, location_id) order in one transaction, SUB-6.1.4 Add the endpoint POST /api/transfers (API-006): TransferRequest validated, 201 with TransferResult, and the errors unauthenticated, not_assigned, insufficient_stock, sku_inactive, same_location, validation_failed, SUB-6.1.5 Test the repository layer for transfers: all or nothing on failure, and no deadlock when two opposite transfers run at once, Sub-tasks, TASK-6.1 Backend: record a transfer through POST /api/transfers as two paired movements, locking both rows in a fixed order

### Community 89 - "TASK-7.1 Backend: record an adjustment through POST /api/adjustments as the difference from the count, managers only"
Cohesion: 0.29
Nodes (7): SUB-7.1.1 Write failing unit tests for Adjust after a count (USC-006) from its acceptance criteria, mocking StockLevelRepository, MovementRepository and Clock, SUB-7.1.2 Implement StockLevel.adjustTo: records the difference from the count, and requires a reason, SUB-7.1.3 Implement RecordAdjustment: managers only; one transaction that locks the stock row, SUB-7.1.4 Add the endpoint POST /api/adjustments (API-007): AdjustmentRequest validated, 200 with AdjustmentResult, and the errors unauthenticated, forbidden, reason_required, validation_failed, SUB-7.1.5 Test the repository layer for adjustments: the movement holds the signed difference and the reason, Sub-tasks, TASK-7.1 Backend: record an adjustment through POST /api/adjustments as the difference from the count, managers only

### Community 90 - "TASK-8.1 Backend: serve stock levels and movements through GET /api/stock-levels and /api/movements, filtered and paged"
Cohesion: 0.29
Nodes (7): SUB-8.1.1 Write failing unit tests for View stock and history (USC-007) from its acceptance criteria, mocking StockLevelRepository and MovementRepository (read methods), SUB-8.1.2 Implement ListStockLevels and ListMovements: any signed-in user; filters and cursor pages (default 50, at most 200), SUB-8.1.3 Add the endpoint GET /api/stock-levels (API-008): query validated, 200 with StockLevelPage, and the errors unauthenticated, invalid_filter, SUB-8.1.4 Add the endpoint GET /api/movements (API-009): query validated, 200 with MovementPage, and the errors unauthenticated, invalid_filter, SUB-8.1.5 Implement the repository read queries with filters and cursor paging, using the (sku_id, location_id, recorded_at) index, Sub-tasks, TASK-8.1 Backend: serve stock levels and movements through GET /api/stock-levels and /api/movements, filtered and paged

### Community 91 - "TASK-10.2 Confirm the definition of done by running the criteria behind each item"
Cohesion: 0.11
Nodes (14): SUB-9.2.1 Write the end-to-end test: a wrong receipt is corrected by an adjustment, and both stay in the history, Sub-tasks, TASK-9.2 Frontend: show a correction as a new movement in the history, and check it end to end, SUB-10.2.1 Confirm DOD-001: SKUs and locations can be maintained with their rules, SUB-10.2.2 Confirm DOD-002: Receipts and issues keep stock correct and never negative, also under concurrency, SUB-10.2.3 Confirm DOD-003: Transfers are all-or-nothing, SUB-10.2.4 Confirm DOD-004: Adjustments are manager-only and always explained, SUB-10.2.5 Confirm DOD-005: Stock and a permanent, attributed history are visible (+6 more)

### Community 92 - "useWorkspaces"
Cohesion: 0.17
Nodes (12): WorkspaceList(), JsonContent(), NewWorkspaceForm(), handleSubmit(), subscribe(), useLocalStorage(), save(), neverChanges() (+4 more)

### Community 93 - "plan.types.ts"
Cohesion: 0.29
Nodes (6): OpenIssueId, PlannedStory, RequirementId, StoryId, TaskBreakdownPlan, UseCaseId

### Community 94 - "PostgreSQL migrations"
Cohesion: 0.29
Nodes (6): Files, Notes for the implementer, ORM migrations folder, PostgreSQL migrations, Roll back, Run

### Community 95 - "TASK-6.3 Frontend: give, replace and remove a line discount on the tablet till with a percentage or rupiah form per line"
Cohesion: 0.40
Nodes (5): SUB-6.3.1 Add the tablet line discount hooks, SUB-6.3.2 Build the tablet line discount form, SUB-6.3.3 Write the tablet Maestro flow for line discounts, Sub-tasks, TASK-6.3 Frontend: give, replace and remove a line discount on the tablet till with a percentage or rupiah form per line

### Community 96 - "react"
Cohesion: 0.36
Nodes (6): react, BUILT_INS, CodeView(), highlight(), KEYWORDS, ExpandablePre()

### Community 97 - "TASK-3.2 Frontend: maintain categories in the web app on one screen with list, create, rename and remove"
Cohesion: 0.40
Nodes (5): SUB-3.2.1 Add the web category hooks, SUB-3.2.2 Build the web categories screen, SUB-3.2.3 Write the web end-to-end test for categories, Sub-tasks, TASK-3.2 Frontend: maintain categories in the web app on one screen with list, create, rename and remove

### Community 98 - "text-form.tsx"
Cohesion: 0.23
Nodes (9): sendCommandPrompt(), instant, TextForm(), handleSubmit(), ProcessWrapper, useAsyncProcessWithPending(), composeClaudeCommandArgs(), ProcessResult (+1 more)

### Community 99 - "TASK-12.1 Full stack: check each non-functional requirement with a repeatable test or recorded evidence before release"
Cohesion: 0.20
Nodes (7): SUB-12.1.1 Check NFR-001 touch use on desktop and tablet, SUB-12.1.2 Check NFR-002 behaviour when the connection is lost, SUB-12.1.3 Check NFR-003 exact rupiah amounts, SUB-12.1.4 Check NFR-004 sizing for one shop, SUB-12.1.5 Check NFR-005 owner-only access, Sub-tasks, TASK-12.1 Full stack: check each non-functional requirement with a repeatable test or recorded evidence before release

### Community 100 - "[name]/actions.ts"
Cohesion: 0.24
Nodes (9): Failure, getFile(), guard(), stopRun(), copyFolder(), readAicontextFile(), NOT_COPIED, setupWorkspace() (+1 more)

### Community 101 - "TASK-8.2 Frontend: stock and history screens in the stock feature, then check the story end to end"
Cohesion: 0.33
Nodes (6): SUB-8.2.1 Add the listStockLevels and listMovements calls, with infinite query hooks, SUB-8.2.2 Build the stock screen: on hand per location and the total for a SKU, SUB-8.2.3 Build the history screen: filter by SKU, location and dates, SUB-8.2.4 Write the end-to-end test: a user looks up A-100 across three locations, then filters its history, Sub-tasks, TASK-8.2 Frontend: stock and history screens in the stock feature, then check the story end to end

### Community 102 - "Format of the step 5 outputs"
Cohesion: 0.33
Nodes (5): A task file, Folders and file names, Format of the step 5 outputs, index.md, jira-import.csv

### Community 103 - "TASK-10.2 Frontend: show the receipt on the web app right after payment and again from a paid-sale lookup on the till"
Cohesion: 0.25
Nodes (6): SUB-10.2.1 Add the web receipt hook, SUB-10.2.2 Build the web receipt screen, SUB-10.2.3 Build the web paid-sale lookup, SUB-10.2.4 Write the web end-to-end test for the receipt, Sub-tasks, TASK-10.2 Frontend: show the receipt on the web app right after payment and again from a paid-sale lookup on the till

### Community 104 - "local-fs: pick a local folder in a Next.js page"
Cohesion: 0.33
Nodes (5): 1. Folder picker with the hook (like a file upload, for a folder), 2. Ready-made button, 3. Single file, exactly like an upload, local-fs: pick a local folder in a Next.js page, Things to know

### Community 105 - "TASK-10.3 Frontend: show the receipt on the tablet right after payment and again from a paid-sale lookup on the till"
Cohesion: 0.25
Nodes (6): SUB-10.3.1 Add the tablet receipt hook, SUB-10.3.2 Build the tablet receipt screen, SUB-10.3.3 Build the tablet paid-sale lookup, SUB-10.3.4 Write the tablet Maestro flow for the receipt, Sub-tasks, TASK-10.3 Frontend: show the receipt on the tablet right after payment and again from a paid-sale lookup on the till

### Community 106 - "TASK-6.2 Frontend: give, replace and remove a line discount on the web till with a percentage or rupiah form per line"
Cohesion: 0.40
Nodes (5): SUB-6.2.1 Add the web line discount hooks, SUB-6.2.2 Build the web line discount form, SUB-6.2.3 Write the web end-to-end test for line discounts, Sub-tasks, TASK-6.2 Frontend: give, replace and remove a line discount on the web till with a percentage or rupiah form per line

### Community 107 - "TASK-11.1 Backend: report one WIB day's paid sales through GET /api/reports/daily-sales, summing stored whole-rupiah amounts in grouped PostgreSQL queries so every breakdown adds up to the day's total"
Cohesion: 0.25
Nodes (8): SUB-11.1.1 Write expected-failure unit tests for ReportDailySales, SUB-11.1.2 Write the daily sales report fake, SUB-11.1.3 Implement ReportDailySales, SUB-11.1.4 Add the daily sales report endpoint API-028, SUB-11.1.5 Implement DrizzleDailySalesReportQuery, SUB-11.1.6 Test the WIB day boundaries and paid-only filter on PostgreSQL, Sub-tasks, TASK-11.1 Backend: report one WIB day's paid sales through GET /api/reports/daily-sales, summing stored whole-rupiah amounts in grouped PostgreSQL queries so every breakdown adds up to the day's total

### Community 108 - "TASK-1.6 Frontend: application shell and API client"
Cohesion: 0.50
Nodes (4): SUB-1.6.1 Build the frontend shell: router, query client provider, layout and the redirect to sign-in, SUB-1.6.2 Build the API client base: fetch with the session cookie, typed errors from ErrorBody, and an Idempotency-Key generated once per intended movement, Sub-tasks, TASK-1.6 Frontend: application shell and API client

### Community 109 - "JsonTree.tsx"
Cohesion: 0.32
Nodes (6): isContainer(), JsonTree(), Node(), NodeProps, Props, sizeOf()

### Community 110 - "Select"
Cohesion: 0.40
Nodes (5): 1. Derive the concerned aspects, 2. For each aspect, 3. External managed services, 4. Folder structure, Select

### Community 111 - "TASK-2.2 Frontend: SKU screen in the skus feature, then check the story end to end"
Cohesion: 0.40
Nodes (5): SUB-2.2.1 Add the createSku and updateSku calls, with useCreateSku and useUpdateSku hooks, SUB-2.2.2 Build the SKU screen: create, rename and deactivate, SUB-2.2.3 Write the end-to-end test: a manager creates SKU A-100, and a second A-100 is refused, Sub-tasks, TASK-2.2 Frontend: SKU screen in the skus feature, then check the story end to end

### Community 112 - "TASK-3.2 Frontend: location screen in the locations feature, then check the story end to end"
Cohesion: 0.40
Nodes (5): SUB-3.2.1 Add the createLocation and updateLocation calls, with their hooks, SUB-3.2.2 Build the location screen: create, rename and deactivate, SUB-3.2.3 Write the end-to-end test: a manager creates WH-1, and deactivating it with stock is refused, Sub-tasks, TASK-3.2 Frontend: location screen in the locations feature, then check the story end to end

### Community 113 - "TASK-4.2 Frontend: receive form in the movements feature, sending an idempotency key, then check the story end to end"
Cohesion: 0.40
Nodes (5): SUB-4.2.1 Add the recordReceipt call with the Idempotency-Key, and the useRecordReceipt hook, SUB-4.2.2 Build the receive screen: SKU, location, quantity and delivery note, SUB-4.2.3 Write the end-to-end test: staff receive 100 units of A-100 at WH-1 with DN-7, and on hand goes from 40 to 140, Sub-tasks, TASK-4.2 Frontend: receive form in the movements feature, sending an idempotency key, then check the story end to end

### Community 114 - "TASK-5.2 Frontend: issue form that shows the available quantity when refused, then check the story end to end"
Cohesion: 0.40
Nodes (5): SUB-5.2.1 Add the recordIssue call with the Idempotency-Key, and the useRecordIssue hook, SUB-5.2.2 Build the issue screen, showing the available quantity when refused, SUB-5.2.3 Write the end-to-end test: staff issue 30 of 140; issuing 11 of 10 is refused with 10 available, Sub-tasks, TASK-5.2 Frontend: issue form that shows the available quantity when refused, then check the story end to end

### Community 115 - "TASK-6.2 Frontend: transfer form in the movements feature, then check the story end to end"
Cohesion: 0.40
Nodes (5): SUB-6.2.1 Add the recordTransfer call with the Idempotency-Key, and the useRecordTransfer hook, SUB-6.2.2 Build the transfer screen: SKU, from, to and quantity, SUB-6.2.3 Write the end-to-end test: staff transfer 20 from WH-1 to WH-2, leaving 30 and 20, Sub-tasks, TASK-6.2 Frontend: transfer form in the movements feature, then check the story end to end

### Community 116 - "TASK-7.2 Frontend: adjustment form with a required reason, then check the story end to end"
Cohesion: 0.40
Nodes (5): SUB-7.2.1 Add the recordAdjustment call with the Idempotency-Key, and the useRecordAdjustment hook, SUB-7.2.2 Build the adjust screen: counted quantity and a required reason, SUB-7.2.3 Write the end-to-end test: a manager counts 95 of 100 with reason "damaged"; on hand is 95 and the adjustment is -5, Sub-tasks, TASK-7.2 Frontend: adjustment form with a required reason, then check the story end to end

### Community 117 - "TASK-9.1 Backend: keep the ledger append-only in the port, the API and the database role"
Cohesion: 0.40
Nodes (5): SUB-9.1.1 Write a contract test: MovementRepository offers append and reads only, with no update or delete, SUB-9.1.2 Write an HTTP test: no route edits or deletes a movement, SUB-9.1.3 Write an integration test: as the app role, UPDATE and DELETE on stock_movements fail, Sub-tasks, TASK-9.1 Backend: keep the ledger append-only in the port, the API and the database role

### Community 118 - "10. Code organisation"
Cohesion: 0.40
Nodes (5): 10.1 Folder structure (main paths), 10.2 Conventions, 10.3 Boundary enforcement, 10.4 Quality gates, 10. Code organisation

### Community 119 - "TASK-8.2 Frontend: record a cash, card or QR / e-wallet payment from the web till's payment panel and reload the sale before any retry"
Cohesion: 0.17
Nodes (10): SUB-8.2.1 Add the web record payment hook, SUB-8.2.2 Build the web payment panel, SUB-8.2.3 Write the web end-to-end test for payment, Sub-tasks, TASK-8.2 Frontend: record a cash, card or QR / e-wallet payment from the web till's payment panel and reload the sale before any retry, SUB-8.3.1 Add the tablet record payment hook, SUB-8.3.2 Build the tablet payment panel, SUB-8.3.3 Write the tablet Maestro flow for payment (+2 more)

### Community 121 - "ChoiceField.tsx"
Cohesion: 0.33
Nodes (5): Option, OTHER_VALUE, ChoiceField(), OptionList(), Props

### Community 122 - "TASK-7.3 Frontend: give, replace and remove a sale discount on the tablet till from the totals panel"
Cohesion: 0.40
Nodes (5): SUB-7.3.1 Add the tablet sale discount hooks, SUB-7.3.2 Build the tablet sale discount form, SUB-7.3.3 Write the tablet Maestro flow for sale discounts, Sub-tasks, TASK-7.3 Frontend: give, replace and remove a sale discount on the tablet till from the totals panel

### Community 123 - "TASK-10.1 Backend: return the stored receipt of a paid sale through GET /api/sales/{saleId}/receipt, identical to the one returned at payment"
Cohesion: 0.29
Nodes (7): SUB-10.1.1 Write expected-failure unit tests for ShowReceipt, SUB-10.1.2 Implement Sale receipt, SUB-10.1.3 Implement ShowReceipt, SUB-10.1.4 Add the show receipt endpoint API-027, SUB-10.1.5 Test the receipt reload on PostgreSQL, Sub-tasks, TASK-10.1 Backend: return the stored receipt of a paid sale through GET /api/sales/{saleId}/receipt, identical to the one returned at payment

### Community 124 - "TASK-12.2 Full stack: run the tests behind each definition-of-done item and tick it with a link to the CI run"
Cohesion: 0.29
Nodes (7): SUB-12.2.1 Check DOD-001 catalogue maintenance, SUB-12.2.2 Check DOD-002 ringing up and discounts, SUB-12.2.3 Check DOD-003 payment and finality, SUB-12.2.4 Check DOD-004 on-screen receipt, SUB-12.2.5 Check DOD-005 daily sales report, Sub-tasks, TASK-12.2 Full stack: run the tests behind each definition-of-done item and tick it with a link to the CI run

### Community 125 - "12. Risks and open items"
Cohesion: 0.50
Nodes (4): 12.1 Risks, 12.2 Unverified libraries (`verified: false`), 12.3 Open questions and undecided items, 12. Risks and open items

### Community 126 - "4. Domain and data model"
Cohesion: 0.50
Nodes (4): 4.1 Aggregates and invariants, 4.2 Tables, 4.3 How database constraints back the invariants, 4. Domain and data model

### Community 127 - "5. API"
Cohesion: 0.50
Nodes (4): 5.1 Conventions, 5.2 Endpoints, 5.3 Use cases, 5. API

### Community 128 - "TASK-12.3 Full stack: release with every quality gate green in CI, the environment variables filled on the platform and in the Expo build profiles, and the tablet app built for internal distribution"
Cohesion: 0.29
Nodes (7): SUB-12.3.1 Check every quality gate in CI, SUB-12.3.2 Fill the API environment variables on the platform, SUB-12.3.3 Deploy the API with the web app and run the migrations, SUB-12.3.4 Fill the Expo build profiles and build the tablet app, SUB-12.3.5 Run the Maestro flows on the release build, Sub-tasks, TASK-12.3 Full stack: release with every quality gate green in CI, the environment variables filled on the platform and in the Expo build profiles, and the tablet app built for internal distribution

### Community 129 - "ui-wizard/README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 132 - "questions.ts"
Cohesion: 0.60
Nodes (4): Question, isObject(), isQuestion(), toSubmissions()

### Community 134 - "7. Constraints and assumptions"
Cohesion: 0.67
Nodes (3): 7. Constraints and assumptions, Assumptions, Constraints

### Community 135 - "3. Stack and decisions"
Cohesion: 0.67
Nodes (3): 3.1 Stack, 3.2 Architecture decisions, 3. Stack and decisions

## Knowledge Gaps
- **936 isolated node(s):** `FieldType`, `WizardDefinition`, `FieldBase`, `ActorId`, `DomainId` (+931 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1000 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `[[...path]]/page.tsx`, `local-fs.ts`, `ui-wizard/package.json`, `JsonView.tsx`, `Submissions`, `Markdown.tsx`, `workspace-progress.tsx`, `file-tab.tsx`, `configuration.ts`, `claude-jobs.ts`, `stage.tsx`, `dev-plan-stage.tsx`, `requirement-stage.tsx`, `FolderDialog`, `types.ts`, `ChecklistField.tsx`, `IdDetailProvider.tsx`, `answers.ts`, `useWorkspaces`, `text-form.tsx`, `JsonTree.tsx`, `ChoiceField.tsx`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **Why does `Submissions` connect `Submissions` to `answers.ts`, `[name]/actions.ts`, `requirement-stage.tsx`, `questions.ts`, `step-2-architecture/output.types.ts`, `workspace-service.ts`, `step-3-implementation-detail/output.types.ts`, `types.ts`, `step-1-req-refinement/output.types.ts`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Why does `TASK-1.3 Full stack: lay out the folders per domain and write the api-contract schemas, the ports, and use case and adapter classes that throw NotImplementedError, wired in one composition root` connect `TASK-1.3 Full stack: lay out the folders per domain and write the api-contract schemas, the ports, and use case and adapter classes that throw NotImplementedError, wired in one composition root` to `TASK-1.4 Backend: prepare PostgreSQL with the Drizzle schema, the first migrations with their CHECK constraints, the transaction runner, the Testcontainers harness and a development seed`?**
  _High betweenness centrality (0.008) - this node is a cross-community bridge._
- **What connects `FieldType`, `WizardDefinition`, `FieldBase` to the rest of the system?**
  _936 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `prototype.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05877742946708464 - nodes in this community are weakly interconnected._
- **Should `TASK-3.1 Backend: create, rename, list and remove categories through /api/categories, refusing a name taken in any letter case and a category that still has SKUs` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Should `definitions.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1206896551724138 - nodes in this community are weakly interconnected._