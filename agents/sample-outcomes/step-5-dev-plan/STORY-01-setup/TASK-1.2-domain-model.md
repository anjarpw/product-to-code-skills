# TASK-1.2 Backend: model the Catalogue and Sales domains in plain TypeScript, with value objects, errors and aggregate stubs whose behaviour throws NotImplementedError

[EPIC-1 Café point of sale](../index.md) › STORY-1 Setup › TASK-1.2

> As the development team, I want that the monorepo to be scaffolded with its domain model, contracts, database, sign-in and both client shells in place, with every quality gate green, so that each feature story can be built test first, from the inside out.

- Requirement: none
- Use case: none · Endpoints: none
- Previous: [TASK-1.1](../STORY-01-setup/TASK-1.1-scaffold.md) · Next: [TASK-1.3](../STORY-01-setup/TASK-1.3-contracts.md)

## Sub-tasks

- [ ] [SUB-1.2.1](#sub-121-create-the-domainerror-base-class) Create the DomainError base class
- [ ] [SUB-1.2.2](#sub-122-create-the-catalogue-domain-errors) Create the Catalogue domain errors
- [ ] [SUB-1.2.3](#sub-123-create-the-sales-domain-errors) Create the Sales domain errors
- [ ] [SUB-1.2.4](#sub-124-create-the-money-and-basispoints-value-objects) Create the Money and BasisPoints value objects
- [ ] [SUB-1.2.5](#sub-125-create-the-other-sales-value-objects) Create the other Sales value objects
- [ ] [SUB-1.2.6](#sub-126-create-the-catalogue-value-objects) Create the Catalogue value objects
- [ ] [SUB-1.2.7](#sub-127-create-the-sku-entity) Create the Sku entity
- [ ] [SUB-1.2.8](#sub-128-create-the-category-entity) Create the Category entity
- [ ] [SUB-1.2.9](#sub-129-create-the-sale-aggregate) Create the Sale aggregate
- [ ] [SUB-1.2.10](#sub-1210-create-the-report-day-and-allocation-stubs) Create the report day and allocation stubs

---

## SUB-1.2.1 Create the DomainError base class

**What to do**

Create `apps/api/src/shared/domain/domain-error.ts`: an abstract `DomainError extends Error` with a readonly stable `code` string and a readonly `details` object holding the ids involved, and `NotImplementedError` (code `not_implemented`), which every stub in the plan throws until its behaviour sub-task. The file imports nothing (boundary rule `domain-imports-nothing`). Unit tests: a subclass keeps its code, message and details, and `instanceof DomainError` holds.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.2 · CONV-005, ADR-010
- **Where:** `apps/api/src/shared/domain/`, `apps/api/test/shared/`
- **Done when:** the DomainError unit tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.2.1: Create the DomainError base class`

---

## SUB-1.2.2 Create the Catalogue domain errors

**What to do**

Create `apps/api/src/domains/catalogue/domain/errors.ts` with DomainError subclasses carrying the API codes: `SkuCodeTaken` (`sku_code_taken`, the code), `BarcodeTaken` (`barcode_taken`), `CategoryNameTaken` (`category_name_taken`), `CategoryHasSkus` (`category_has_skus`, with the SKU codes and a message naming them, for ACC-008), `SkuNotFound` (`sku_not_found`) and `CategoryNotFound` (`category_not_found`). The two not-found errors take a `role` of `target` or `reference`: the API answers 404 when the missing id is the addressed resource (API-007, API-008, API-011 to API-013) and 422 when it is referenced from a body (API-010, API-012). Unit tests check each code and that `CategoryHasSkus` names every code.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.2 · CONV-005, ENT-001, ENT-002, API-008, API-010, API-012
- **Where:** `apps/api/src/domains/catalogue/domain/errors.ts`, `apps/api/test/catalogue/`
- **Done when:** the error unit tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.2.2: Create the Catalogue domain errors`

---

## SUB-1.2.3 Create the Sales domain errors

**What to do**

Create `apps/api/src/domains/sales/domain/errors.ts`: `SaleNotOpen` (`sale_not_open`, with the sale number and status), `SaleHasNoLines` (`sale_has_no_lines`), `SaleNotPaid` (`sale_not_paid`), `DiscountExceedsAmount` (`discount_exceeds_amount`, with the discount and the base amount), `InsufficientTendered` (`insufficient_tendered`, with total and tendered), `SkuInactive` (`sku_inactive`), `SaleNotFound` (`sale_not_found`), `LineNotFound` (`line_not_found`) and a Sales-side `SkuNotFound` (`sku_not_found`, role `reference`), because Sales may not import Catalogue errors (ADR-009). Unit tests check each code and the details.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.2 · CONV-005, ADR-009, ENT-003, API-018, API-025
- **Where:** `apps/api/src/domains/sales/domain/errors.ts`, `apps/api/test/sales/`
- **Done when:** the error unit tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.2.3: Create the Sales domain errors`

---

## SUB-1.2.4 Create the Money and BasisPoints value objects

**What to do**

Create `money.ts` and `basis-points.ts` in `apps/api/src/domains/sales/domain/value-objects/`, as immutable classes with a private constructor, a static factory and `equals()` (CONV-002). `Money.of(n)` accepts only a safe integer of 0 or more (whole rupiah); `plus`, `minus` (refuses a result below zero), `times(quantity)`, `compare` and `percentageOf(bp)` = round-half-up(amount × bp / 10000), computed with BigInt intermediates (ADR-007). `BasisPoints.of(1..10000)` and `BasisPoints.fromPercent(p)` for a percent above 0 and at most 100 with at most 2 decimals (10% = 1000).

Unit tests: 25,000 at 1000 bp is 2,500; 12,345 at 10% is 1,235 (1,234.5 rounds half up, ACC-021); 40,000 at 10% is 4,000; 100,000,000 × 999 at 9,999 bp stays exact; fractional and negative amounts are refused.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.2 · ADR-007, CONV-002, NFR-003, ACC-021
- **Where:** `apps/api/src/domains/sales/domain/value-objects/`, `apps/api/test/sales/`
- **Done when:** the Money and BasisPoints unit tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.2.4: Create the Money and BasisPoints value objects`

---

## SUB-1.2.5 Create the other Sales value objects

**What to do**

In `apps/api/src/domains/sales/domain/value-objects/` create `quantity.ts` (`Quantity.of` accepts whole numbers 1 to 999 and refuses 0, negatives and fractions, the rule behind ACC-013), `discount.ts` (kind `percentage` with BasisPoints or kind `amount` with Money of at least 1; `amountOn(base)` throws NotImplementedError until SUB-6.1.2), `payment-method.ts` (`cash`, `card`, `qr_ewallet`), `sale-number.ts` (positive integer) and `sku-snapshot.ts` (SKU id, code, name, category name or undefined, selling price as Money, active). Each is immutable with a factory and `equals()`. Unit tests cover every factory's refusals.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.2 · CONV-002, CONV-006, ENT-004, ENT-005, ADR-009, ADR-020
- **Where:** `apps/api/src/domains/sales/domain/value-objects/`, `apps/api/test/sales/`
- **Done when:** the value object unit tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.2.5: Create the other Sales value objects`

---

## SUB-1.2.6 Create the Catalogue value objects

**What to do**

In `apps/api/src/domains/catalogue/domain/value-objects/` create `sku-code.ts` (1-32 letters, digits and hyphens), `sku-name.ts` (1-100 characters after trimming), `selling-price.ts` (whole rupiah from 0 to 100,000,000), `barcode.ts` (1-64 characters, no spaces) and `category-name.ts` (1-50 characters after trimming, compared ignoring case). Each refuses invalid input with an error that names the field, so the API can say what is wrong (ACC-004). Unit tests: an empty name, a price of -1 and a price of 12000.5 are refused; Drinks equals drinks as a category name.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.2 · CONV-002, ENT-001, ENT-002, ACC-004
- **Where:** `apps/api/src/domains/catalogue/domain/value-objects/`, `apps/api/test/catalogue/`
- **Done when:** the value object unit tests pass, and the build, lint and tests still pass
- **Commit:** `SUB-1.2.6: Create the Catalogue value objects`

---

## SUB-1.2.7 Create the Sku entity

**What to do**

Create `apps/api/src/domains/catalogue/domain/sku.ts`: the `Sku` entity (ENT-001) with id, code, name, selling price, barcode (optional), category id (optional), active, created and updated times, and the states active and inactive. `static create(...)`, `change(patch, now)`, `activate(now)` and `deactivate(now)` throw NotImplementedError; `static restore(props)` for the mappers is implemented. Optional values are `undefined`, never `null` (CONV-006). Unit test: `restore` round-trips its props.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.2 · ENT-001, CONV-006
- **Where:** `apps/api/src/domains/catalogue/domain/sku.ts`, `apps/api/test/catalogue/`
- **Done when:** the build passes with the entity in place and the restore test passes, and the build, lint and tests still pass
- **Commit:** `SUB-1.2.7: Create the Sku entity`

---

## SUB-1.2.8 Create the Category entity

**What to do**

Create `apps/api/src/domains/catalogue/domain/category.ts`: the `Category` entity (ENT-002) with id, name (CategoryName), created and updated times. `static create(...)` and `rename(name, now)` throw NotImplementedError; `static restore(props)` is implemented. Unit test: `restore` round-trips its props.

- **Refs:** EPIC-1 › STORY-1 › TASK-1.2 · ENT-002
- **Where:** `apps/api/src/domains/catalogue/domain/category.ts`, `apps/api/test/catalogue/`
- **Done when:** the restore test passes, and the build, lint and tests still pass
- **Commit:** `SUB-1.2.8: Create the Category entity`

---

## SUB-1.2.9 Create the Sale aggregate

**What to do**

Create `sale.ts`, `sale-line.ts` and `payment.ts` in `apps/api/src/domains/sales/domain/`. `Sale` (ENT-003) is the root: id, sale number, status (`open`, `paid`, `cancelled`), lines, sale discount (optional), discount amount, subtotal, total, started, paid and cancelled times, and payment (optional). `SaleLine` (ENT-004): id, position, SKU id, code, name and category name copied from the snapshot, unit price, quantity, discount, discount amount, line total and net amount (set at payment, ADR-017). `Payment` (ENT-005): method, amount paid, amount tendered and change (cash only), recorded time.

`start`, `addLine`, `changeLineQuantity`, `removeLine`, `discountLine`, `removeLineDiscount`, `discountSale`, `removeSaleDiscount`, `recordPayment` and `cancel` throw NotImplementedError; `restore` is implemented. Lines and payment are reached only through the root, and getters return readonly copies (CONV-003).

- **Refs:** EPIC-1 › STORY-1 › TASK-1.2 · ENT-003, ENT-004, ENT-005, ADR-008, CONV-003
- **Where:** `apps/api/src/domains/sales/domain/`, `apps/api/test/sales/`
- **Done when:** a test restores a paid sale and cannot change its lines through a getter, and the build, lint and tests still pass
- **Commit:** `SUB-1.2.9: Create the Sale aggregate`

---

## SUB-1.2.10 Create the report day and allocation stubs

**What to do**

Create `apps/api/src/domains/sales/domain/report-day.ts` with the constants `REPORT_TIME_ZONE = 'Asia/Jakarta'` and the fixed offset `+07:00`, and a `ReportDay` class whose `of(isoDate)` and `utcRange()` throw NotImplementedError until SUB-5.1.5. Create `sale-discount-allocation.ts` with `allocateSaleDiscount(lineTotals, discount)` throwing NotImplementedError until SUB-8.1.2. These are the only home of the report time zone (ADR-016, CONV-011).

- **Refs:** EPIC-1 › STORY-1 › TASK-1.2 · ADR-016, ADR-017, CONV-011
- **Where:** `apps/api/src/domains/sales/domain/report-day.ts`, `apps/api/src/domains/sales/domain/sale-discount-allocation.ts`
- **Done when:** the build passes with both stubs exported, and the build, lint and tests still pass
- **Commit:** `SUB-1.2.10: Create the report day and allocation stubs`
