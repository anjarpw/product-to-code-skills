# Technical Requirement Document: Point of Sale MVP

| Field | Value |
|---|---|
| Generator | `step-4-deliverables-trd` skill |
| Date | 2026-12-02 |
| Input: architecture design | `.aicontext/S205C-architecture-design.json`, sha256 `f0bc4fc2568273f7e0e19e233c62aee7c8c48eafe8408e7406c087529a0e316f` |
| Input: implementation guideline | `.aicontext/S303C-implementation-detail-guideline.json`, sha256 `a8fe8920cc8158a9410af0c0e5b1053059e558d2be4232e07bf635c45d8038d5` |
| Upstream (via S205C) | `.aicontext/S105C-req-refinement-prd.json`, sha256 `173f77118acd864248a111684309d349c4885306d1247b12662b6fba5c575a40` |

Requirements appear here only as IDs (REQ, NFR, ACC). Their text is in the refined PRD.

---

## 1. Overview

**Purpose.** This document tells the engineers how to build the point-of-sale MVP. The owner (ACT-001) maintains a catalogue of SKUs and categories, rings up sales with line and sale discounts, records one payment per sale, shows an on-screen receipt and reads a daily sales report.

**Scope** (S205C `scope: fullstack`):

- **In scope.**
  - A NestJS API on PostgreSQL.
  - A responsive React web app.
  - A React Native (Expo) tablet app for Android tablets and iPad, with the same features as the web app (ADR-002, QAR-015).
  - A shared `api-contract` package.
  - Requirements REQ-001 to REQ-010 and NFR-001 to NFR-005.
- **Contracts only, no working implementation.** Receipt printing, ingredient usage, payment terminal, accounting export and a public API for other systems (ADR-011).
- **Out of scope.** Offline selling (NFR-002, ADR-019), roles and multiple users (NFR-005, ADR-013), customer records.

**Related deliverables.**

| Deliverable | Status |
|---|---|
| Refined PRD | [prd-refined.md](prd-refined.md) |
| API contract (OpenAPI / Postman) | Not generated. Section 5 is the reference |
| SQL migrations | Not generated. Section 4 is the reference; migrations go in `apps/api/migrations/` (drizzle-kit) |
| Prototype | Not generated |

---

## 2. Architecture

**Style:** Clean Architecture in the backend, with tactical DDD modules Catalogue (DOM-001) and Sales (DOM-002) (ADR-010, ADR-009). The clients are feature-organised (ADR-005). The repository is a monorepo (ADR-001).

### 2.1 Layers and allowed dependencies

```mermaid
flowchart TB
  subgraph api["apps/api (backend)"]
    infra["infrastructure: NestJS modules, composition root, config, DB, logging, hashing"]
    adapters["adapters: HTTP controllers, Drizzle repositories, report query, CatalogueLookup, session store, not-implemented extensions"]
    application["application: use cases USC-001..USC-023 and ports"]
    domain["domain: Catalogue (SKU, Category) and Sales (Sale, SaleLine, Payment, Money, Discount)"]
  end
  contract["packages/api-contract: DTO types and Zod schemas"]
  subgraph web["apps/web (React + Vite)"]
    wf["web-features"]
    wui["web-ui"]
    wapi["web-api-client"]
  end
  subgraph tablet["apps/tablet (Expo)"]
    tf["tablet-features"]
    tui["tablet-ui"]
    tapi["tablet-api-client"]
  end
  infra --> adapters
  infra --> application
  infra --> domain
  adapters --> application
  adapters --> domain
  adapters --> contract
  application --> domain
  wf --> wui
  wf --> wapi
  wf --> contract
  wapi --> contract
  tf --> tui
  tf --> tapi
  tf --> contract
  tapi --> contract
```

| Layer | App | Responsibility | May depend on |
|---|---|---|---|
| domain | backend | Catalogue module (SKU, Category, their invariants). Sales module (Sale aggregate with SaleLine and Payment, Discount and Money value objects, sale discount allocation). No framework, ORM or HTTP code | nothing |
| application | backend | Use cases USC-001 to USC-023, transaction boundaries, and the ports they need: SkuRepository, CategoryRepository, SaleRepository, CatalogueLookup, DailySalesReportQuery, SaleNumberGenerator, Clock, PasswordVerifier, SessionStore, plus the extension ports ReceiptPrinter, IngredientUsage, PaymentTerminal and AccountingExport | domain |
| adapters | backend | HTTP controllers (parse the request, call one use case, map the result to api-contract DTOs). PostgreSQL repositories and the report query. CatalogueLookup adapter. Session store. Not-implemented extension adapters | application, domain, api-contract |
| infrastructure | backend | NestJS modules as the single composition root, DB connection and migrations, config loading, password hashing, logging | adapters, application, domain |
| api-contract | shared | Request and response DTO types and their validation schemas. No domain rules | nothing (only `zod`) |
| web-features | web | Screens and data hooks per feature: sign-in, till, catalogue, report | web-ui, web-api-client, api-contract |
| web-ui | web | Touch-friendly presentational components | nothing |
| web-api-client | web | Typed API calls with the session cookie. Maps network failures to "not recorded" (ADR-019) | api-contract |
| tablet-features | tablet | Screens per feature: sign-in, till, catalogue, report | tablet-ui, tablet-api-client, api-contract |
| tablet-ui | tablet | Presentational components | nothing |
| tablet-api-client | tablet | Typed API calls with the bearer token from secure storage. Maps network failures to "not recorded" (ADR-019) | api-contract |

### 2.2 Repository layout

The repository is an npm workspaces monorepo (ADR-001, QIM-010). It starts from the scaffold `Monorepo-ReactVite-NestJS-CleanArchitecture` (QIM-002), with these parts added from S205C:

- the Expo tablet app
- PostgreSQL
- Drizzle ORM and drizzle-kit migrations
- session auth with a cookie and a bearer token
- the Catalogue and Sales domain modules
- the extension ports
- TanStack Router, Query and Form
- Tailwind CSS

```
/
├── apps/api/             NestJS API (Clean Architecture)
├── apps/web/             React + Vite web app
├── apps/tablet/          Expo (React Native) tablet app
└── packages/api-contract Zod schemas and DTO types shared by all three
```

Deployment (ADR-018):

- A managed app platform (PaaS) runs the API and serves the built web app from the same origin.
- The database is a managed PostgreSQL.
- The tablet app is built with EAS Build and distributed internally.

---

## 3. Stack and decisions

### 3.1 Stack

| Concern | Choice |
|---|---|
| Web frontend | React 19.2 SPA with Vite 8, TanStack Router, TanStack Query, TanStack Form, Tailwind CSS 4 |
| Tablet app | React Native 0.88 with Expo SDK 58, Expo Router, StyleSheet, expo-secure-store |
| Backend | NestJS 11.1 on Node.js 24 LTS, TypeScript 6.0 (strict), Express 5 platform |
| Database | PostgreSQL (one database for both modules) via drizzle-orm 0.45 and `pg` |
| Cache | None (ADR-015) |
| Protocols | HTTPS request/response with JSON only (ADR-014) |
| Deployment | PaaS with managed PostgreSQL. Web app served from the API origin. Tablet app via EAS Build (ADR-018) |
| Repository | Monorepo, npm 11 workspaces |
| External services | None (`services: []`, `service_integrations: []`) |

### 3.2 Architecture decisions

