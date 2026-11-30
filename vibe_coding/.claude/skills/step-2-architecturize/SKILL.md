---
name: step-2-architecturize
description: "Step 2: ask stack questions and turn .aicontext/step-1-product_req_desc.json into a Clean Architecture design in .aicontext/step-2-architecture.json."
allowed-tools: mcp__cleancode__getFrontEndStackOptions mcp__cleancode__getBackendStackOptions mcp__cleancode__getFrameworkOptions mcp__cleancode__getStorageOptions mcp__cleancode__getAvailableScaffoldTags mcp__cleancode__getServiceOptions
---

# Architecturize

Input: `.aicontext/step-1-product_req_desc.json`, shaped as in [../step-1-extract-prd/output.types.ts](../step-1-extract-prd/output.types.ts). If missing, stop and tell the user to run `/step-1-extract-prd`.
Output: `.aicontext/step-2-architecture.json`.

## Scope boundary
Decide here what is expensive to reverse: system shape, languages, frameworks, databases, protocols, cache, auth approach, data model, API contract, deployment target. Libraries that can be swapped behind an interface (ORM, state management, dates, validation) belong to `/step-3-refined-technical-guideline`.

## Before asking
- Compare the PRD file hash with `source.sha256`. If it differs, warn and suggest re-running step 1.
- Resolve blocking `open_questions` with the user and record the answers in `decisions`.
- Inspect the existing codebase. Do not ask what the code already answers; confirm it instead.

## Option source
The `cleancode` MCP server is the source for framework and storage choices. When it is available, always take the options from it instead of from memory:
- Frontend framework (topic 2): `getFrontEndStackOptions`, or `getFrameworkOptions(programmingLang, "frontend")` once the language is known.
- Backend (topic 3): `getBackendStackOptions` for the language, then `getFrameworkOptions(programmingLang, "backend")` for its frameworks.
- Databases (topic 6): `getStorageOptions`.
- External managed services (topic 11): `getServiceOptions(kind)`, for example `getServiceOptions("cms")`.
- Tags for recorded answers: `getAvailableScaffoldTags`.

Full-stack frameworks such as Next.js, Laravel or Rails appear for both sides; when one is chosen for the frontend, ask whether it also serves the backend. If the server is unavailable or has nothing for a language, say so and propose options yourself. When no `mcp__cleancode__*` tool is available at all, tell the user once, before the first question, that the options come from your own knowledge, and how to enable the server: start Claude Code in `vibe_coding/` with the server running (`npm start` in `mcp/cleancode/`) (README, Quick start, step 2), then check `/mcp`. Do not stop the wizard for it.

## Wizard
The topics below must be covered, but the questions are not fixed text. Write each question from what you found in the PRD, the answers so far and the existing code: say what you noticed and why it matters, then ask. For example, after the user picks React and Node.js: "We found that React and Node.js share one language (TypeScript). Do you want a monorepo?"

Ask follow-up questions that the findings raise, even outside the topic list, and skip topics that do not apply. Use AskUserQuestion: 1-4 questions per call, 2-4 options each; the user can always type another answer. With more than 4 choices, show the 4 that fit best and name the rest in the question text. Mark one option recommended and give the reason, citing REQ or NFR IDs.

Topics:
1. Scope: full stack, frontend only or backend only
2. Frontend framework
3. Backend language, then a framework for that language
4. Communication beyond HTTP(S): WebSocket, Server-Sent Events, message queue, gRPC, webhooks
5. Backend cache: none, Redis or Memcached; if used, what is cached, the strategy and invalidation
6. Databases (may be several)
7. Authentication: sessions, JWT, external identity provider or none
8. Deployment target
9. Code structure: Clean Architecture, hexagonal or simple layered; recommend the lightest one that fits the domain rules
10. Repository layout: single app, monorepo or separate repositories; ask it from what the stack implies, such as a shared language or one full-stack framework
11. External managed services: ask only where a finding points to one, for example editors managing content (a CMS), a small team that wants the database and auth hosted (a backend platform), or payments and email. For a backend platform, also ask how the app reaches it: behind your own API, or directly from the client

