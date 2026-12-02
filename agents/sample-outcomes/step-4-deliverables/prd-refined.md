<!--
Generator: step-4-deliverables-refined-prd
Date: 2026-12-02
Source: .aicontext/S105C-req-refinement-prd.json
Source sha256: 173f77118acd864248a111684309d349c4885306d1247b12662b6fba5c575a40
-->

# Refined product requirements: point of sale for a café or food counter

## 1. Summary

**Problem.** A single café or food counter needs a simple way to ring up menu items, take payment and see what it sold, without printing, ingredient tracking or complex product set-up.

**Goal.** An MVP point of sale for one shop with one till, operated by the owner, that records sales with discounts and payments, shows the receipt on screen and reports daily sales, with contracts in place so printing, ingredients, payment gateways, accounting export and a public API can be added later.

**In scope**
- Managing SKUs (code, name, selling price, barcode, category, active) and categories
- Ringing up a sale from active SKUs, changing it or cancelling it before payment
- Manual discounts on an item line and on the whole sale, as a percentage or a fixed amount
- Recording payment by exactly one method per sale: cash (with change), card or QR / e-wallet, all recorded manually
- Receipt shown on screen after payment
- Daily sales report: total per day, per payment method, per SKU, per category and total discount
- Interfaces (contracts only) for receipt printing, ingredients, payment terminal or gateway, accounting export and a public API

**Out of scope**
- Receipt printing (interface only)
- Ingredients and recipes (interface only)
- Payment terminal or gateway integration (interface only)
- Export to accounting (interface only)
- Public API for other systems (interface only)
- Stock tracking and stock quantities
- Product variants (each variant is its own SKU)
- Cost price
- Void or refund of a paid sale
- Split payment across several methods
- Tax on sales
- Cash shifts and till counts
- Customer records
- Digital receipts sent to the customer
- Predefined discounts
- Reports over a free date range
- Several shops or several tills
- User roles and permissions
- Selling offline

## 2. Users and their goals

| ID | Name | Goals |
|---|---|---|
| ACT-001 | Owner | Maintain the menu of SKUs, prices and categories; Ring up sales, give discounts and record payment; Show the customer a receipt on screen; See daily sales totals |

## 3. Glossary

| Term | Meaning |
|---|---|
| SKU | A menu item the shop sells, such as one drink or one pastry. Each variant (for example a size) is its own SKU. |
| Category | A group of SKUs, such as drinks or pastries. |
| Sale | One customer purchase at the till, from the first item rung up until it is paid or cancelled. The sale is the root that owns its lines and its payment. |
| Sale line | One SKU on a sale with its quantity, price and optional discount. |
| Payment | The record of how a sale was paid. |
| Receipt | The proof of a paid sale shown on screen. |
| Daily sales report | The totals of paid sales for one chosen day. |
| Owner | The one user of the till, who does everything. |

## 4. Domain model

### 4.1 Domains

| ID | Name | Responsibility | Requirements | Relations |
|---|---|---|---|---|
| DOM-001 | Catalogue | Keeps the SKUs the shop sells, their selling prices and categories, and which SKUs are available for sale. Does not record sales, payments or stock. | REQ-001, REQ-002, REQ-003 | none |
| DOM-002 | Sales | Rings up sales, applies discounts, records payment, shows the receipt and reports sales. Does not decide prices or which SKUs exist; it copies what it needs from the catalogue at the moment of sale. | REQ-004, REQ-005, REQ-006, REQ-007, REQ-008, REQ-009, REQ-010 | With DOM-001: looks up active SKUs by name, code or barcode and copies the SKU code, name, category and selling price into the sale line, so later catalogue changes do not alter recorded sales. |

### 4.2 Entities

#### ENT-001 SKU
A menu item the shop sells. Each variant is its own SKU.

| Attribute | Meaning | Required |
|---|---|---|
| code | Unique identifier of the SKU | yes |
| name | Name shown at the till and on the receipt | yes |
| selling price | Price per unit in whole Indonesian rupiah (IDR) | yes |
| barcode | Code that can be scanned or typed to find the SKU | no |
| category | Group the SKU belongs to, used for finding it and for the report | no |
| active | Whether the SKU can be added to a sale | yes |

