---
name: step-2-architecture
description: "Step 2: turn .aicontext/step-1-req-refinement/S1*C-req-refinement-prd.json into a Clean Architecture design in .aicontext/step-2-architecture/S2*C-architecture-design.json. Runs as a loop: stack questions (A), answers (B), and when nothing more is needed, the design (C)."
allowed-tools: mcp__cleancode__getFrontEndStackOptions mcp__cleancode__getBackendStackOptions mcp__cleancode__getFrameworkOptions mcp__cleancode__getStorageOptions mcp__cleancode__getAvailableScaffoldTags mcp__cleancode__getServiceOptions
---

# Architecturize

Input: `.aicontext/step-1-req-refinement/S1*C-req-refinement-prd.json`, shaped as in [../step-1-req-refinement/output.types.ts](../step-1-req-refinement/output.types.ts). If missing, stop and tell the user to run `/step-1-req-refinement`.
Output: `.aicontext/step-2-architecture/S2<nn>C-architecture-design.json`, where `<nn>` is the next counter after the last file.
Questions: `.aicontext/step-2-architecture/S2<nn>A-architecture-wizard-questions.json`, a JSON array of `Question` (see [question types](../general-questioner/question.types.ts)).

## Loop
This step runs as a loop, as described in "Used by steps 1 to 3" in [general-questioner](../general-questioner/SKILL.md). Read that section first.
- **Phase A, ask** (no files yet, or the latest file is a B file): the first time, do "Before asking". Later, read the answers first and ask only follow-ups and the topics they opened. Write the questions and stop, or, when nothing more needs asking, go on to Phase C in the same run.
- **Phase C, complete** (nothing more to ask): design and write the output.

## Scope boundary
Decide here what is expensive to reverse: system shape, languages, frameworks, databases, protocols, cache, auth approach, data model, API contract, deployment target. Libraries that can be swapped behind an interface (ORM, state management, dates, validation) belong to `/step-3-implementation-detail`.

## Before asking (Phase A)
- Compare the PRD file hash with `source.sha256`. If it differs, warn and suggest re-running step 1.
- Take the `openQuestions` of step 1. The ones that affect the architecture become questions here, with the same `key`, heaviest first. Carry the rest over to `openQuestions` here.
- Inspect the existing codebase. Do not ask what the code already answers; confirm it instead.

## Option source
The `cleancode` MCP server is the source for framework and storage choices. When it is available, always take the options from it instead of from memory:
- Frontend framework (topic 2): `getFrontEndStackOptions`, or `getFrameworkOptions(programmingLang, "frontend")` once the language is known.
- Backend (topic 3): `getBackendStackOptions` for the language, then `getFrameworkOptions(programmingLang, "backend")` for its frameworks.
- Databases (topic 6): `getStorageOptions`.
- External managed services (topic 11): `getServiceOptions(kind)`, for example `getServiceOptions("cms")`.
- Tags for recorded answers: `getAvailableScaffoldTags`.

Full-stack frameworks such as Next.js, Laravel or Rails appear for both sides; when one is chosen for the frontend, ask whether it also serves the backend. If the server is unavailable or has nothing for a language, say so and propose options yourself. When no `mcp__cleancode__*` tool is available at all, tell the user once, before the first question, that the options come from your own knowledge, and how to enable the server: start Claude Code in `agents/` with the server running (`npm start` in `mcp/cleancode/`) (README, Quick start, step 2), then check `/mcp`. Do not stop the wizard for it.

## Wizard
The topics below must be covered, but the questions are not fixed text. Write each question from what you found in the PRD, the answers so far and the existing code: say what you noticed and why it matters, then ask. For example, after the user picks React and Node.js: "We found that React and Node.js share one language (TypeScript). Do you want a monorepo?"

Write the questions as `Question` objects, as the `general-questioner` skill describes ([question types](../general-questioner/question.types.ts)): a `key` such as `QAR-001`, a `prompt`, a `weight` and `fields`. Most are one `choice` field with 2-4 options and `allowOther` set, so the user can always type another answer; use `scale`, `checklist` or `proportion` where they fit better. With more than 4 choices, show the 4 that fit best and name the rest in the prompt. Mark one option recommended by ending its label with " (recommended: the reason)", citing REQ or NFR IDs. Skip topics that do not apply.