| ID | Topic | Choice | Reason | Alternatives | Drivers | Decided by |
|---|---|---|---|---|---|---|
| ADR-001 | Application shape and repository layout | One monorepo with four parts: NestJS API, React web app, React Native (Expo) tablet app, and a shared api-contract package. One backend serves both clients over the same HTTPS API | One backend for both clients. Shared TypeScript types change in the same commit as the API | Backend and web in one repo with the tablet app separate; separate repos with types generated from OpenAPI | NFR-001, NFR-004, ADR-002, ADR-003 | user |
| ADR-002 | Tablet client | Separate React Native + Expo app for Android tablets and iPad, with all web features (till, catalogue, report) | User's choice. **Flagged:** NFR-001 only requires a browser, so this is a scope increase that roughly doubles the screen work (NFR-004). Listed under risks | Responsive web only; Flutter; native Kotlin/Swift | NFR-001, NFR-004 | user |
| ADR-003 | What the clients share | api-contract holds only request and response DTO types and their validation schemas. The domain model lives only in the backend | One source of the sale rules. Clients validate for quick feedback; the backend enforces every invariant | Also share client logic; share the domain model | REQ-007, REQ-008, NFR-003 | user |
| ADR-004 | Backend | NestJS on Node.js with TypeScript. NestJS is used only in adapters and infrastructure. Domain and application code is plain TS. NestJS modules are the single composition root | Same language as the clients. DI binds each port to its adapter in one place, including the extension ports | Express, Fastify | NFR-004, ADR-010, ADR-011 | user |
| ADR-005 | Web frontend | React SPA with Vite. Responsive and touch-friendly, organised by feature (sign-in, till, catalogue, report) | Owner-only screens behind a sign-in need no server rendering. One layout works on desktop and in a tablet browser | Next.js, Vue, Angular | NFR-001, NFR-005 | user |
| ADR-006 | Database | PostgreSQL, one database for both modules | Transactions for payment, unique and check constraints, grouped report queries | MySQL, SQLite, MongoDB | REQ-007, REQ-010, NFR-003 | user |
| ADR-007 | Money arithmetic | Every amount is whole rupiah: bigint in PostgreSQL, integers in JSON. The Money value object does all arithmetic. Percentages are stored as basis points (10% = 1000). A percentage discount is round-half-up(base × bp / 10000), computed with BigInt intermediates. Derived amounts are computed by the domain and stored | Totals never drift. The report sums stored values to the rupiah (ACC-021) | Decimal library with fractional amounts; recompute on every read | NFR-003, REQ-005, REQ-006, REQ-010 | proposed |
| ADR-008 | Sale aggregate and transactions | Sale is the aggregate root and owns its lines and payment. Every command loads the sale with `SELECT ... FOR UPDATE`, applies one change through the root, and saves the sale, lines and payment in one transaction | Invariants ("paid is final", "exactly one payment") hold even when web and tablet act on the same sale at once | Optimistic locking with a version column; separate payment aggregate | REQ-004, REQ-007, REQ-008, NFR-003 | proposed |
| ADR-009 | Catalogue and Sales boundary | Two modules. Sales reads SKUs only through the CatalogueLookup port, which returns a SKU snapshot (id, code, name, category name, selling price, active). The snapshot is copied into the sale line. Sales refers to a SKU only by id | Catalogue changes never alter recorded sales (ACC-005, ACC-011) | One shared module; Sales reading the SKU table directly | REQ-001, REQ-003, REQ-004, REQ-010 | proposed |
| ADR-010 | Code structure | Clean Architecture in the backend (domain, application, adapters, infrastructure), with the domain split into Catalogue and Sales | Sale invariants can be tested without a DB or framework. Future extensions become ports | Hexagonal; simple layers | REQ-004 to REQ-008 | user |
| ADR-011 | Contracts for future extensions | Four outbound ports (ReceiptPrinter, IngredientUsage, PaymentTerminal, AccountingExport), each bound to a not-implemented adapter. No MVP use case calls them. The public API is a future inbound adapter with its own base path and security; nothing is built now | Contracts without implementations. A missing implementation can never block a sale | No contracts until needed; call ports with no-op adapters | REQ-007, REQ-009, REQ-010 | proposed |
| ADR-012 | Authentication | Password sign-in of the single owner creates one opaque server session in PostgreSQL. Web: HTTP-only, Secure, SameSite=Strict cookie. Tablet: token in the response body, kept in OS secure storage, sent as `Authorization: Bearer <token>`. Both use one session store, so sign-out revokes everywhere. No roles | One user, one session store, easy revocation | JWT access and refresh tokens; external IdP; same cookie in both apps | NFR-005 | user |
| ADR-013 | Owner credential and session storage | The password hash is configuration (`OWNER_PASSWORD_HASH`); there is no user table. Sessions live in a session-store table owned by the session adapter, outside the domain model. Idle timeout 12 h, absolute lifetime 30 days | One owner and no roles. No domain entity is invented for auth | Owner table with password-change screens; stateless signed tokens | NFR-004, NFR-005, ADR-012 | proposed |
| ADR-014 | Communication | HTTPS request and response with JSON only. No WebSocket, SSE, queue or webhooks | One user at one till needs no live updates | WebSocket, SSE, webhooks | NFR-004 | user |
| ADR-015 | Backend cache | No cache | One user. PostgreSQL answers one day of sales directly | Redis, Memcached | NFR-004 | user |
| ADR-016 | Report day | All times are stored as UTC (`timestamptz`). The report day is always WIB (Asia/Jakarta, UTC+7), 00:00 to 24:00 WIB on the day the sale was paid. One domain constant | User's choice. One shop, and Indonesia has no DST | Configured shop time zone; device time zone | REQ-010, NFR-004 | user |
| ADR-017 | Sale discount in per-SKU and per-category totals | On payment, the domain allocates the sale discount across the lines in proportion to their line totals, using the largest-remainder method. Each line's `net_amount` is stored. The report sums net amounts | ACC-033 asks for per-SKU amounts after discounts. NFR-003 requires totals that reconcile | Per-SKU amounts after line discounts only, with the sale discount shown separately | REQ-010, NFR-003, ADR-007 | proposed |
| ADR-018 | Deployment | PaaS runs the API and serves the built web app from the same origin, with managed PostgreSQL. The tablet app is built with EAS and distributed to the owner's devices. Provider and region are chosen at hosting setup | Least operations. Same origin keeps the cookie first-party and needs no CORS | Containers; single VM; computer in the shop | NFR-002, NFR-004, NFR-005 | user |
| ADR-019 | Lost connection | No offline mode. A failed request is treated as not recorded and the owner is told so. After a payment request fails without a response, the client reloads the sale before offering a retry | NFR-002 requires a connection and a clear message. Reloading avoids showing a committed sale as unpaid | Idempotency keys on every write; offline queue with sync | NFR-002, REQ-007 | proposed |
| ADR-020 | Sale number | A PostgreSQL sequence gives each sale a unique, increasing number when it is started. It is shown on screen and on the receipt | Short number the owner can read out or search for (ACC-029, ACC-030) | Per-day counter; show the UUID | REQ-009 | proposed |

---

## 4. Domain and data model

### 4.1 Aggregates and invariants

