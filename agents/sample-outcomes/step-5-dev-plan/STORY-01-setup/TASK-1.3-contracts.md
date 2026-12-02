# TASK-1.3 Full stack: lay out the folders per domain and write the api-contract schemas, the ports, and use case and adapter classes that throw NotImplementedError, wired in one composition root

[EPIC-1 Café point of sale](../index.md) › STORY-1 Setup › TASK-1.3

> As the development team, I want that the monorepo to be scaffolded with its domain model, contracts, database, sign-in and both client shells in place, with every quality gate green, so that each feature story can be built test first, from the inside out.

- Requirement: none
- Use case: USC-001 to USC-023 (stubs only) · Endpoints: none
- Previous: [TASK-1.2](../STORY-01-setup/TASK-1.2-domain-model.md) · Next: [TASK-1.4](../STORY-01-setup/TASK-1.4-database.md)

## Sub-tasks

- [ ] [SUB-1.3.1](#sub-131-create-the-common-api-contract-schemas) Create the common api-contract schemas
- [ ] [SUB-1.3.2](#sub-132-create-the-session-schemas) Create the session schemas
- [ ] [SUB-1.3.3](#sub-133-create-the-catalogue-request-schemas) Create the catalogue request schemas
- [ ] [SUB-1.3.4](#sub-134-create-the-catalogue-dtos) Create the catalogue DTOs
- [ ] [SUB-1.3.5](#sub-135-create-the-sales-request-schemas) Create the sales request schemas
- [ ] [SUB-1.3.6](#sub-136-create-the-sales-dtos) Create the sales DTOs
- [ ] [SUB-1.3.7](#sub-137-create-the-clock-and-transactionrunner-ports) Create the Clock and TransactionRunner ports
- [ ] [SUB-1.3.8](#sub-138-create-the-catalogue-ports-and-use-case-stubs) Create the catalogue ports and use case stubs
- [ ] [SUB-1.3.9](#sub-139-create-the-sales-ports-and-use-case-stubs) Create the sales ports and use case stubs
- [ ] [SUB-1.3.10](#sub-1310-create-the-extension-ports-and-not-implemented-adapters) Create the extension ports and not-implemented adapters
- [ ] [SUB-1.3.11](#sub-1311-create-the-session-ports-and-use-case-stubs) Create the session ports and use case stubs
- [ ] [SUB-1.3.12](#sub-1312-create-the-adapter-stubs) Create the adapter stubs
- [ ] [SUB-1.3.13](#sub-1313-wire-the-composition-root) Wire the composition root

---

## SUB-1.3.1 Create the common api-contract schemas

**What to do**

In `packages/api-contract/src/common/` create the Zod schemas and `z.infer` types for `ErrorBody` (code, message, optional fieldErrors, requestId) and `FieldError` (field, message), the pagination query (offset 0 or more, default 0; limit 1 to 200, default 50), a page envelope helper (items, total, offset, limit), and the primitives `wholeRupiah = z.number().int().min(0)`, `uuid` and `isoDate` (YYYY-MM-DD). Export them from `src/index.ts`. The package imports only zod and holds no domain rules (CONV-015, ADR-003). Unit tests: limit 201 is refused, limit defaults to 50, 12000.5 is not a whole rupiah.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.3 · ErrorBody, FieldError, CONV-015, ADR-003
- **Where:** `packages/api-contract/src/common/`, `packages/api-contract/src/index.ts`
- **Done when:** the schema unit tests pass in `packages/api-contract`, and the build, lint and tests still pass
- **Commit:** `SUB-1.3.1: Create the common api-contract schemas`

---

## SUB-1.3.2 Create the session schemas

**What to do**

In `packages/api-contract/src/session/` create `signInRequest` (password, 1-200 characters), `sessionDto` (signedIn, always true; expiresAt, date-time) and `sessionTokenDto` (token, 43 characters; expiresAt), with their types, and export them. Unit tests: an empty password is refused; a 43-character token parses.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.3 · SignInRequest, SessionDto, SessionTokenDto, ADR-012
- **Where:** `packages/api-contract/src/session/`
- **Done when:** the session schema tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.3.2: Create the session schemas`

---

## SUB-1.3.3 Create the catalogue request schemas

**What to do**

In `packages/api-contract/src/catalogue/schemas.ts` create `newCategoryRequest` and `categoryPatchRequest` (name 1-50 after trimming), `newSkuRequest` (code 1-32 letters, digits and hyphens; name 1-100 after trimming; sellingPrice whole IDR 0-100,000,000; barcode 1-64 without spaces, optional and nullable; categoryId uuid, optional and nullable), `skuPatchRequest` (every field optional; null barcode or categoryId removes it), `skuAvailabilityRequest` (active), the SKU list query (search 1-100, categoryId, active, offset, limit) and the sellable SKU query (search 1-100 or barcode 1-64, at least one). Unit tests: a missing name, a price of -1 and 12000.5 fail with the field name `sellingPrice` or `name` (ACC-004); a query with neither search nor barcode fails.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.3 · NewCategoryRequest, CategoryPatchRequest, NewSkuRequest, SkuPatchRequest, SkuAvailabilityRequest, ACC-004, CONV-015
- **Where:** `packages/api-contract/src/catalogue/schemas.ts`
- **Done when:** the catalogue request schema tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.3.3: Create the catalogue request schemas`

---

## SUB-1.3.4 Create the catalogue DTOs

**What to do**

In `packages/api-contract/src/catalogue/dtos.ts` create the response schemas and types with the field names of step 2: `CategoryDto` (id, name, skuCount), `CategoryList` (items), `SkuDto` (id, code, name, sellingPrice, barcode nullable, categoryId nullable, categoryName nullable, active, updatedAt), `SkuPage` (items, total, offset, limit), `SellableSkuDto` (id, code, name, sellingPrice, barcode, categoryName) and `SellableSkuList` (items, at most 20). Export them. A test parses the step 2 example values.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.3 · CategoryDto, CategoryList, SkuDto, SkuPage, SellableSkuDto, SellableSkuList
- **Where:** `packages/api-contract/src/catalogue/dtos.ts`
- **Done when:** the DTO tests parse the example values, and the build, lint and tests still pass
- **Commit:** `SUB-1.3.4: Create the catalogue DTOs`

---

## SUB-1.3.5 Create the sales request schemas

**What to do**

In `packages/api-contract/src/sales/schemas.ts` create `addLineRequest` (skuId uuid; quantity whole 1-999), `lineQuantityRequest` (quantity whole 1-999), `discountRequest` (kind percentage or amount; value: for percentage more than 0 and at most 100 with at most 2 decimals, for amount a whole IDR of at least 1), `recordPaymentRequest` (method cash, card or qr_ewallet; amountTendered whole IDR, required for cash and not allowed otherwise), the sales list query (status, date, saleNumber, offset, limit) and the daily report query (date required). Unit tests: quantity 0, -1 and 1.5 are refused (ACC-013); a percentage of 100.5 is refused (ACC-018); cash without amountTendered and card with amountTendered are refused (ACC-026).

- **Refs:** EPIC-1 › STORY-1 › TASK-1.3 · AddLineRequest, LineQuantityRequest, DiscountRequest, RecordPaymentRequest, ACC-013, ACC-018, ACC-026, CONV-015
- **Where:** `packages/api-contract/src/sales/schemas.ts`
- **Done when:** the sales request schema tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.3.5: Create the sales request schemas`

---

## SUB-1.3.6 Create the sales DTOs

**What to do**

In `packages/api-contract/src/sales/dtos.ts` create, with the step 2 field names: `DiscountDto` (kind, value), `SaleLineDto` (id, skuId, skuCode, skuName, categoryName, unitPrice, quantity, discount, discountAmount, lineTotal), `PaymentDto` (method, amountPaid, amountTendered, change), `SaleDto`, `SaleSummaryDto`, `SaleSummaryPage`, `ReceiptDto` (timeZone is always `Asia/Jakarta`), `PaymentMethodTotalDto`, `SkuSalesDto`, `CategorySalesDto` and `DailySalesReportDto` (date, timeZone, saleCount, totalSales, lineDiscountTotal, saleDiscountTotal, totalDiscount, byPaymentMethod, bySku, byCategory). A test parses the step 2 example values.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.3 · DiscountDto, SaleLineDto, PaymentDto, SaleDto, SaleSummaryDto, SaleSummaryPage, ReceiptDto, PaymentMethodTotalDto, SkuSalesDto, CategorySalesDto, DailySalesReportDto
- **Where:** `packages/api-contract/src/sales/dtos.ts`
- **Done when:** the DTO tests parse the example values, and the build, lint and tests still pass
- **Commit:** `SUB-1.3.6: Create the sales DTOs`

---

## SUB-1.3.7 Create the Clock and TransactionRunner ports

**What to do**

Create `apps/api/src/shared/application/ports/clock.ts` (`now(): Date`) and `transaction-runner.ts` (`run<T>(work: () => Promise<T>): Promise<T>`), and `apps/api/src/infrastructure/clock/system-clock.ts`, a `SystemClock` that returns the current time and is the only code allowed to create a Date without arguments (CONV-011). The transaction runner gets its Drizzle implementation in SUB-1.4.6.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.3 · CONV-011, ADR-008, CONV-004
- **Where:** `apps/api/src/shared/application/ports/`, `apps/api/src/infrastructure/clock/`
- **Done when:** the build and `npm run depcruise` pass with the ports in the application layer, and the build, lint and tests still pass
- **Commit:** `SUB-1.3.7: Create the Clock and TransactionRunner ports`

---

## SUB-1.3.8 Create the catalogue ports and use case stubs

**What to do**

Create `sku.repository.ts` (findById, findByCode, findByBarcode, findPage, findSellable, findCodesByCategory, countByCategory, save) and `category.repository.ts` (findById, findByName, listAll, save, remove) in `catalogue/application/ports/`, taking and returning domain objects, with `undefined` for nothing found (CONV-004, CONV-006). In `catalogue/application/use-cases/` create one file per use case, named after the business action (CONV-001): CreateSku (USC-001), ChangeSku (USC-002), ChangeSkuAvailability (USC-003), BrowseSkus (USC-004), FindSkuToSell (USC-005), CreateCategory (USC-006), RenameCategory (USC-007), RemoveCategory (USC-008), ListCategories (USC-009). Each has its input type and constructor-injected ports, no Nest imports (CONV-009), and methods that throw NotImplementedError. `catalogue/index.ts` exports FindSkuToSell only (ADR-009).

- **Refs:** EPIC-1 › STORY-1 › TASK-1.3 · USC-001, USC-002, USC-003, USC-004, USC-005, USC-006, USC-007, USC-008, USC-009, CONV-001, CONV-004, CONV-006, CONV-009, ADR-009
- **Where:** `apps/api/src/domains/catalogue/application/`, `apps/api/src/domains/catalogue/index.ts`
- **Done when:** the build and `npm run depcruise` pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.3.8: Create the catalogue ports and use case stubs`

---

## SUB-1.3.9 Create the sales ports and use case stubs

**What to do**

In `sales/application/ports/` create `sale.repository.ts` (getForUpdate, save, findById, and findPage for USC-019, returning domain Sales), `catalogue-lookup.ts` (`getSnapshot(skuId): Promise<SkuSnapshot | undefined>`), `daily-sales-report.query.ts` (`forDay(day: ReportDay)` returning the day's raw figures) and `sale-number-generator.ts` (`next(): Promise<SaleNumber>`). In `sales/application/use-cases/` create StartSale (USC-010), AddSkuToSale (USC-011), ChangeLineQuantity (USC-012), RemoveLine (USC-013), DiscountLine (USC-014, execute and remove), DiscountSale (USC-015, execute and remove), RecordPayment (USC-016), CancelSale (USC-017), ShowReceipt (USC-018), FindSales (USC-019, list and byId) and ReportDailySales (USC-020), each throwing NotImplementedError, with constructor-injected ports (CONV-009).

- **Refs:** EPIC-1 › STORY-1 › TASK-1.3 · USC-010, USC-011, USC-012, USC-013, USC-014, USC-015, USC-016, USC-017, USC-018, USC-019, USC-020, CONV-001, CONV-004, CONV-009, ADR-008
- **Where:** `apps/api/src/domains/sales/application/`
- **Done when:** the build and `npm run depcruise` pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.3.9: Create the sales ports and use case stubs`

---

## SUB-1.3.10 Create the extension ports and not-implemented adapters

**What to do**

Create the four outbound extension ports in `sales/application/ports/extensions/`: `receipt-printer.ts`, `ingredient-usage.ts`, `payment-terminal.ts` and `accounting-export.ts`, each with one minimal method (for example print a receipt, record usage for paid lines, charge an amount by method, export one report day); mark the signatures as placeholders to review when the extension is built. In `sales/adapters/extensions/` create `NotImplementedReceiptPrinter`, `NotImplementedIngredientUsage`, `NotImplementedPaymentTerminal` and `NotImplementedAccountingExport`, each throwing NotImplementedError. No MVP use case calls them, and no public API endpoint or key is built now (ADR-011). Unit tests: each adapter throws NotImplementedError.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.3 · ADR-011
- **Where:** `apps/api/src/domains/sales/application/ports/extensions/`, `apps/api/src/domains/sales/adapters/extensions/`
- **Done when:** the adapter tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.3.10: Create the extension ports and not-implemented adapters`

---

## SUB-1.3.11 Create the session ports and use case stubs

**What to do**

In `apps/api/src/session/application/` create `ports/password-verifier.ts` (`verify(password): Promise<boolean>`), `ports/session-store.ts` (`create(now)` returning token and expiresAt, `find(token, now)` returning the session or undefined, `revoke(token)`), `errors.ts` with `InvalidCredentials` (`invalid_credentials`), `Unauthenticated` (`unauthenticated`) and `OriginRejected` (`origin_rejected`), and the use cases SignIn (USC-021), SignOut (USC-022) and CheckSession (USC-023) throwing NotImplementedError. There is no domain folder, because there is no authentication entity (ADR-013).

- **Refs:** EPIC-1 › STORY-1 › TASK-1.3 · USC-021, USC-022, USC-023, ADR-012, ADR-013, CONV-005
- **Where:** `apps/api/src/session/application/`
- **Done when:** the build and `npm run depcruise` pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.3.11: Create the session ports and use case stubs`

---

## SUB-1.3.12 Create the adapter stubs

**What to do**

Create the adapter classes that implement the ports, each method throwing NotImplementedError, in the folders of `folder_structure`: `DrizzleSkuRepository` and `DrizzleCategoryRepository` (catalogue/adapters/persistence), `DrizzleSaleRepository`, `DrizzleDailySalesReportQuery` and `SequenceSaleNumberGenerator` (sales/adapters/persistence), `CatalogueLookupAdapter` (sales/adapters/catalogue-lookup), `DrizzleSessionStore` (session/adapters/persistence) and `Argon2PasswordVerifier` (infrastructure/security). Constructors take what they will need (the database handle, the secret) but use nothing yet.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.3 · CONV-004, CONV-010, ADR-009, ADR-013
- **Where:** `apps/api/src/domains/*/adapters/`, `apps/api/src/session/adapters/persistence/`, `apps/api/src/infrastructure/security/`
- **Done when:** the build and `npm run depcruise` pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.3.12: Create the adapter stubs`

---

## SUB-1.3.13 Wire the composition root

**What to do**

Create `catalogue.module.ts`, `sales.module.ts` and `session.module.ts`, binding each port to its adapter with Symbol injection tokens (SKU_REPOSITORY, SALE_REPOSITORY, CLOCK, TRANSACTION_RUNNER and so on) and each use case with `useFactory` (CONV-009). `sales.module.ts` also binds the four extension ports to their NotImplemented adapters (ADR-011). `sales/index.ts` exports only the module class. `app.module.ts` imports ConfigModule, CatalogueModule, SalesModule and SessionModule; the database, logging and throttler modules join in their own sub-tasks. No other file constructs an adapter. Test: a Nest testing module of AppModule resolves every use case of USC-001 to USC-023.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.3 · CONV-009, ADR-004, ADR-011, USC-001, USC-023
- **Where:** `apps/api/src/app.module.ts`, `apps/api/src/domains/*/*.module.ts`, `apps/api/src/domains/sales/index.ts`, `apps/api/src/session/session.module.ts`
- **Done when:** the composition test resolves all 23 use cases, and the build, lint and tests still pass
- **Commit:** `SUB-1.3.13: Wire the composition root`