- States: active, inactive
- Invariants:
  - The code is unique
  - A barcode, when given, is unique
  - The selling price is a whole number of rupiah and not below zero
  - An inactive SKU cannot be added to a sale

#### ENT-002 Category
A group of SKUs, such as drinks or pastries.

| Attribute | Meaning | Required |
|---|---|---|
| name | Name of the group | yes |

- States: none
- Invariants:
  - The name is unique
  - A category that still has SKUs cannot be removed

#### ENT-003 Sale
One customer purchase at the till, from the first item rung up until it is paid or cancelled. The sale is the root that owns its lines and its payment.

| Attribute | Meaning | Required |
|---|---|---|
| sale number | Unique number that identifies the sale on the receipt | yes |
| status | Open, paid or cancelled | yes |
| sale discount | Discount on the whole sale, as a percentage or a fixed amount in IDR, typed in by the owner | no |
| subtotal | Sum of the line totals after line discounts | yes |
| total | Subtotal minus the sale discount; the amount the customer pays | yes |
| started at | When the sale was started | yes |
| paid at | When the payment was recorded; this date decides the report day | no |

- States: open, paid, cancelled
- Invariants:
  - Lines can be added, changed or removed, and discounts given, only while the sale is open
  - A sale with no lines cannot be paid
  - The total equals the subtotal minus the sale discount and is never below zero
  - A paid sale is final: it cannot be changed or cancelled
  - Only an open sale can be cancelled
  - A paid sale has exactly one payment

#### ENT-004 Sale line
One SKU on a sale with its quantity, price and optional discount.

| Attribute | Meaning | Required |
|---|---|---|
| SKU code, name and category | Copied from the SKU when the line is added | yes |
| unit price | Selling price of the SKU in IDR when the line was added | yes |
| quantity | Whole number of units ordered, at least 1 | yes |
| line discount | Discount on this line, as a percentage or a fixed amount in IDR, typed in by the owner | no |
| line total | Unit price times quantity minus the line discount | yes |

- States: none
- Invariants:
  - The quantity is a whole number of at least 1
  - A percentage discount is between 0 and 100
  - A fixed discount is not more than the line amount, so the line total is never below zero
  - Changing the SKU's price in the catalogue does not change an existing line

#### ENT-005 Payment
The record of how a sale was paid.

| Attribute | Meaning | Required |
|---|---|---|
| method | Cash, card or QR / e-wallet; card and QR / e-wallet are recorded manually | yes |
| amount paid | Amount the sale is settled for, equal to the sale total | yes |
| amount tendered | Cash handed over by the customer | no |
| change | Cash given back: amount tendered minus the sale total | no |

- States: none
- Invariants:
  - One payment pays the whole sale by one method
  - For cash, the amount tendered is at least the sale total, and change is the difference
  - For card and QR / e-wallet, the amount paid equals the sale total and there is no change

### 4.3 Relationships

| From | To | Cardinality | Description |
|---|---|---|---|
| ENT-002 Category | ENT-001 SKU | 1:N | A category groups many SKUs; a SKU is in at most one category |
| ENT-003 Sale | ENT-004 Sale line | 1:N | A sale has one or more lines |
| ENT-001 SKU | ENT-004 Sale line | 1:N | A SKU appears on many sale lines, each with its own copy of the SKU details and price |
| ENT-003 Sale | ENT-005 Payment | 1:1 | A paid sale has exactly one payment |

```mermaid
erDiagram
    CATEGORY ||--o{ SKU : "groups"
    SKU ||--o{ SALE_LINE : "copied into"
    SALE ||--|{ SALE_LINE : "has"
    SALE ||--o| PAYMENT : "paid by"
```

## 5. Requirements

### REQ-001 Maintain SKUs
- Priority: must
- Actors: ACT-001 Owner
- Entities: ENT-001 SKU, ENT-002 Category
- Story: As an owner, I want that a SKU to be maintained with a unique code, a name, a selling price in IDR, an optional barcode and a category so that each menu item is rung up under the right name at the right price.

Acceptance criteria:
- **ACC-001** (stated)
  - Given the owner on the SKU form
  - When they create a SKU with a new code, the name Iced Tea, a selling price of 12,000 IDR and the category Drinks
  - Then the SKU is active and can be added to a sale