| Module | Aggregate / entity | Entity ID | Invariants (enforced in the domain, repeated in the DB where possible) |
|---|---|---|---|
| Catalogue (DOM-001) | SKU | ENT-001 | Code 1-32 chars (letters, digits, hyphens), unique. Name 1-100 chars after trimming. Selling price is whole IDR, 0-100,000,000. Barcode 1-64 chars, no spaces, unique when given. Category optional and must exist. New SKUs are active. Only active SKUs can be sold (ACC-009). Changes never alter recorded sale lines (ACC-005) |
| Catalogue (DOM-001) | Category | ENT-002 | Name 1-50 chars after trimming, unique ignoring case. Cannot be removed while it has SKUs (ACC-008). A rename does not change recorded sales |
| Sales (DOM-002) | Sale (aggregate root) | ENT-003 | Status is `open`, `paid` or `cancelled`. Only an open sale can change (ACC-028). Subtotal = Σ line totals. Sale discount (percentage in basis points 1-10000, or whole IDR ≥ 1) is applied after line discounts, rounded half up, and is ≤ subtotal (ACC-019 to ACC-021). Total = subtotal − discount amount. A sale with no lines cannot be paid (ACC-025). Only an open sale can be cancelled (ACC-027). `paid_at` is set exactly when paid, `cancelled_at` exactly when cancelled |
| Sales (DOM-002) | SaleLine (inside Sale) | ENT-004 | Changed only through Sale. Holds a SKU snapshot (code, name, category name, unit price) (ADR-009). Quantity is a whole number 1-999 (ACC-013). Line discount ≤ unit price × quantity (ACC-018). Line total = unit price × quantity − discount. Net amount = line total − allocated share of the sale discount, set at payment (ADR-017) |
| Sales (DOM-002) | Payment (inside Sale) | ENT-005 | Exactly one per sale (ACC-026). Method is cash, card or qr_ewallet. Amount paid = sale total. Cash needs amount tendered ≥ total (ACC-023), and change = tendered − paid. Card and QR / e-wallet have no tendered or change amounts |
| Sales | Value objects | — | Money (whole IDR, BigInt intermediates), Discount, BasisPoints, Quantity, PaymentMethod, SaleNumber, SkuSnapshot. All immutable and compared by value (CONV-002) |
| Sales | ReportDay | — | `REPORT_TIME_ZONE = 'Asia/Jakarta'`. A WIB day maps to the UTC range `[<date>T00:00+07:00, next day)` (ADR-016, CONV-011) |

### 4.2 Tables

```mermaid
erDiagram
  categories ||--o{ skus : "groups"
  skus ||--o{ sale_lines : "referenced by sku_id"
  sales ||--o{ sale_lines : "owns"
  sales ||--o| payments : "paid by"
  categories {
    uuid id PK
    text name UK "1-50 chars, unique lower(name)"
    timestamptz created_at
    timestamptz updated_at
  }
  skus {
    uuid id PK
    text code UK "1-32 chars"
    text name "1-100 chars"
    bigint selling_price "0..100000000 IDR"
    text barcode UK "nullable, partial unique"
    uuid category_id FK "nullable"
    boolean active "default true"
    timestamptz created_at
    timestamptz updated_at
  }
  sales {
    uuid id PK
    bigint sale_number UK "sale_number_seq"
    text status "open, paid, cancelled"
    bigint subtotal
    text discount_kind "nullable"
    bigint discount_value "nullable"
    bigint discount_amount
    bigint total
    timestamptz started_at
    timestamptz paid_at "nullable"
    timestamptz cancelled_at "nullable"
  }
  sale_lines {
    uuid id PK
    uuid sale_id FK
    integer position
    uuid sku_id FK
    text sku_code
    text sku_name
    text category_name "nullable"
    bigint unit_price
    integer quantity "1..999"
    text discount_kind "nullable"
    bigint discount_value "nullable"
    bigint discount_amount
    bigint line_total
    bigint net_amount "nullable, set when paid"
  }
  payments {
    uuid id PK
    uuid sale_id FK, UK
    text method "cash, card, qr_ewallet"
    bigint amount_paid
    bigint amount_tendered "nullable, cash only"
    bigint change_amount "nullable, cash only"
    timestamptz recorded_at
  }
```

Indexes:

| Table | Indexes |
|---|---|
| categories | PK (id); unique (lower(name)) |
| skus | PK (id); unique (code); unique (barcode) WHERE barcode IS NOT NULL; (category_id); (lower(name)) |
| sales | PK (id); unique (sale_number); (status, started_at); (paid_at) WHERE status = 'paid' |
| sale_lines | PK (id); unique (sale_id, position); (sku_id) |
| payments | PK (id); unique (sale_id); (method) |

The **sessions** table (token hash, created_at, last_seen_at, expires_at) is owned by the session adapter in `apps/api/src/session/adapters/persistence/`. It is not part of the domain model (ADR-013).

### 4.3 How database constraints back the invariants

| Invariant | Database enforcement |
|---|---|
| SKU code unique (ACC-002) | `unique (code)` → mapped to 409 `sku_code_taken` |
| Barcode unique when given (ACC-003) | Partial unique index on `barcode WHERE barcode IS NOT NULL` → 409 `barcode_taken` |
| Category name unique ignoring case | `unique (lower(name))` → 409 `category_name_taken` |
| Price is whole, non-negative and capped (ACC-004) | `bigint` + `CHECK (selling_price BETWEEN 0 AND 100000000)` |
| Category cannot be removed while it has SKUs (ACC-008) | FK `skus.category_id → categories.id`. The domain checks first and returns 409 `category_has_skus` |
| Recorded lines keep SKU data (ACC-005, ACC-011) | Snapshot columns `sku_code`, `sku_name`, `category_name`, `unit_price` on `sale_lines`. FK on `sku_id` only |
| Sale totals consistent (NFR-003) | `CHECK (subtotal >= 0)`, `CHECK (discount_amount BETWEEN 0 AND subtotal)`, `CHECK (total = subtotal - discount_amount)` |
| Line totals consistent | `CHECK (unit_price >= 0)`, `CHECK (quantity BETWEEN 1 AND 999)`, `CHECK (discount_amount BETWEEN 0 AND unit_price * quantity)`, `CHECK (line_total = unit_price * quantity - discount_amount)` |
| Lines keep their order | `unique (sale_id, position)` |
| Exactly one payment per sale (ACC-026) | `unique (sale_id)` on `payments`, plus the row lock on `sales` (ADR-008) |
| Cash tendered and change | `CHECK (amount_tendered >= amount_paid)`, `CHECK (change_amount = amount_tendered - amount_paid)` |
| Lines and payments are never orphaned | `ON DELETE RESTRICT` on `sale_lines.sale_id` and `payments.sale_id` |
| Unique, increasing sale number (ADR-020) | Sequence `sale_number_seq` and `unique (sale_number)` |
| Status and timestamps agree; enum columns | `status`, `discount_kind` and `method` take the listed values. `paid_at` and `cancelled_at` are set exactly with their status. Enforce these with CHECK constraints in the hand-edited migration |
| Concurrent changes to one sale (web + tablet) | `SELECT ... FOR UPDATE` on the sale row inside one transaction (ADR-008) |

Migrations are generated by `drizzle-kit generate` into `apps/api/migrations/`. Hand-edit them for cross-column CHECKs, partial unique indexes and `sale_number_seq`. Never run `push` against a shared database (QIM-003). The migrations deliverable has not been generated yet.

---

## 5. API

### 5.1 Conventions

| Item | Convention |
|---|---|
| Base path | `/api` |
| Content type | `application/json` |
| Amounts | Integers, whole rupiah. Percentages are numbers with up to 2 decimals in DTOs (`DiscountDto.value`) and are converted to basis points by the API (CONV-015) |
| Errors | Every error has the body `ErrorBody { code, message, fieldErrors?: FieldError[], requestId }`. Schema failures return 422 `validation_failed` with `fieldErrors`. Unexpected errors return 500 `internal_error` with the requestId and no internals |
| Pagination | Offset-based. Query `offset` (min 0, default 0) and `limit` (1-200, default 50). Response `{ items, total, offset, limit }` |
| Security scheme `sessionCookie` | Web app. Cookie `pos_session`: HttpOnly, Secure, SameSite=Strict, Path=/api. State-changing requests must carry an `Origin` header that matches `APP_ORIGIN`, otherwise 403 `origin_rejected` |
| Security scheme `sessionBearer` | Tablet app. `Authorization: Bearer <session token>`. The token is opaque, not a JWT, and is looked up in the session store. (S205C labels the type `bearer-jwt`. The generated contract should declare it as HTTP bearer with an opaque bearer format.) |
| Default protection | A global guard requires a valid session on every endpoint except API-001 and API-002 |

