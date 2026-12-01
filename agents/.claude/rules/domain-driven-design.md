# Domain-Driven Design

Short form of `.claude/doc/domain-driven-design.md`.

- Use one vocabulary (the ubiquitous language) in the PRD, the code, the tests and the tickets. If the PRD calls it a SKU, the class is `Sku`, not `Item`.
- Rules that must always hold live in the domain model (entities, value objects, aggregates), not in controllers or repositories.
- An aggregate is changed only through its root, and one transaction changes one aggregate.
- Value objects are immutable and compared by value.
- The domain layer imports nothing from infrastructure or frameworks.
- Name use cases after what the business does (`RecordIssue`), not after CRUD.