- **ACC-002** (added)
  - Given a SKU with code DRK-01
  - When the owner creates another SKU with code DRK-01
  - Then it is refused and no SKU is created
- **ACC-003** (added)
  - Given a SKU with a barcode
  - When the owner gives another SKU the same barcode
  - Then it is refused
- **ACC-004** (added)
  - Given the owner on the SKU form
  - When they save without a name or with a negative or fractional price
  - Then it is refused, saying what is wrong
- **ACC-005** (added)
  - Given Iced Tea at 12,000 IDR that was sold in a paid sale
  - When the owner changes its price to 13,000 IDR
  - Then new sale lines use 13,000 IDR and the paid sale still shows 12,000 IDR

### REQ-002 Maintain categories
- Priority: must
- Actors: ACT-001 Owner
- Entities: ENT-002 Category
- Story: As an owner, I want that categories to be maintained with unique names so that SKUs are easy to find at the till and sales can be totalled per category.

Acceptance criteria:
- **ACC-006** (stated)
  - Given no category named Drinks
  - When the owner creates the category Drinks
  - Then it can be chosen for a SKU
- **ACC-007** (added)
  - Given a category named Drinks
  - When the owner creates another category named Drinks
  - Then it is refused
- **ACC-008** (added)
  - Given a category that still has SKUs
  - When the owner removes it
  - Then it is refused, naming the SKUs that still belong to it

### REQ-003 Hide a SKU from sale
- Priority: must
- Actors: ACT-001 Owner
- Entities: ENT-001 SKU
- Story: As an owner, I want that a SKU to be marked inactive when it is no longer offered so that it cannot be sold by mistake while its sales history is kept.

Acceptance criteria:
- **ACC-009** (stated)
  - Given an inactive SKU
  - When the owner searches for it or scans its barcode at the till
  - Then it cannot be added to the sale
- **ACC-010** (added)
  - Given an inactive SKU
  - When the owner marks it active again
  - Then it can be added to a sale
- **ACC-011** (added)
  - Given a SKU sold earlier today
  - When the owner marks it inactive
  - Then today's sales report still includes what it sold

### REQ-004 Ring up a sale
- Priority: must
- Actors: ACT-001 Owner
- Entities: ENT-001 SKU, ENT-003 Sale, ENT-004 Sale line
- Story: As an owner, I want that a sale to be built from active SKUs, found by name, code or barcode, with a whole quantity per line, and to be changeable until payment, so that every item the customer orders is charged correctly.

Acceptance criteria:
- **ACC-012** (stated)
  - Given a new open sale
  - When the owner adds Iced Tea at 12,000 IDR with quantity 2 and Croissant at 20,000 IDR with quantity 1
  - Then the sale has two lines and a subtotal of 44,000 IDR
- **ACC-013** (added)
  - Given an open sale
  - When the owner enters a quantity of 0, a negative quantity or a fraction
  - Then it is refused and the sale does not change
- **ACC-014** (stated)
  - Given an open sale with two lines
  - When the owner changes a quantity or removes a line
  - Then the lines and totals are updated
- **ACC-015** (added)
  - Given an open sale
  - When the owner scans or types a barcode that matches no SKU
  - Then they are told no SKU was found and the sale does not change

### REQ-005 Discount an item line
- Priority: must
- Actors: ACT-001 Owner
- Entities: ENT-004 Sale line
- Story: As an owner, I want that a sale line to be discounted by a percentage or a fixed amount I type in at checkout so that I can give a price reduction on a single item.

Acceptance criteria:
- **ACC-016** (stated)
  - Given an open sale with a line of 2 x 20,000 IDR
  - When the owner gives the line a 10% discount
  - Then the line total is 36,000 IDR
- **ACC-017** (stated)
  - Given an open sale with a line of 1 x 20,000 IDR
  - When the owner gives the line a discount of 5,000 IDR
  - Then the line total is 15,000 IDR
- **ACC-018** (added)
  - Given an open sale with a line of 1 x 20,000 IDR
  - When the owner enters a discount above 100% or above 20,000 IDR
  - Then it is refused and the line does not change