## Recording answers
Add every answered question to `wizard_answers`, in the order asked, including answers the user typed:
- `literalQuestion`: the question exactly as shown to the user.
- `answer`: the chosen option or the typed text, as given.
- `tag`: 1-4 lowercase kebab-case tags describing the decision that resulted, not the question. A "No" to a monorepo question gets `separate-repositories`, not `monorepo`. Add tags for facts the question established, such as `backend-frontend-same-language`. If the `cleancode` server is available, prefer the words from `getAvailableScaffoldTags`, and add a new tag only when none fits.

Step 3 uses these tags to search for a scaffold, so every decision that affects the folder layout needs a tag.

## References
These are shared knowledge docs in `.claude/doc/`, next to the skills. Read only the sections listed, when the step reaches them. If a file is missing, for example after copying the skills elsewhere, continue without it.

| Document | Sections | Use them for |
|---|---|---|
| `${CLAUDE_SKILL_DIR}/../../doc/clean-architecture.md` | 2.1-2.12 Dependency rule, layers, ports and adapters, composition root | Layers and their allowed dependencies |
| `${CLAUDE_SKILL_DIR}/../../doc/clean-architecture.md` | 2.13-2.20 Screaming architecture, components, keeping options open | Code structure, and choosing the lightest structure that fits |
| `${CLAUDE_SKILL_DIR}/../../doc/domain-driven-design.md` | 3.3-3.8 Bounded contexts, context map, subdomains, anticorruption layer | Boundaries, and integrating external managed services |
| `${CLAUDE_SKILL_DIR}/../../doc/domain-driven-design.md` | 3.11-3.14 Aggregates, invariants, aggregate design rules, repositories | Data model and transactions; record an ADR when a design breaks a rule, as in 3.13 |

## Design rules
- Dependencies point inward: domain, then application (use cases), then interface adapters, then infrastructure. The domain imports no framework, ORM or HTTP code.
- Map PRD entities to domain entities and each requirement to use cases.
- Define layers by responsibility and allowed dependencies. Leave `path` null unless an existing codebase already fixes the folder; step 3 chooses folders.
- On the frontend, organize by feature and keep business rules out of UI components.
- Cover security (authentication, authorization per endpoint, input validation, secrets, rate limits, personal data), errors, observability and testing.
- Make the API contract precise enough to generate an OpenAPI document without guessing:
  - Every request and response body is a named DTO in `dtos`, with typed fields, constraints and a realistic example.
  - Path, query and header parameters are listed separately; every `{name}` in a path has a path parameter.
  - Each endpoint has a success status and body, and errors with a status and a stable `code`.
  - `api_conventions` defines the base path, the error body DTO, pagination and the security schemes that endpoints reference.
- Do not add a component that no requirement or NFR justifies.
- Flag choices that conflict with the requirements before accepting them.
- External managed services:
  - Each one gets an ADR covering why, lock-in, cost, data residency, and what replacing it would take.
  - Keep them outside the domain, behind ports, like any other detail. A CMS sits behind a content repository whose adapter maps entries to the app's own types; content types are not domain entities.
  - The integration style of a backend platform is its own ADR. "behind-own-api" keeps business rules in the application layer. "client-direct" moves authorization into the service's access rules: record them in `access_policies` on each affected table and list the rules that now live in the database.
  - A service that fills a stack slot is named in that slot too, for example `databases: ["PostgreSQL (Supabase)"]`.

## Finish
Show a short decision summary and wait for approval before writing. If the file exists, show what changes first. Record the input file hash in `input.sha256`. Then verify: the JSON parses; every must requirement appears in a use case; every ID exists; every endpoint states its auth rule and security scheme; every DTO named anywhere exists; every path parameter matches the path; every service has an ADR; every content type belongs to a CMS service; every table used by a "client-direct" service has access policies. Suggest `/step-3-refined-technical-guideline`.

## Example
For a worked example, see [examples/walkthrough.md](examples/walkthrough.md) (findings, the questions in order, what was recorded) and [examples/step-2-architecture.json](examples/step-2-architecture.json) (the output). The example is illustrative: never copy its content into a real output.

## Format
Before writing the output, read [output.types.ts](output.types.ts). The JSON must match the `Architecture` type exactly: every key present, no extra keys. Use [] or null for what does not apply. Enum values are the literal strings in the type, and IDs follow its patterns, such as `REQ-001`.