### 5.2 Endpoints

Auth key:
- **public**: no session needed.
- **owner**: a valid session through either scheme.

Every "owner" endpoint can also return 401 `unauthenticated`. Every state-changing "owner" endpoint can also return 403 `origin_rejected` for cookie requests. These two codes are not repeated in the error column below.

| ID | Method | Path | Use case | Auth | Success | Error codes |
|---|---|---|---|---|---|---|
| API-001 | POST | `/api/session` | USC-021 | public (web, sets cookie) | 200 `SessionDto` | 401 invalid_credentials, 422 validation_failed, 429 too_many_attempts |
| API-002 | POST | `/api/session/token` | USC-021 | public (tablet, token in body) | 201 `SessionTokenDto` | 401 invalid_credentials, 422 validation_failed, 429 too_many_attempts |
| API-003 | GET | `/api/session` | USC-023 | owner | 200 `SessionDto` | 401 unauthenticated |
| API-004 | DELETE | `/api/session` | USC-022 | owner | 204 (cookie cleared) | 401, 403 origin_rejected |
| API-005 | GET | `/api/categories` | USC-009 | owner | 200 `CategoryList` | — |
| API-006 | POST | `/api/categories` | USC-006 | owner | 201 `CategoryDto` | 409 category_name_taken, 422 validation_failed |
| API-007 | PATCH | `/api/categories/{categoryId}` | USC-007 | owner | 200 `CategoryDto` | 404 category_not_found, 409 category_name_taken, 422 validation_failed |
| API-008 | DELETE | `/api/categories/{categoryId}` | USC-008 | owner | 204 | 404 category_not_found, 409 category_has_skus |
| API-009 | GET | `/api/skus?search&categoryId&active&offset&limit` | USC-004 | owner | 200 `SkuPage` | 422 validation_failed |
| API-010 | POST | `/api/skus` | USC-001 | owner | 201 `SkuDto` | 409 sku_code_taken, 409 barcode_taken, 422 category_not_found, 422 validation_failed |
| API-011 | GET | `/api/skus/{skuId}` | USC-004 | owner | 200 `SkuDto` | 404 sku_not_found |
| API-012 | PATCH | `/api/skus/{skuId}` | USC-002 | owner | 200 `SkuDto` | 404 sku_not_found, 409 sku_code_taken, 409 barcode_taken, 422 category_not_found, 422 validation_failed |
| API-013 | PUT | `/api/skus/{skuId}/availability` | USC-003 | owner | 200 `SkuDto` | 404 sku_not_found, 422 validation_failed |
| API-014 | GET | `/api/sellable-skus?search\|barcode` | USC-005 | owner | 200 `SellableSkuList` (max 20, active only) | 422 validation_failed |
| API-015 | POST | `/api/sales` | USC-010 | owner | 201 `SaleDto` | — |
| API-016 | GET | `/api/sales?status&date&saleNumber&offset&limit` | USC-019 | owner | 200 `SaleSummaryPage` | 422 validation_failed |
| API-017 | GET | `/api/sales/{saleId}` | USC-019 | owner | 200 `SaleDto` | 404 sale_not_found |
| API-018 | POST | `/api/sales/{saleId}/lines` | USC-011 | owner | 201 `SaleDto` | 404 sale_not_found, 409 sale_not_open, 409 sku_inactive, 422 sku_not_found, 422 validation_failed |
| API-019 | PATCH | `/api/sales/{saleId}/lines/{lineId}` | USC-012 | owner | 200 `SaleDto` | 404 sale_not_found, 404 line_not_found, 409 sale_not_open, 422 discount_exceeds_amount, 422 validation_failed |
| API-020 | DELETE | `/api/sales/{saleId}/lines/{lineId}` | USC-013 | owner | 200 `SaleDto` | 404 sale_not_found, 404 line_not_found, 409 sale_not_open, 422 discount_exceeds_amount |
| API-021 | PUT | `/api/sales/{saleId}/lines/{lineId}/discount` | USC-014 | owner | 200 `SaleDto` | 404 sale_not_found, 404 line_not_found, 409 sale_not_open, 422 discount_exceeds_amount, 422 validation_failed |
| API-022 | DELETE | `/api/sales/{saleId}/lines/{lineId}/discount` | USC-014 | owner | 200 `SaleDto` | 404 sale_not_found, 404 line_not_found, 409 sale_not_open |
| API-023 | PUT | `/api/sales/{saleId}/discount` | USC-015 | owner | 200 `SaleDto` | 404 sale_not_found, 409 sale_not_open, 422 discount_exceeds_amount, 422 validation_failed |
| API-024 | DELETE | `/api/sales/{saleId}/discount` | USC-015 | owner | 200 `SaleDto` | 404 sale_not_found, 409 sale_not_open |
| API-025 | POST | `/api/sales/{saleId}/payment` | USC-016 | owner | 201 `ReceiptDto` | 404 sale_not_found, 409 sale_not_open, 409 sale_has_no_lines, 422 insufficient_tendered, 422 validation_failed |
| API-026 | POST | `/api/sales/{saleId}/cancellation` | USC-017 | owner | 200 `SaleDto` | 404 sale_not_found, 409 sale_not_open |
| API-027 | GET | `/api/sales/{saleId}/receipt` | USC-018 | owner | 200 `ReceiptDto` | 404 sale_not_found, 409 sale_not_paid |
| API-028 | GET | `/api/reports/daily-sales?date` | USC-020 | owner | 200 `DailySalesReportDto` (all zeros if no sales) | 422 validation_failed |

Notes:
- Every sale command returns the whole `SaleDto`, so clients write it straight into their cache (CONV-019).
- In `DailySalesReportDto`, `totalSales` equals the sum of `byPaymentMethod`, the sum of `bySku` and the sum of `byCategory`. `byPaymentMethod` always lists cash, card and qr_ewallet (ACC-031 to ACC-037).
- DTO field definitions are in S205C `dtos`. The OpenAPI / Postman contract has not been generated, so this table and S205C are the reference until it is.

### 5.3 Use cases

| ID | Name | Requirements | Entities | Endpoints |
|---|---|---|---|---|
| USC-001 | Create SKU | REQ-001 | ENT-001, ENT-002 | API-010 |
| USC-002 | Change SKU | REQ-001 | ENT-001, ENT-002 | API-012 |
| USC-003 | Change SKU availability | REQ-003 | ENT-001 | API-013 |
| USC-004 | Browse SKUs | REQ-001, REQ-003 | ENT-001, ENT-002 | API-009, API-011 |
| USC-005 | Find SKU to sell | REQ-003, REQ-004 | ENT-001, ENT-002 | API-014 |
| USC-006 | Create category | REQ-002 | ENT-002 | API-006 |
| USC-007 | Rename category | REQ-002 | ENT-002 | API-007 |
| USC-008 | Remove category | REQ-002 | ENT-002, ENT-001 | API-008 |
| USC-009 | List categories | REQ-002 | ENT-002 | API-005 |
| USC-010 | Start sale | REQ-004 | ENT-003 | API-015 |
| USC-011 | Add SKU to sale | REQ-003, REQ-004, REQ-008 | ENT-001, ENT-003, ENT-004 | API-018 |
| USC-012 | Change line quantity | REQ-004, REQ-008 | ENT-003, ENT-004 | API-019 |
| USC-013 | Remove line | REQ-004, REQ-008 | ENT-003, ENT-004 | API-020 |
| USC-014 | Discount line | REQ-005, REQ-008 | ENT-003, ENT-004 | API-021, API-022 |
| USC-015 | Discount sale | REQ-006, REQ-008 | ENT-003 | API-023, API-024 |
| USC-016 | Record payment | REQ-007, REQ-008, REQ-009 | ENT-003, ENT-004, ENT-005 | API-025 |
| USC-017 | Cancel sale | REQ-008 | ENT-003 | API-026 |
| USC-018 | Show receipt | REQ-009 | ENT-003, ENT-004, ENT-005 | API-027 |
| USC-019 | Find sales | REQ-004, REQ-009 | ENT-003, ENT-004, ENT-005 | API-016, API-017 |
| USC-020 | Report daily sales | REQ-010 | ENT-003, ENT-004, ENT-005 | API-028 |
| USC-021 | Sign in | — (NFR-005) | — | API-001, API-002 |
| USC-022 | Sign out | — (NFR-005) | — | API-004 |
| USC-023 | Check session | — (NFR-005) | — | API-003 |