### REQ-006 Discount the whole sale
- Priority: must
- Actors: ACT-001 Owner
- Entities: ENT-003 Sale
- Story: As an owner, I want that a sale to be discounted as a whole by a percentage or a fixed amount I type in at checkout, after any line discounts, so that I can give a reduction on the whole order.

Acceptance criteria:
- **ACC-019** (stated)
  - Given an open sale with a subtotal of 50,000 IDR after line discounts
  - When the owner gives a 10% sale discount
  - Then the total is 45,000 IDR
- **ACC-020** (added)
  - Given an open sale with a subtotal of 50,000 IDR
  - When the owner gives a fixed sale discount of 60,000 IDR
  - Then it is refused and the total stays 50,000 IDR
- **ACC-021** (added)
  - Given an open sale with a subtotal of 12,345 IDR
  - When the owner gives a 10% sale discount
  - Then the discount is rounded to a whole rupiah (1,235 IDR) and the total is 11,110 IDR

### REQ-007 Record payment
- Priority: must
- Actors: ACT-001 Owner
- Entities: ENT-003 Sale, ENT-005 Payment
- Story: As an owner, I expect that a sale to be paid in full by exactly one method, cash, card or QR / e-wallet, before it counts as paid so that the money taken is accounted for per method.

Acceptance criteria:
- **ACC-022** (stated)
  - Given an open sale with a total of 45,000 IDR
  - When the owner records a cash payment with 50,000 IDR tendered
  - Then the sale is paid and the change shown is 5,000 IDR
- **ACC-023** (added)
  - Given an open sale with a total of 45,000 IDR
  - When the owner records a cash payment with 40,000 IDR tendered
  - Then it is refused and the sale stays open
- **ACC-024** (stated)
  - Given an open sale with a total of 45,000 IDR
  - When the owner records a card or QR / e-wallet payment
  - Then the sale is paid for exactly 45,000 IDR with no change
- **ACC-025** (added)
  - Given an open sale with no lines
  - When the owner tries to record a payment
  - Then it is refused
- **ACC-026** (stated)
  - Given an open sale with a total of 45,000 IDR
  - When the owner tries to pay part in cash and the rest by card
  - Then it is refused, because one sale is paid by one method

### REQ-008 Cancel before payment, final after payment
- Priority: must
- Actors: ACT-001 Owner
- Entities: ENT-003 Sale
- Story: As an owner, I avoid that a paid sale to be changed or cancelled after payment so that the sales report always matches the money taken.

Acceptance criteria:
- **ACC-027** (stated)
  - Given an open sale
  - When the owner cancels it
  - Then the sale is cancelled and is left out of the sales report
- **ACC-028** (stated)
  - Given a paid sale
  - When the owner tries to change its lines or discounts, or cancel it
  - Then it is refused and the sale does not change

### REQ-009 Show the receipt on screen
- Priority: must
- Actors: ACT-001 Owner
- Entities: ENT-003 Sale, ENT-004 Sale line, ENT-005 Payment
- Story: As an owner, I want that the receipt of a paid sale to be shown on screen right after payment so that the customer can see proof of the sale without a printer.

Acceptance criteria:
- **ACC-029** (stated)
  - Given a sale that was just paid
  - When the payment is recorded
  - Then the screen shows the sale number, date and time, each line with quantity, unit price, discount and line total, the sale discount, the total, the payment method and, for cash, the amount tendered and the change
- **ACC-030** (added)
  - Given a sale paid earlier
  - When the owner opens it
  - Then the same receipt is shown again

### REQ-010 Daily sales report
- Priority: must
- Actors: ACT-001 Owner
- Entities: ENT-003 Sale, ENT-004 Sale line, ENT-005 Payment
- Story: As an owner, I want that the paid sales of a chosen day to be totalled overall, per payment method, per SKU, per category and by discount given so that I know what the shop sold and took that day.

Acceptance criteria:
- **ACC-031** (stated)
  - Given three sales paid on 2 December totalling 120,000 IDR
  - When the owner opens the report for 2 December
  - Then the total sales for the day is 120,000 IDR
- **ACC-032** (stated)
  - Given paid sales on one day by cash, card and QR / e-wallet
  - When the owner opens the report for that day
  - Then it shows a total per payment method, and these add up to the day's total
- **ACC-033** (stated)
  - Given paid sales on one day
  - When the owner opens the report for that day
  - Then it shows, per SKU, the quantity sold and the amount after discounts
