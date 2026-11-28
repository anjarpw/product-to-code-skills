# Domain-Driven Design: 20 concepts

From *Domain-Driven Design* (2003) by Eric Evans, extended by Vaughn Vernon and others: what the boundaries are and what the model means. Each point has three do's and three don'ts. Treat them as heuristics, not laws: several don'ts are about overdoing a principle.

[Back to the project overview](../../../README.md) · Previous: [Clean Architecture](clean-architecture.md)

## Contents
- [3.1 Ubiquitous language](#31-ubiquitous-language)
- [3.2 Domain model](#32-domain-model)
- [3.3 Bounded context](#33-bounded-context)
- [3.4 Context map](#34-context-map)
- [3.5 Subdomains](#35-subdomains)
- [3.6 Invest in the core](#36-invest-in-the-core)
- [3.7 Anticorruption layer](#37-anticorruption-layer)
- [3.8 Strategic before tactical](#38-strategic-before-tactical)
- [3.9 Entity](#39-entity)
- [3.10 Value object](#310-value-object)
- [3.11 Aggregate](#311-aggregate)
- [3.12 Invariants and consistency](#312-invariants-and-consistency)
- [3.13 Aggregate design rules](#313-aggregate-design-rules)
- [3.14 Repository](#314-repository)
- [3.15 Factory](#315-factory)
- [3.16 Domain service](#316-domain-service)
- [3.17 Application service](#317-application-service)
- [3.18 Domain event](#318-domain-event)
- [3.19 Rich model, not anemic](#319-rich-model-not-anemic)
- [3.20 Collaborative modelling](#320-collaborative-modelling)

DDD has two halves. **Strategic design** (3.1-3.8) decides the boundaries and where effort goes. **Tactical design** (3.9-3.20) gives building blocks for the model inside one boundary.

### 3.1 Ubiquitous language
Developers and domain experts share one vocabulary, used in conversation, documents and code.

| Do | Don't |
|---|---|
| Keep a glossary in the repository | Use code names that differ from the business terms |
| Rename code when the language changes | Translate between business and code terms in your head |
| Use the same terms in tests, the API and the UI | Put technical jargon in the domain: `ReviewDAOManager` |

### 3.2 Domain model
A model of the business concepts and rules, shaped to solve the problem, not to mirror reality fully.

| Do | Don't |
|---|---|
| Model the behaviour the problem needs | Try to model everything about the real world |
| Refine the model with domain experts | Derive the model from the database schema |
| Show rules in the model: `review.canBeEditedBy(actor)` | Treat the model as a data diagram only |

### 3.3 Bounded context
A boundary inside which one model and one meaning of each term apply.

| Do | Don't |
|---|---|
| Give each model an explicit boundary, module and owner | Build one giant `User` that serves every purpose |
| Accept that one term can mean different things in different contexts | Share database tables freely across contexts |
| Integrate contexts through APIs or events | Read another context's tables directly |

### 3.4 Context map
A map of the bounded contexts and how they relate.

| Do | Don't |
|---|---|
| Write down each relationship and who adapts to whom | Leave integrations implicit, known only to one person |
| Choose the pattern deliberately: customer-supplier, conformist, shared kernel, open host service | Use a shared kernel without joint ownership |
| Update the map when teams or systems change | Keep a map that no longer matches reality |

### 3.5 Subdomains
Areas of the business: core (your advantage), supporting (needed and specific) and generic (solved problems).

| Do | Don't |
|---|---|
| Classify each area as core, supporting or generic | Treat every area as equally important |
| Buy or reuse generic parts: authentication, email, payments | Build your own authentication system |
| Revisit the classification as the business changes | Confuse a subdomain (the problem) with a bounded context (the solution) |

### 3.6 Invest in the core
Put the best people and the richest modelling into the core domain.

| Do | Don't |
|---|---|
| Spend modelling effort on what makes the product different | Spend it on admin CRUD screens |
| Keep the core isolated and well tested | Outsource the core |
| Write a short statement of what the core is | Let generic concerns leak into the core |

### 3.7 Anticorruption layer
A translation layer that keeps another system's model out of yours.

| Do | Don't |
|---|---|
| Translate external objects at the boundary | Use an external system's status codes in your domain |
| Translate the external errors too | Let a legacy system's naming spread through your code |
| Test the translation | Build one when the external model already fits yours |

### 3.8 Strategic before tactical
Find boundaries and the core first; tactical patterns come after.

| Do | Don't |
|---|---|
| Draw the context map before designing classes | Start with aggregates and class diagrams |
| Run a modelling workshop early | Apply tactical patterns everywhere |
| Decide where DDD is worth its cost | Think DDD means folders named `domain/` and `application/` |

### 3.9 Entity
An object defined by an identity that continues over time, even as its attributes change.

| Do | Don't |
|---|---|
| Give it a stable ID, assigned when it is created | Compare entities by all their fields |
| Give it behaviour methods | Use it as a bag of setters |
| Compare entities by ID | Change an entity's identity |

### 3.10 Value object
An object defined only by its values: immutable, compared by value, often validating itself.

| Do | Don't |
|---|---|
| Use `Money`, `Rating`, `Email` that validate when created | Pass raw `string` emails and `number` amounts everywhere |
| Make it immutable and compare by value | Add setters to a value object |
| Return a new instance from operations: `money.add(other)` | Give a value object an ID |

### 3.11 Aggregate
A cluster of entities and value objects changed as one unit, entered only through its root.

| Do | Don't |
|---|---|
| Change lines through `order.addLine(...)` | Create a repository for `OrderLine` |
| Let the root enforce the invariants | Let outside code change child objects directly |
| Load and save the whole aggregate | Update part of it in a way that bypasses the root |

### 3.12 Invariants and consistency
An aggregate is the boundary within which business rules are always true after each transaction.

| Do | Don't |
|---|---|
| Enforce rules inside aggregate methods | Rely on each service to remember the checks |
| Keep each invariant inside one aggregate | Enforce rules across several aggregates in one synchronous step |
| Name each invariant in a test | Commit a temporarily invalid state |

### 3.13 Aggregate design rules
Keep aggregates small, reference others by ID, change one per transaction, and use eventual consistency between them.

| Do | Don't |
|---|---|
| Keep aggregates small | Put every review inside the `Restaurant` aggregate |
| Store `restaurantId` in a `Review` | Hold object references across aggregates |
| Update other aggregates through events, and record a reason when you choose not to | Routinely update two aggregates in one transaction |

### 3.14 Repository
A collection-like interface for loading and saving whole aggregates, hiding storage.

| Do | Don't |
|---|---|
| Write one repository per aggregate root | Write one per table |
| Offer methods in domain language: `findByOwner(ownerId)` | Expose a query builder to callers |
| Return domain objects or records | Leak ORM types to the caller |

### 3.15 Factory
Encapsulates complex creation so an object is valid from the start.

| Do | Don't |
|---|---|
| `Order.place(customer, lines)` returns a valid order | Call a constructor and then several setters |
| Use a factory for complex creation or for rebuilding from storage | Use a factory for trivial objects |
| Check invariants during creation | Create an invalid object and validate it later |

### 3.16 Domain service
Domain logic that doesn't belong naturally to one entity or value object.

| Do | Don't |
|---|---|
| Keep it stateless and named in domain language: `FundsTransfer` | Move all logic into services, leaving empty entities |
| Use it when logic spans several aggregates | Put infrastructure calls inside it directly |
| Define an interface in the domain when it needs outside data, such as exchange rates | Call it `Helper` or `Manager` |

### 3.17 Application service
Coordinates a use case: loads aggregates, calls domain logic, saves and publishes events.

| Do | Don't |
|---|---|
| Load, call the domain, save, then publish events | Put business rules in it |
| Handle transactions and authorization here | Return domain entities to the UI |
| Keep one method per use case | Let it grow into a thousand-line class |

### 3.18 Domain event
A record of something meaningful that happened, named in the past tense.

| Do | Don't |
|---|---|
| Name events in the past tense: `ReviewPosted` | Disguise commands as events: `SendEmail` |
| Make events immutable and include the IDs and data subscribers need | Put whole aggregates inside events |
| Publish after the transaction commits, for example with an outbox | Publish before the commit succeeds |

### 3.19 Rich model, not anemic
Behaviour lives with the data it protects.

| Do | Don't |
|---|---|
| `review.edit(by, text)` checks the author itself | Check the author in a service, then set `review.text` directly |
| Tell objects what to do instead of asking for their data | Expose getters for everything |
| Keep plain CRUD simple where there are no rules | Force a rich model onto pure CRUD |

### 3.20 Collaborative modelling
Discover the model with domain experts, for example through Event Storming.

| Do | Don't |
|---|---|
| Model together with the people who know the business | Model alone from a written spec |
| Put domain events on a timeline first, then find commands and aggregates | Start from the database tables |
| Revisit the model after you learn more | Treat the first model as final |