---

## 6. Security

| Concern | Measure | Implementation |
|---|---|---|
| Authentication | Password sign-in against `OWNER_PASSWORD_HASH`, verified with a slow password hash. Opaque random session token of at least 256 bits, stored hashed. Idle timeout 12 h, absolute lifetime 30 days (ADR-012, ADR-013) | `Argon2PasswordVerifier` (@node-rs/argon2, argon2id) behind the PasswordVerifier port. `drizzle-session.store.ts`. Tokens are hashed with `SESSION_SECRET` |
| Authorization | Every endpoint except API-001 and API-002 needs a valid session from either scheme. No roles, so a valid session is the owner (NFR-005) | Global `SessionGuard` plus a `@Public()` decorator, so new endpoints are protected by default (QIM-005) |
| CSRF | Cookie is SameSite=Strict and first-party (same origin, ADR-018). State-changing cookie requests need a matching `Origin`, otherwise 403 `origin_rejected`. Bearer requests are not affected | `origin-check.guard.ts`, compared with `APP_ORIGIN` |
| Tablet token storage | Token only in OS secure storage (Keychain / Keystore), never in plain storage or logs. Sign-out deletes it and revokes the server session | `expo-secure-store`, read only in `session-token-store.ts` (CONV-023, boundary rule) |
| Brute force | 5 attempts per 15 minutes, then 429 `too_many_attempts` | `@nestjs/throttler` named throttler `sign-in` on API-001 and API-002, in memory. It counts **all** attempts, not only failed ones. That is stricter than the measure and accepted for one owner |
| Input validation | Every body and query is validated on the server with the api-contract schemas. The domain enforces the invariants again | `ZodValidationPipe` with the Zod 4 schemas (CONV-008, CONV-015) |
| Secrets | `DATABASE_URL`, `OWNER_PASSWORD_HASH` and `SESSION_SECRET` are set on the hosting platform. Never committed, logged or sent to clients. The tablet app holds no secrets | Zod env schema at start-up (CONV-012). pino redaction (CONV-013) |
| Transport | HTTPS only with HSTS. HTTP redirects to HTTPS | `helmet` with HSTS. `trust proxy` set to 1 behind the PaaS proxy |
| Personal data | None stored: no customer records. Logs hold no passwords or tokens | Redact `req.headers.cookie`, `req.headers.authorization`, `res.headers["set-cookie"]`, `req.body.password`, `*.token` |

---

## 7. Quality requirements

| NFR | Decisions | Checks |
|---|---|---|
| NFR-001 (desktop and tablet) | ADR-001, ADR-002, ADR-005. Tailwind responsive web (QIM-017). Expo tablet app (QIM-020). CONV-024: touch targets ≥ 44 CSS px / 48 dp, layouts from 768 px in portrait and landscape | Playwright desktop and iPad-landscape projects. Maestro flows on an Android tablet emulator and an iPad simulator. Review against CONV-024 |
| NFR-002 (internet required, clear message when offline) | ADR-019 (no offline mode, reload the sale before retrying payment), ADR-018 (hosted). NetworkError → "not recorded" (CONV-019, CONV-021). Mutations `retry: 0` | Component tests that show "Not recorded" (CONV-025). Tests that refetch the sale after a NetworkError |
| NFR-003 (exact rupiah) | ADR-003, ADR-006, ADR-007 (bigint and the Money value object, BigInt intermediates, half-up rounding), ADR-008 (row lock, one transaction), ADR-017 (largest-remainder allocation). DB CHECK constraints (§4.3) | Unit tests for Money, discounts and allocation (CONV-002, CONV-014). Integration tests: the report total equals the sum of paid sale totals, and the row lock holds under concurrent changes |
| NFR-004 (one owner, one till, small MVP) | ADR-001, ADR-004, ADR-013, ADR-014 (HTTP only), ADR-015 (no cache), ADR-016, ADR-018 (PaaS). In-memory throttler on one instance | Response time and error metrics from the platform. ADR-002 goes against this NFR (see risks) |
| NFR-005 (owner-only access) | ADR-005, ADR-012, ADR-013, ADR-018. Global session guard. Origin check. Throttled sign-in | HTTP tests for API-001 to API-004 with both schemes, the origin check and the 429 limit (`apps/api/test/session/`) |

---

## 8. Cross-cutting concerns

**Error handling.**
- Domain errors are explicit `DomainError` subclasses with a stable code: SaleNotOpen, SaleHasNoLines, SaleNotPaid, DiscountExceedsAmount, InsufficientTendered, SkuInactive, SkuCodeTaken, BarcodeTaken, CategoryNameTaken, CategoryHasSkus, and the NotFound errors (CONV-005, CONV-006).
- A single global `DomainErrorFilter` maps them to the documented status and code.
- Schema failures return 422 `validation_failed` with `fieldErrors`. Anything else returns 500 `internal_error` with the `requestId`.
- Clients throw `ApiError(code, message, fieldErrors, requestId)` or `NetworkError` and show the message, or "not recorded" for a NetworkError (CONV-021).

**Logging.**
- nestjs-pino writes JSON logs with requestId, method, path, status and duration.
- Sale commands add the use case name and sale number.
- Refused payments and failed sign-ins are logged at `warn`.
- Passwords, tokens and cookie values are never logged (CONV-013).

**Observability.**
- Health endpoint (`health.controller.ts`) that checks the database is reachable, for the platform's health checks.
- Counts of refused payments and failed sign-ins come from the logs.
- Response time and error metrics come from the platform.

**Configuration.**
- `process.env` is read only in `infrastructure/config`.
- It is validated with a Zod schema at start-up, and the API refuses to start on a missing or invalid value (CONV-012).
- The report time zone is the domain constant `Asia/Jakarta`, not configuration (ADR-016).
- The clients read the API base URL at build time.

**Environment variables.**

| Name | Purpose | Secret | Client-visible |
|---|---|---|---|
| `DATABASE_URL` | PostgreSQL connection for the API and `drizzle-kit migrate`. Set on the PaaS | yes | no |
| `OWNER_PASSWORD_HASH` | argon2id hash of the owner's password (ADR-013) | yes | no |
| `SESSION_SECRET` | Key for hashing session tokens. Rotating it revokes every session | yes | no |
| `APP_ORIGIN` | Web origin checked against `Origin` (CSRF). Also used for the cookie settings | no | no |
| `PORT` | HTTP port given by the PaaS | no | no |
| `NODE_ENV` | production / development / test. Production turns on Secure cookies and HSTS | no | no |
| `LOG_LEVEL` | pino level, default `info` | no | no |
| `VITE_API_BASE_URL` | Web API base, `/api` (same origin, ADR-018) | no | yes |
| `EXPO_PUBLIC_API_BASE_URL` | HTTPS API base URL for the tablet, set per EAS build profile | no | yes |