- **ACC-034** (stated)
  - Given paid sales on one day of SKUs in several categories
  - When the owner opens the report for that day
  - Then it shows a total per category, with SKUs without a category in their own group
- **ACC-035** (stated)
  - Given paid sales on one day with line and sale discounts
  - When the owner opens the report for that day
  - Then it shows the total discount given, line and sale discounts together
- **ACC-036** (added)
  - Given an open sale and a cancelled sale on the same day
  - When the owner opens the report for that day
  - Then neither is counted
- **ACC-037** (added)
  - Given a day with no paid sales
  - When the owner opens the report for that day
  - Then all totals are 0 IDR

## 6. Quality requirements (NFRs)

| ID | Category | Statement | Measure |
|---|---|---|---|
| NFR-001 | usability | The till works in a web browser on a desktop or laptop and on a tablet, including by touch | not stated |
| NFR-002 | availability | An internet connection is required; selling offline is not supported, and when the connection is lost the owner is told that the sale cannot be recorded | not stated |
| NFR-003 | reliability | All amounts are in whole Indonesian rupiah and calculated exactly, so totals never drift by rounding | The report totals equal the sum of the paid sale totals to the rupiah |
| NFR-004 | scalability | Sized for one shop with one till and one user | 1 shop, 1 till, 1 user at a time |
| NFR-005 | security | Only the owner can use the till, change the catalogue and see the reports | not stated |

## 7. Constraints and assumptions

### Constraints
- No printing capability in the MVP
- Simple SKU: no variants (each variant is its own SKU) and no cost price
- No ingredients or recipes in the MVP
- Interfaces (contracts without a working implementation) must be prepared for receipt printing, ingredients / recipes, a payment terminal or gateway, export to accounting and a public API for other systems
- One currency only: Indonesian rupiah (IDR)
- One shop with one till
- One user, the owner, with no roles

### Assumptions
- Ringing up a sale (cart and checkout) is in scope even though it was not ticked, because payment, discounts and the sales report all need a sale
- The PRD states no business goal; the problem and the reasons in the stories are derived from the answers (a single café or food counter MVP)
- Stock is not tracked in the MVP; if stock tracking is added later, selling with insufficient stock should warn but still allow the sale
- The owner signs in to protect access, but there are no user accounts with different roles
- A SKU's category is optional; SKUs without a category are reported in their own group
- Prices are final prices with no tax added, because tax on sales is out of scope
- A line and the whole sale can both be discounted on the same sale; the sale discount applies after line discounts
- Percentage discounts are rounded to the nearest whole rupiah, half up
- A sale belongs to the report day on which it was paid; the owner views one day at a time
- Sale lines keep a copy of the SKU name, category and price at the time of sale, so reports by SKU and category use those copied values
- The currency question left open in round 1 (QRQ-010) was settled in round 2 (QRQ-014) as IDR

## 8. Definition of done

| ID | Statement | Verified by |
|---|---|---|
| DOD-001 | SKUs and categories can be maintained with their rules, and inactive SKUs cannot be sold | ACC-001 to ACC-011 |
| DOD-002 | A sale can be rung up and changed before payment, with correct line and sale discounts | ACC-012 to ACC-021 |
| DOD-003 | A sale is paid in full by one method, with correct change for cash, and is final once paid | ACC-022 to ACC-028 |
| DOD-004 | The receipt of a paid sale is shown on screen | ACC-029, ACC-030 |
| DOD-005 | The daily sales report shows correct totals for paid sales only | ACC-031 to ACC-037 |

## 9. Open questions

### 9.1 Concluded questions (from assessmentResults)

**QRQ-001** (round 1, weight 1, CONCLUDED): The PRD asks for a simple point of sale for an MVP but does not say what kind of business will use it. This decides the products, the checkout flow and the words we use everywhere. What kind of business is it for?
- Answer, Type of business: Café or food counter (menu items, no ingredient tracking) (value `food-counter`)
- Answer, How many shops or outlets for the MVP?: One shop, one till (value `one`)

**QRQ-002** (round 1, weight 1, CONCLUDED): The PRD names no features beyond selling. Which capabilities must the MVP include? This sets the scope and the entity model.
- Answer, Capabilities in the MVP: Manage products (SKUs) and prices; Discounts; Sales report (for example daily totals); Record payment