A topic that depends on an earlier answer (a framework after its language, "does it also serve the backend?" after a full-stack framework, cache details after "Redis") cannot be written yet. In Phase A ask only the first question of such a chain. On a later call to Phase A, when the answers open a dependent topic or raise a follow-up, write those questions to `.aicontext/step-2-architecture/S2<nn+1>A-architecture-wizard-questions.json`, and stop; ui-wizard shows the form and calls you again.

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

## Recording answers (Phase C)
Put every Submission of every round in `assessmentResults`, ordered by round and then as asked, each keeping its `round`, including answers the user typed. Each entry is a `Submission` (see `general-questioner/question.types.ts`), plus `tag`:
- `key`, `prompt`, `weight`: the question exactly as shown to the user.
- `status`: `CONCLUDED` when the answer settles the decision; `NEED_ELABORATION` when it is vague or conflicting but not urgent.
- `answers`: its fields, each with the chosen option key in `value` (or `other` with the typed text), or `values`, `shares` for other field types.
- `tag`: 1-4 lowercase kebab-case tags describing the decision that resulted, not the question. A "No" to a monorepo question gets `separate-repositories`, not `monorepo`. Add tags for facts the question established, such as `backend-frontend-same-language`. If the `cleancode` server is available, prefer the words from `getAvailableScaffoldTags`, and add a new tag only when none fits.

`openQuestions` holds every Submission that is not `CONCLUDED`, every question in an A file that has no Submission (`UNANSWERED`, its fields kept, marked `skipped: true`, with the `round` of the form it was meant for), and the unsettled questions of step 1 you did not ask. Step 3 uses these tags to search for a scaffold, so every decision that affects the folder layout needs a tag.

## ID notation
Every ID and question key is a prefix of at least three capital letters, a hyphen and a three-digit number, such as `REQ-001`. Use only the prefixes below. Number each kind on its own, from `001`, and never reuse a number.

| Prefix | Identifies |
|---|---|
| `QAR-` | a question of this step (`Question.key`) |
| `ADR-` | an architecture decision |
| `USC-` | a use case |
| `API-` | an endpoint |
| `SVC-` | an external managed service |
| `CTY-` | a content type |

Refer to the step 1 items by their own IDs (`REQ-`, `NFR-`, `ENT-`); never renumber them.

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

## Finish (Phase C)
Show a short decision summary. If the file exists, show what changes first; in a terminal wait for approval before writing, and in ui-wizard the user reviews the written file. Record the input file hash in `input.sha256`. Then verify: the JSON parses; every must requirement appears in a use case; every ID exists; every endpoint states its auth rule and security scheme; every DTO named anywhere exists; every path parameter matches the path; every service has an ADR; every content type belongs to a CMS service; every table used by a "client-direct" service has access policies. Suggest `/step-3-implementation-detail`.

## Example
For a worked example, see [examples/walkthrough.md](examples/walkthrough.md) (findings, the questions in order, what was recorded) and [examples/S205C-architecture-design.json](examples/S205C-architecture-design.json) (the output). [examples/S201A-architecture-wizard-questions.json](examples/S201A-architecture-wizard-questions.json) shows the first questions (A), [examples/S202B-architecture-wizard-submissions.json](examples/S202B-architecture-wizard-submissions.json) the answers (B), and [examples/S203A-architecture-wizard-questions.json](examples/S203A-architecture-wizard-questions.json) the follow-ups the answers opened (A again; its answers are in S204B). The example is illustrative: never copy its content into a real output.

## Format
Before writing the output, read [output.types.ts](output.types.ts). The JSON must match the `Architecture` type exactly: every key present, no extra keys. Use [] or null for what does not apply. Enum values are the literal strings in the type, and IDs follow its patterns, such as `REQ-001`.

Write the JSON itself with the Write tool. The file holds only the JSON, starting with `{` (a questions file starts with `[`): no code fences and no text around it. Never write a script or program that would build it, even for a large file; none can be run. Check the file by reading it back.