---

## 9. Libraries

The table is sorted backend first, then frontend. **Verified = no** means the library is an open item; see §12.

| App | Concern | Library | Version | Licence | Verified | Reason (short) |
|---|---|---|---|---|---|---|
| backend | framework | @nestjs/core, @nestjs/common | 11.1.x | MIT | yes | ADR-004. Stays on 11 until @nestjs/throttler and nestjs-pino support NestJS 12 |
| backend | http-platform | @nestjs/platform-express (Express 5) | 11.1.x | MIT | yes | QIM-006. Default platform. Set `trust proxy` to 1 behind the PaaS |
| backend | http-platform | cookie-parser | 1.4.7 | MIT | yes | QIM-006. Reads `pos_session`. Accepted risk: last release Oct 2024, no open advisory |
| backend | http-platform | helmet | 8.3.x | MIT | yes | QIM-006. Security headers and HSTS |
| backend | orm | drizzle-orm | 0.45.x | Apache-2.0 | yes | QIM-003. `.for('update')`, bigint mode 'number' with safe-integer checks, sequences. 1.0 is RC, upgrade later |
| backend | migrations | drizzle-kit | 0.x paired with drizzle-orm 0.45 | MIT | **no** | QIM-003. SQL migrations, hand-edited for CHECKs. Exact version not confirmed |
| backend | orm | pg (node-postgres) | 8.x | MIT | **no** | Driver under drizzle. Not web-checked |
| backend | validation | zod | 4.x (4.6.x) | MIT | yes | QIM-004. Shared schemas and env validation. Standard Schema |
| backend | auth-security | @node-rs/argon2 | 2.0.x | MIT | yes | QIM-005. argon2id with prebuilt binaries. Accepted risk: release cadence unclear |
| backend | auth-security | @nestjs/throttler | 6.5.x | MIT | yes | QIM-005. Sign-in limit of 5 per 15 min |
| backend | logging | nestjs-pino (pino, pino-http) | 4.6.x | MIT | yes | QIM-007. Request logs, requestId, redaction |
| backend | testing | vitest | 4.x | MIT | yes | QIM-008. One runner for API, api-contract and web |
| backend | testing | unplugin-swc with @swc/core | latest 1.x | MIT | **no** | QIM-008. Decorator metadata under Vitest. Vitest 4 compatibility not confirmed |
| backend | testing | @testcontainers/postgresql | 11.x | MIT | yes | QIM-008. Fresh PostgreSQL per run. Needs Docker |
| backend | testing | supertest | 7.x | MIT | **no** | QIM-008. HTTP tests. Not web-checked |
| backend | lint-format-boundaries | typescript | 6.0.x | Apache-2.0 | yes | Pinned to 6.0 because the tooling uses the JS compiler API (TS 7 is a Go port) |
| backend | lint-format-boundaries | eslint + typescript-eslint | 10.x / 8.65+ | MIT | yes | QIM-011. Flat config. ESLint 9 is EOL |
| backend | lint-format-boundaries | prettier | 3.9.x | MIT | yes | QIM-011. Repo-wide formatting |
| backend | lint-format-boundaries | dependency-cruiser | 18.x | MIT | yes | QIM-011. Layer rules and cycle detection |
| backend | monorepo-tooling | npm workspaces | npm 11 | Artistic-2.0 | **no** | QIM-010. Built into npm, not separately checked |
| backend | date | Built-in Date and Intl | ECMAScript (Node 24, browsers, Hermes) | n/a | **no** | QIM-009. Fixed +07:00. Hermes Intl time zone support not confirmed |
| frontend | framework | react, react-dom | 19.2.x | MIT | yes | ADR-005. Same version as Expo SDK 58 |
| frontend | build | vite + @vitejs/plugin-react | 8.1.x / 6.x | MIT | yes | ADR-005. Dev proxy for `/api` |
| frontend | web-routing | @tanstack/react-router + router-plugin | 1.x | MIT | yes | QIM-012 (user's choice over React Router). `_authenticated` layout with `beforeLoad` |
| frontend | server-state | @tanstack/react-query | 5.x | MIT | yes | QIM-013. Web and tablet. Mutations `retry: 0`, setQueryData |
| frontend | client-state | None: React state and context | n/a | n/a | yes | QIM-014 |
| frontend | forms | @tanstack/react-form | 1.x | MIT | yes | QIM-015 (user's choice over react-hook-form). Zod as Standard Schema |
| frontend | http-client | Built-in fetch with a typed wrapper | n/a | n/a | yes | QIM-016. ApiError and NetworkError |
| frontend | web-styling | tailwindcss + @tailwindcss/vite | 4.2.x | MIT | **no** | QIM-017. Vite 8 peer support not confirmed. Fallback: @tailwindcss/postcss |
| frontend | web-testing | @testing-library/react + jsdom | 16.x | MIT | **no** | QIM-018. Versions not web-checked |
| frontend | web-testing | @playwright/test | 1.65.x | Apache-2.0 | yes | QIM-018. Desktop and iPad projects. Read the breaking changes before pinning |
| frontend | framework | expo (react-native) | SDK 58 (RN 0.88, React 19.2) | MIT | yes | ADR-002. EAS Build |
| frontend | tablet-navigation | expo-router | bundled with SDK 58 | MIT | yes | QIM-019. `Stack.Protected` |
| frontend | tablet-styling | React Native StyleSheet | RN 0.88 | MIT | yes | QIM-020. theme.ts with a 48 dp minimum touch target |
| frontend | tablet-secure-storage | expo-secure-store | bundled with SDK 58 | MIT | yes | QIM-021. Keychain and Keystore |
| frontend | tablet-testing | jest-expo + @testing-library/react-native | ~58.x / 14+ | MIT | yes | QIM-022 |
| frontend | tablet-testing | Maestro CLI | latest CLI, pinned in CI | Apache-2.0 | **no** | QIM-022. Current version number not confirmed |

---

## 10. Code organisation

### 10.1 Folder structure (main paths)

| Path | Layer | Contains |
|---|---|---|
| `package.json`, `eslint.config.js`, `.prettierrc.json`, `.dependency-cruiser.cjs`, `tsconfig.base.json` | root tooling | Workspaces and scripts (lint, format, format:check, depcruise, typecheck, test, test:integration, e2e:web, build), flat ESLint config, Prettier, layer rules, strict TS base |
| `packages/api-contract/src/{common,catalogue,sales,session}/`, `index.ts` | api-contract | Zod schemas and `z.infer` DTO types. Imports only zod |
| `apps/api/src/main.ts`, `app.module.ts` | infrastructure | Bootstrap (trust proxy, helmet, cookie-parser, pino, `/api` prefix, serves the web app). Composition root with the global SessionGuard, OriginCheckGuard and DomainErrorFilter |
| `apps/api/src/infrastructure/{config,database,logging,security,clock}/` | infrastructure | Env schema, Drizzle client and TransactionRunner, logger options, Argon2PasswordVerifier and throttler, SystemClock |
| `apps/api/migrations/` | infrastructure | drizzle-kit SQL migrations, hand-edited |
| `apps/api/src/shared/{domain,application/ports,adapters/http}/` | domain / application / adapters | DomainError base. Clock and TransactionRunner ports. Error filter, Zod pipe, health controller |
| `apps/api/src/domains/catalogue/{domain,application,adapters}/`, `catalogue.module.ts`, `index.ts` | all backend layers | SKU and Category entities and value objects. Use cases USC-001 to USC-009. Controllers for API-005 to API-014. Drizzle persistence. The public index exports only find-sku-to-sell |
| `apps/api/src/domains/sales/{domain,application,adapters}/`, `sales.module.ts`, `index.ts` | all backend layers | Sale aggregate, value objects, allocation, ReportDay. Use cases USC-010 to USC-020. Ports, including `extensions/`. Controllers for API-015 to API-028. Drizzle persistence with FOR UPDATE. CatalogueLookup adapter. Not-implemented extension adapters |
| `apps/api/src/session/{application,adapters}/`, `session.module.ts` | application / adapters / infrastructure | USC-021 to USC-023. Session controller (API-001 to API-004), guards, sessions table and store |
| `apps/api/test/{support,catalogue,sales,session}/` | tests | Fakes of every port, Testcontainers setup, `*.spec.ts` unit tests, `*.int-spec.ts` integration tests |
| `apps/web/src/{app,routes,features,ui,api-client}/`, `apps/web/e2e/` | web layers | Router and providers. File routes (`_authenticated` layout). Features sign-in, till, catalogue, report. Tailwind UI. Fetch client. Playwright specs |
| `apps/tablet/app/`, `apps/tablet/src/{features,ui,api-client}/`, `apps/tablet/.maestro/` | tablet layers | Expo Router routes (`(authenticated)` group). Features. StyleSheet UI and theme. Fetch client with secure-store token. Maestro flows |

### 10.2 Conventions

| ID | App | Topic | Rule (short) | Enforced by |
|---|---|---|---|---|
| CONV-001 | backend | naming | Use the ubiquitous language (Sku, Sale, SaleLine, Payment, Money…). Name use cases after business actions. PascalCase classes, kebab-case files with a role suffix | review |
| CONV-002 | backend | value objects | Immutable, private constructor, validating factory, `equals()`. Money uses BigInt intermediates and rounds half up from basis points | test |
| CONV-003 | backend | aggregates | Change lines and payment only through Sale. One use case does getForUpdate → one change → save, in one transaction | review |
| CONV-004 | backend | repositories | Ports in application/ports, one per aggregate root, using domain objects only. Drizzle types stay in adapters/persistence with mappers | lint |
| CONV-005 | backend | error handling | DomainError subclasses with stable API codes. Only DomainErrorFilter maps them to HTTP. No magic return values | test |
| CONV-006 | backend | null handling | No null in domain or application. `T \| undefined` in adapters becomes a NotFound DomainError | review |
| CONV-007 | backend | function size | Warnings at max-lines-per-function 40, max-params 3, complexity 10 | lint |
| CONV-008 | backend | controllers | Humble: Zod pipe, one use case, presenter. No business rules or DB access | review |
| CONV-009 | backend | DI | Domain and application classes have no Nest imports. Modules bind ports with Symbol tokens and useFactory. No other place builds an adapter | lint |
| CONV-010 | backend | third-party code | drizzle and pg only in persistence and database. argon2 only in security. pino only through Nest Logger | lint |
| CONV-011 | backend | time | Read the time only through the Clock port. REPORT_TIME_ZONE lives in report-day.ts. Store UTC. No `new Date()` or `Date.now()` in domain or application | lint |
| CONV-012 | backend | configuration | `process.env` only in infrastructure/config, Zod-validated, fail fast. Never log configuration | test |
| CONV-013 | backend | logging | nestjs-pino only, with redaction. Use case and sale number on sale commands. Refused payments and failed sign-ins at warn | test |
| CONV-014 | backend | tests | F.I.R.S.T., one behaviour per test. Unit tests use fakes. Integration tests (`*.int-spec.ts`) use Testcontainers and run migrations first | test |
| CONV-015 | backend | api-contract | Only Zod schemas and inferred types, importing only zod. Amounts are `int()`. Percentages have ≤ 2 decimals and the API converts them to basis points | lint |
| CONV-016 | backend | comments, formatting | Comments explain why. Prettier formats. Formatting and renames go in separate commits | review |
| CONV-017 | frontend | naming, structure | Group by feature. PascalCase components, `useXxx` hooks. Route files only render screens | review |
| CONV-018 | frontend | business rules | Clients never compute totals, discounts or change. They show API amounts | review |
| CONV-019 | frontend | server state | One query-key factory per feature. Mutations `retry: 0` and setQueryData. On NetworkError, refetch the sale before retrying | test |
| CONV-020 | frontend | forms | TanStack Form with the api-contract schema. Map 422 fieldErrors onto fields and keep the input | test |
| CONV-021 | frontend | error handling | The api-client returns DTOs or throws ApiError or NetworkError. Screens show "not recorded" on NetworkError | test |
| CONV-022 | frontend | money and time display | `Intl.NumberFormat('id-ID', IDR, 0 decimals)`. `Intl.DateTimeFormat` with Asia/Jakarta. One formatter module per app | test |
| CONV-023 | frontend | token storage | The tablet token lives only in expo-secure-store, used only by session-token-store.ts. No AsyncStorage, no logging | lint |
| CONV-024 | frontend | touch layout | ≥ 44 CSS px (web) and ≥ 48 dp (tablet). Works from 768 px in both orientations | review |
| CONV-025 | frontend | tests | Query by role and label. Fake the api-client at the module boundary. Playwright and Maestro for e2e | test |
| CONV-026 | frontend | component size | Warnings above 200 lines per component file and 50 per function | lint |

### 10.3 Boundary enforcement

All rules are enforced by **dependency-cruiser** (`.dependency-cruiser.cjs`) in CI:

| App | Rule |
|---|---|
| backend | domain imports nothing: no other layer and no npm or core packages |
| backend | application imports only domain (its own module and shared). No @nestjs, drizzle-orm, pg or api-contract |
| backend | adapters import only application, domain, api-contract and their own framework or driver packages. Never infrastructure or `*.module.ts` |
| backend | Only infrastructure, `*.module.ts` and `main.ts` import module files (single composition root) |
| backend | api-contract imports only zod. Nothing in api-contract imports `apps/*` |
| backend | Sales reaches Catalogue only through `catalogue/index.ts`, and only from `sales/adapters/catalogue-lookup` (ADR-009) |
| all | No dependency cycles (`no-circular`) |
| web | web-features never imports apps/api, apps/tablet or another feature's internals |
| web | web-ui imports no features, routes, app, api-client or api-contract |
| web | web-api-client imports only api-contract |
| tablet | tablet-features never imports apps/api, apps/web or another feature's internals |
| tablet | tablet-ui imports no features, app, api-client or api-contract |
| tablet | tablet-api-client imports only api-contract and is the only importer of expo-secure-store |

### 10.4 Quality gates

| Stage | Command | Blocks |
|---|---|---|
| pre-commit | `npx prettier --check <staged files>` | yes |
| pre-commit | `npx eslint --max-warnings=-1 <staged .ts/.tsx>` | yes |
| ci | `npm ci` | yes |
| ci | `npm run format:check` | yes |
| ci | `npm run lint` | yes |
| ci | `npm run typecheck` | yes |
| ci | `npx depcruise apps packages --config .dependency-cruiser.cjs` | yes |
| ci | `npm run test --workspaces --if-present` | yes |
| ci | `npm run test:integration --workspace apps/api` | yes |
| ci | `npm run build --workspaces --if-present` | yes |
| ci | `npm run e2e --workspace apps/web` | yes |
| ci | `maestro test apps/tablet/.maestro` (on an EAS or emulator build, before a tablet release) | no |
| ci | `npm audit --omit=dev --audit-level=high` | yes |

---

## 11. Testing strategy

| Level | Covers | Tools |
|---|---|---|
| Unit | The Sale aggregate without a database: totals, line and sale discounts with half-up rounding (ACC-012 to ACC-021), payment rules and change (ACC-022 to ACC-026), finality and cancellation (ACC-027, ACC-028), and sale-discount allocation that sums exactly (ADR-017). SKU and Category invariants. Use cases against in-memory fakes of the ports. Web and tablet components | Vitest (API, api-contract, web), unplugin-swc, @testing-library/react, jest-expo + @testing-library/react-native |
| Integration | Repositories, the CatalogueLookup adapter and the daily report query on real PostgreSQL: unique and check constraints, the row lock under concurrent changes to one sale, WIB day boundaries around 17:00 UTC, and report totals equal to the sum of paid sale totals (ACC-031 to ACC-037, NFR-003). HTTP endpoints with both security schemes and every error code | Vitest, @testcontainers/postgresql (runs migrations first), supertest |
| End-to-end | Web in a browser: sign in, create a category and SKU, ring up a sale, discount, pay in cash, receipt, report (desktop and iPad viewports). Tablet: the same till flow on an Android tablet emulator and an iPad simulator | Playwright, Maestro |

Rules:
- One behaviour per test, named in business words (CONV-014, CONV-025).
- Unit tests never touch a database.
- Integration tests need Docker, locally and in CI.

---

## 12. Risks and open items

### 12.1 Risks

| Risk | Mitigation |
|---|---|
| The separate tablet app (ADR-002) roughly doubles the screen work and adds app-store builds for a one-owner MVP. NFR-001 alone would be met by the responsive web app | Share api-contract. Build each feature in web first, then in the tablet app. The responsive web app is the fallback on the tablet |
| iPad distribution needs an Apple developer account and review. Android needs a signed build | Set up developer accounts and EAS build profiles early. Use internal or private distribution |
| A payment response is lost after the server committed it, so the owner thinks the sale is unpaid | Clients reload the sale before retrying (ADR-019). A second payment is refused with `sale_not_open` |
| The shop is not in WIB, so report days would be wrong | Times are stored in UTC and the zone is one constant (ADR-016). Changing it changes no stored data |
| The owner password is configuration, so changing it means changing an env variable and restarting | Document the procedure. Rotate `SESSION_SECRET` to revoke sessions. Add an owner table only if a password-change screen is required |
| ACC-033 could mean per-SKU amounts after line discounts only | ADR-017 allocates the sale discount. The report also shows line and sale discount totals, so either reading can be checked |
| Intermediate products in percentage calculations exceed JS safe integers | BigInt intermediates. Caps on price (100,000,000 IDR) and quantity (999) (ADR-007) |
| NestJS 12 and drizzle-orm 1.0 are pending upgrades | Pinned to NestJS 11.1.x and drizzle-orm 0.45.x. Upgrade each as its own task once plugins support it (S303C) |
| cookie-parser has had no release since Oct 2024. @node-rs/argon2 release cadence is unclear | Accepted risks in S303C. No known vulnerabilities. Alternatives are listed in §9 |

### 12.2 Unverified libraries (`verified: false`)

Confirm each of these before installing. None is settled.

| Library | What to confirm |
|---|---|
| drizzle-kit | The exact 0.x version paired with drizzle-orm 0.45.x (`npm view drizzle-kit version`) |
| pg (node-postgres) 8.x | Latest 8.x and any advisories |
| unplugin-swc with @swc/core | Compatibility with Vitest 4. Run the first Nest integration test as a smoke check |
| supertest 7.x | Current version and compatibility |
| npm workspaces (npm 11) | Workspace detection by Expo SDK 58 Metro |
| Built-in Date and Intl | Hermes `Intl` time zone support for `Asia/Jakarta` on Android and iPad. A tablet unit test must show `paidAt` in WIB |
| tailwindcss with @tailwindcss/vite 4.2.x | Whether the peer range includes Vite 8. If not, use `@tailwindcss/postcss` |
| @testing-library/react 16.x with jsdom | Versions under Vitest 4 |
| Maestro CLI | Current version, to pin in CI |

### 12.3 Open questions and undecided items

- S205C `openQuestions` and S303C `openQuestions` are both empty. No open questions are carried over.
- The PaaS provider and region are not chosen yet. They are decided at hosting setup (ADR-018).
- The OpenAPI/Postman contract, SQL migrations and prototype deliverables have not been generated.
- The S205C security scheme `sessionBearer` is typed `bearer-jwt`, but the token is opaque. The generated contract must declare an opaque bearer token (see §5.1).
- The brute-force measure says "5 failed attempts". The chosen `@nestjs/throttler` counts all attempts (accepted, see §6). Revisit if the owner is locked out in normal use.

---

## 13. Traceability matrix

| Requirement | Use cases | Endpoints | Tables |
|---|---|---|---|
| REQ-001 | USC-001, USC-002, USC-004 | API-009, API-010, API-011, API-012 | skus, categories |
| REQ-002 | USC-006, USC-007, USC-008, USC-009 | API-005, API-006, API-007, API-008 | categories, skus |
| REQ-003 | USC-003, USC-004, USC-005, USC-011 | API-009, API-011, API-013, API-014, API-018 | skus, categories, sales, sale_lines |
| REQ-004 | USC-005, USC-010, USC-011, USC-012, USC-013, USC-019 | API-014, API-015, API-016, API-017, API-018, API-019, API-020 | skus, categories, sales, sale_lines, payments |
| REQ-005 | USC-014 | API-021, API-022 | sales, sale_lines |
| REQ-006 | USC-015 | API-023, API-024 | sales |
| REQ-007 | USC-016 | API-025 | sales, sale_lines, payments |
| REQ-008 | USC-011, USC-012, USC-013, USC-014, USC-015, USC-016, USC-017 | API-018 to API-026 | sales, sale_lines, payments, skus |
| REQ-009 | USC-016, USC-018, USC-019 | API-016, API-017, API-025, API-027 | sales, sale_lines, payments |
| REQ-010 | USC-020 | API-028 | sales, sale_lines, payments |
| NFR-005 (sign-in) | USC-021, USC-022, USC-023 | API-001, API-002, API-003, API-004 | sessions (adapter-owned, ADR-013) |

Entity to table mapping:

| Entity | Table |
|---|---|
| ENT-001 | skus |
| ENT-002 | categories |
| ENT-003 | sales |
| ENT-004 | sale_lines |
| ENT-005 | payments |

---

## 14. Appendix: Step 2 questions and answers

| Key | Round | Question (short) | Answer |
|---|---|---|---|
| QAR-001 | 1 | Is this a full-stack build? | Full stack: browser frontend and backend |
| QRQ-010 | 1 | How should the till run on the tablet (NFR-001)? | Other: "separate project sharing the model base, the backend cater for both" |
| QAR-002 | 1 | Frontend framework? | React (SPA built with Vite) |
| QAR-003 | 1 | Backend language? | Node.js with TypeScript |
| QAR-006 | 1 | Database? | PostgreSQL |
| QAR-007 | 1 | How should the owner sign in (NFR-005)? | Password sign-in with a server session in an HTTP-only cookie |
| QAR-004 | 1 | Communication beyond HTTP(S)? | None, request and response only |
| QAR-005 | 1 | Backend cache? | No cache |
| QAR-008 | 1 | Code structure? | Clean Architecture with a domain layer and ports |
| QAR-009 | 1 | How is the report day decided (REQ-010)? | Always Western Indonesia Time (WIB, UTC+7) |
| QAR-010 | 1 | Deployment target? | Managed app platform (PaaS) with a managed database |
| QAR-012 | 2 | Tablet app technology and platform? | React Native with Expo. Both Android and iPad |
| QAR-013 | 2 | What do the clients share, and how is the code laid out? | API contract types and validation schemas only. One monorepo |
| QAR-011 | 2 | Node.js backend framework? | NestJS |
| QAR-014 | 2 | How does the tablet app sign in? | The same server session, sent as a bearer token from secure storage |
| QAR-015 | 2 | Which features in the tablet app? | Till, report, catalogue (all) |