**QRQ-003** (round 1, weight 0.8, CONCLUDED): The PRD does not say who uses the system. Roles decide permissions, for example who may change prices or refund a sale. Who uses it?
- Answer, Users of the system: One user (the owner does everything), no login roles (value `single`)

**QRQ-004** (round 1, weight 0.8, CONCLUDED): Domains: I see possible areas with their own words and rules: catalogue (SKUs, prices), sales (cart, sale, payment) and, if stock is tracked, inventory. The split shapes the module and layer structure in step 2. For a small MVP one domain is a valid answer. How should the product be split?
- Answer, Domain split: Two: catalogue and sales (value `two`)

**QRQ-005** (round 1, weight 0.8, CONCLUDED): The PRD says 'simple SKU' but not what a SKU holds. Which attributes does a SKU have in the MVP? This shapes the product entity.
- Answer, SKU attributes: SKU code, Name, Barcode, Category, Active / inactive (hide from sale), Selling price
- Answer, Variants such as size or colour: No variants: each variant is its own SKU (value `none`)

**QRQ-006** (round 1, weight 0.8, CONCLUDED): The PRD says nothing about payment. Which payment methods must a sale accept, and must a sale be paid in full by one method?
- Answer, Payment methods: Cash (with change given); QR code or e-wallet, recorded manually; Card, recorded manually (no terminal integration)
- Answer, Split payment: One method per sale (value `single`)

**QRQ-007** (round 1, weight 0.8, CONCLUDED): The PRD asks for an interface for later development, but not for which features. Naming them lets us put a contract (port) in place now without building them. Which future extensions should the MVP prepare for?
- Answer, Future extensions to prepare an interface for: Receipt printing; Ingredients / recipes (stock used per item sold); Payment terminal or gateway integration; Export to accounting; Public API for other systems

**QRQ-008** (round 1, weight 0.6, CONCLUDED): There is no printing in the MVP. What should the customer get as proof of a sale?
- Answer, Proof of sale: Receipt shown on screen only (value `screen`)

**QRQ-009** (round 1, weight 0.6, CONCLUDED): If stock is tracked: what should happen when a cashier sells a SKU whose stock would drop below zero?
- Answer, Selling with insufficient stock: Warn, but allow it (value `warn`)

**QRQ-011** (round 2, weight 1, CONCLUDED): Two of your answers point different ways on stock. 'Track stock levels per SKU' was left out of the MVP capabilities, but for selling with insufficient stock you chose 'Warn, but allow it', which needs stock levels. This decides whether the MVP has stock quantities (and an inventory part) or not. Which do you mean?
- Answer, Stock in the MVP: No stock tracking in the MVP; the warning rule applies only when stock is added later (value `not-tracked`)
- Answer, If stock is tracked: how does stock come in?: The owner sets or corrects the quantity on the SKU directly (value `set-quantity`, not used as the MVP is not tracking stock)

**QRQ-012** (round 2, weight 0.8, CONCLUDED): You chose discounts for the MVP, but how a discount works changes the sale and its totals. How should discounts work?
- Answer, Where can a discount be given?: On one item line of the sale; On the whole sale
- Answer, Kind of discount: Percentage (for example 10%); Fixed amount off
- Answer, How is a discount chosen?: Typed in at checkout, any value (value `manual`)

**QRQ-013** (round 2, weight 0.6, CONCLUDED): Void and refund were left out of the MVP. Once a sale is paid it would then be final. Is that right, and what should happen when the cashier makes a mistake?
- Answer, Correcting mistakes: Items can be changed or the sale cancelled only before payment; a paid sale is final (value `before-payment-only`)

**QRQ-014** (round 2, weight 0.6, CONCLUDED): You chose a sales report. What must it show, and which currency do prices use? (The currency was left empty in the last round.)
- Answer, Report content: Total sales per day; Totals per payment method; Quantity and amount sold per SKU; Totals per category; Total discount given
- Answer, Currency (one currency only, for example IDR): IDR

### 9.2 Open questions (from openQuestions, heaviest weight first)

