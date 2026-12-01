# Clean Architecture

Short form of `.claude/doc/clean-architecture.md`. Read that file for the reasoning when a decision is not clear.

- Dependencies point inward only: frameworks and infrastructure depend on use cases, use cases on the domain. Inner code never imports outer code.
- Inner layers own the interfaces. A use case defines the repository or gateway contract it needs; the database or API adapter implements it.
- Everything the use cases need from outside sits behind a port. Tests use fakes of the port, not the real database or network.
- Controllers and route handlers stay thin: parse the request, call one use case, map the result.
- One composition root wires implementations to contracts. No other place builds adapters.
- Create contracts and not-implemented stubs before behaviour, so the build stays green while the work grows.
