# Clean Architecture: 20 rules

From *Clean Architecture* (2017) by Robert C. Martin: which way dependencies should point. Each point has three do's and three don'ts. Treat them as heuristics, not laws: several don'ts are about overdoing a principle.

[Back to the project overview](../../../README.md) · Previous: [Clean Code](clean-code.md) · Next: [Domain-Driven Design](domain-driven-design.md)

## Contents
- [2.1 The dependency rule](#21-the-dependency-rule)
- [2.2 Entities hold business rules](#22-entities-hold-business-rules)
- [2.3 Use cases hold application rules](#23-use-cases-hold-application-rules)
- [2.4 Interface adapters convert](#24-interface-adapters-convert)
- [2.5 Frameworks are details](#25-frameworks-are-details)
- [2.6 The database is a detail](#26-the-database-is-a-detail)
- [2.7 The UI is a detail](#27-the-ui-is-a-detail)
- [2.8 Testable without infrastructure](#28-testable-without-infrastructure)
- [2.9 Inner layers own the interfaces](#29-inner-layers-own-the-interfaces)
- [2.10 Simple data crosses boundaries](#210-simple-data-crosses-boundaries)
- [2.11 Ports and adapters](#211-ports-and-adapters)
- [2.12 One composition root](#212-one-composition-root)
- [2.13 Screaming architecture](#213-screaming-architecture)
- [2.14 Separate by reason to change](#214-separate-by-reason-to-change)
- [2.15 Extend by adding code](#215-extend-by-adding-code)
- [2.16 Component cohesion](#216-component-cohesion)
- [2.17 No dependency cycles](#217-no-dependency-cycles)
- [2.18 Depend toward stability](#218-depend-toward-stability)
- [2.19 Humble objects](#219-humble-objects)
- [2.20 Keep options open, but don't overbuild](#220-keep-options-open-but-dont-overbuild)

### 2.1 The dependency rule
Source code dependencies point only inward, toward higher-level policy.

| Do | Don't |
|---|---|
| Keep the domain free of framework, ORM and HTTP imports | `import { PrismaClient }` in a service |
| Enforce the rule with a tool (dependency-cruiser, depguard, Deptrac, ArchUnit) | Rely on code review alone |
| Let outer layers import inner layers | Let an entity refer to a request, controller or view type |

### 2.2 Entities hold business rules
The innermost layer holds rules that would exist even without software.

| Do | Don't |
|---|---|
| Make `Rating.create(6)` fail | Check the rating range only in the UI |
| Write entities as plain language objects | Make core entities extend ORM base classes |
| Enforce invariants when creating the entity | Allow invalid states through public setters |

### 2.3 Use cases hold application rules
One use case orchestrates the entities for one user goal.

| Do | Don't |
|---|---|
| One use case per goal: `WriteReview`, `EditReview` | A generic `ReviewService.do(action, data)` |
| Put orchestration and authorization in the use case | Put business rules in route handlers |
| Give each use case its own input and output shapes | Accept the HTTP request object as input |

### 2.4 Interface adapters convert
Controllers, presenters and gateways translate between the outside world and the use cases.

| Do | Don't |
|---|---|
| A handler maps JSON to a use case input | Write SQL in a controller |
| Map results to response DTOs | Return ORM entities straight as API responses |
| Implement repository ports in gateways | Make business decisions inside adapters |

### 2.5 Frameworks are details
Web frameworks, ORMs and UI libraries sit in the outermost layer.

| Do | Don't |
|---|---|
| Keep framework code at the edges | Spread framework annotations through domain models |
| Expect a framework upgrade to touch only the outer layer | Make business logic inherit from framework base classes |
| Treat the framework as a plug-in to the application | Let the framework's structure be the only structure |

### 2.6 The database is a detail
Business rules don't know how data is stored.

| Do | Don't |
|---|---|
| Services call `RestaurantRepository` | Build SQL strings in services |
| Keep an in-memory implementation of the same contract | Hide business rules in database triggers |
| Design the domain first, then the schema | Let the table layout dictate the domain model |

### 2.7 The UI is a detail
The same use cases can serve a web page, an API or a CLI.

| Do | Don't |
|---|---|
| Call the API or use case from the UI | Put business rules in React components |
| Validate in the client for a better experience and on the server for truth | Trust client-side validation alone |
| Keep display formatting in the UI | Compute authoritative values such as averages in the browser |

### 2.8 Testable without infrastructure
Business rules run in tests with no server, database or UI.

| Do | Don't |
|---|---|
| Unit-test services with in-memory fake repositories | Need a running database to test a rule |
| Run one contract test suite against every repository implementation | Mock every call so tests only repeat the implementation |
| Inject the clock and random sources | Call `new Date()` deep inside the domain |

### 2.9 Inner layers own the interfaces
The inner layer defines an interface for what it needs; the outer layer implements it. This is dependency inversion.

| Do | Don't |
|---|---|
| Shape `contracts/repositories.ts` by what services need | Generate the interface from the ORM's model |
| Name methods in domain language: `findByOwner` | Expose a generic `query(sql)` method |
| Put implementations in the outer layer | Keep the interface file in the infrastructure folder |

### 2.10 Simple data crosses boundaries
Pass plain data structures between layers.

| Do | Don't |
|---|---|
| Map ORM rows to records inside the repository | Return ORM models out of the repository |
| Send response DTOs to the client | Send an entity with its password hash to the client |
| Keep boundary data plain and serializable | Pass framework `Request` or `Response` objects into services |

### 2.11 Ports and adapters
Input ports are what the application offers; output ports are what it needs from outside.

| Do | Don't |
|---|---|
| Input port `ReviewService`, output ports `ReviewRepository` and `EmailSender` | Call `fetch` or an SDK directly from a use case |
| Write one adapter per technology: `sqlite/`, `memory/` | Write one adapter full of `if (db === "sqlite")` branches |
| Name ports by purpose: `EmailSender` | Name ports by vendor: `SendGridPort` |

### 2.12 One composition root
A single place chooses and wires the implementations.

| Do | Don't |
|---|---|
| Wire everything in `container.ts` | `new SqliteRepository()` inside a service |
| Choose implementations from configuration in that one place | Call a service locator from inside services |
| Build the graph once and reuse it | Import global singletons everywhere |

### 2.13 Screaming architecture
The top-level structure tells you what the system does, not which framework it uses.

| Do | Don't |
|---|---|
| Name modules after the domain: `restaurants/`, `reviews/` | Organize only by technical type: `controllers/`, `models/`, `views/` |
| Explain the use cases first in the README | Make the framework name the main structure |
| Follow required framework conventions, such as Next.js `app/`, and keep domain modules alongside | Fight the framework's routing conventions |

### 2.14 Separate by reason to change
Code that changes for different people or reasons lives apart. This is the single responsibility principle at architecture scale.

| Do | Don't |
|---|---|
| Separate the owner's flows from the reviewer's flows where they change independently | Keep one module that every team edits |
| Share code only when it changes for the same reason | Share a function between billing and reporting because it looks the same |
| Notice files that change in almost every pull request | Let god modules grow |

### 2.15 Extend by adding code
New behaviour should mostly mean new code, not edits to stable code. This is the open/closed principle.

| Do | Don't |
|---|---|
| A new storage backend is a new folder plus one line in the container | Edit every service to support a new database |
| Use a strategy for a rule that really varies, such as a review policy | Add extension points before there is a second variant |
| Replace a `switch` on type repeated in many places with polymorphism | Copy the same growing `switch (type)` into several files |

### 2.16 Component cohesion
Group what is released together (REP), changes together (CCP) and is used together (CRP).

| Do | Don't |
|---|---|
| Keep code released together in one package | Create a package per class |
| Keep things that change together in one module | Make users depend on parts they never use |
| Rebalance components as the project grows | Freeze the structure on day one |

### 2.17 No dependency cycles
The component dependency graph is acyclic (ADP).

| Do | Don't |
|---|---|
| Extract the shared part into a new component | Let `orders` import `billing` while `billing` imports `orders` |
| Detect cycles in CI with a tool such as madge or dependency-cruiser | Hide cycles behind barrel `index` files |
| Break cycles with an interface or an event | Dodge a cycle with a lazy import |

### 2.18 Depend toward stability
Depend on components more stable than you (SDP), and stable components should be abstract (SAP).

| Do | Don't |
|---|---|
| Depend on `contracts`, which holds only interfaces and types | Make the core depend on a fast-changing UI component |
| Keep widely used packages abstract | Put frequently changed logic in a package everyone imports |
| Keep `shared` small and deliberate | Let `shared` become a junk drawer |

### 2.19 Humble objects
Split hard-to-test code at a boundary into a thin untested part and a testable part.

| Do | Don't |
|---|---|
| Keep route handlers thin and test the service | Put complex logic in a handler that needs a server to test |
| Let views just render what they are given | Mix data fetching, rules and rendering in one complex component |
| Put view logic in a tested hook or presenter | Write heavy tests for framework glue |

### 2.20 Keep options open, but don't overbuild
Defer decisions about details, and use only as many boundaries as the system needs.

| Do | Don't |
|---|---|
| Start with three layers for a CRUD-heavy app | Add CQRS and event sourcing to a to-do app |
| Keep the database choice behind repositories | Abstract things that will not change |
| Use partial boundaries: an interface, deployed together | Start with microservices on day one |