**QRQ-010** (round 1, weight 0.6, status NEED_ELABORATION): Where and how will the point of sale be used? This sets the non-functional needs.
- Answer, Device at the till: other, recorded as "web and tablet" (required)
- Answer, Must it keep selling when the internet is down?: No, an internet connection is required (value `no`)
- Answer, Currency (for example IDR); one currency only?: skipped; the currency was settled as IDR in QRQ-014

## 10. Changes from the original PRD

### 10.1 Inferred acceptance criteria (origin: inferred)
- ACC-002: duplicate SKU code is refused (REQ-001)
- ACC-003: duplicate barcode is refused (REQ-001)
- ACC-004: save without a name or with a negative or fractional price is refused (REQ-001)
- ACC-005: a price change in the catalogue does not alter a paid sale (REQ-001)
- ACC-007: duplicate category name is refused (REQ-002)
- ACC-008: removing a category that still has SKUs is refused, naming those SKUs (REQ-002)
- ACC-010: an inactive SKU can be made active again (REQ-003)
- ACC-011: today's report still includes a SKU sold earlier today after it is made inactive (REQ-003)
- ACC-013: quantity of 0, negative or fractional is refused (REQ-004)
- ACC-015: a barcode matching no SKU is reported and the sale does not change (REQ-004)
- ACC-018: a discount above 100% or above the line amount is refused (REQ-005)
- ACC-020: a fixed sale discount above the subtotal is refused (REQ-006)
- ACC-021: percentage discounts are rounded to the whole rupiah, half up (REQ-006)
- ACC-023: cash tendered below the total is refused (REQ-007)
- ACC-025: a payment on a sale with no lines is refused (REQ-007)
- ACC-030: a paid sale's receipt can be opened again (REQ-009)
- ACC-036: open and cancelled sales are not counted in the daily report (REQ-010)
- ACC-037: a day with no paid sales shows 0 IDR in all totals (REQ-010)

### 10.2 Concluded questions and their answers
- QRQ-001: Café or food counter; one shop, one till
- QRQ-002: catalogue, discount, sales report and payment
- QRQ-003: one user, the owner, with no login roles
- QRQ-004: two domains, catalogue and sales
- QRQ-005: SKU has code, name, barcode, category, active and selling price; no variants
- QRQ-006: cash, card and QR / e-wallet, all recorded manually; one method per sale
- QRQ-007: contracts for receipt printing, ingredients, payment gateway, accounting export and public API
- QRQ-008: receipt shown on screen only
- QRQ-009: warn but allow, if stock is tracked
- QRQ-011: no stock tracking in the MVP
- QRQ-012: discounts on a line or the whole sale, as a percentage or a fixed amount, typed in at checkout
- QRQ-013: items changed or sale cancelled only before payment; a paid sale is final
- QRQ-014: report shows daily total, totals per payment method, quantity and amount per SKU, totals per category and total discount; currency IDR

## 11. Traceability

| Requirement | Acceptance criteria | Definition of done |
|---|---|---|
| REQ-001 Maintain SKUs | ACC-001, ACC-002, ACC-003, ACC-004, ACC-005 | DOD-001 |
| REQ-002 Maintain categories | ACC-006, ACC-007, ACC-008 | DOD-001 |
| REQ-003 Hide a SKU from sale | ACC-009, ACC-010, ACC-011 | DOD-001 |
| REQ-004 Ring up a sale | ACC-012, ACC-013, ACC-014, ACC-015 | DOD-002 |
| REQ-005 Discount an item line | ACC-016, ACC-017, ACC-018 | DOD-002 |
| REQ-006 Discount the whole sale | ACC-019, ACC-020, ACC-021 | DOD-002 |
| REQ-007 Record payment | ACC-022, ACC-023, ACC-024, ACC-025, ACC-026 | DOD-003 |
| REQ-008 Cancel before payment, final after payment | ACC-027, ACC-028 | DOD-003 |
| REQ-009 Show the receipt on screen | ACC-029, ACC-030 | DOD-004 |
| REQ-010 Daily sales report | ACC-031, ACC-032, ACC-033, ACC-034, ACC-035, ACC-036, ACC-037 | DOD-005 |

Non-functional requirements (NFR-001 to NFR-005) are not linked to a definition of done in the source; they apply across all definitions of done.
