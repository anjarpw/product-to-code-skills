# Example run of /step-2-architecture

Input: [../../step-1-req-refinement/examples/S103C-req-refinement-prd.json](../../step-1-req-refinement/examples/S103C-req-refinement-prd.json) (an inventory management PRD). Output: [S205C-architecture-design.json](S205C-architecture-design.json).
Illustrative only: never copy this content into a real output.

## 1. Findings before asking
- The PRD hash matches `source.sha256`.
- The heaviest open question from step 1, QRQ-001 (weight 1), was concluded there: whole units only. QRQ-002 is still open and is carried over to `openQuestions`.
- The project folder is empty, so nothing can be confirmed from code.
- Findings that shape the questions:
  - Staff need screens, and every write has rules (REQ-003 to REQ-006): both UI and API.
  - NFR-001 (never negative, under concurrency) needs transactions and row locks.
  - The constraint "use company single sign-on" decides how users sign in.
  - NFR-004 (unreliable Wi-Fi) means requests will be retried.
  - The domain has real rules (stock levels, permanent ledger, paired transfers), not plain CRUD.

## 2. Questions, in order (QAR-001 to QAR-003 and the rest in round 1; QAR-004 and QAR-005 depend on those answers and are asked in round 2)
Each question is written from the findings. The `cleancode` MCP server supplies the framework and database options.

| # | Question as shown | Options | Answer |
|---|---|---|---|
| 1 | Staff need screens, and every movement has rules to enforce on the server (REQ-003 to REQ-006). Is this full stack? | Full stack (recommended) / Frontend only / Backend only | Full stack |
| 2 | The screens are internal forms and tables with no search-engine needs. Which frontend? Options from `getFrontEndStackOptions`. | React (recommended: built with Vite, no server rendering needed) / Next.js / Vue / Angular | React with Vite |
| 3 | Stock movements need transactions and row locks (NFR-001). Which backend language? Options from `getBackendStackOptions`. | NodeJS (recommended: same language as the frontend) / Golang / C# / PHP | NodeJS |
| 3b | Which Node.js framework? Options from `getFrameworkOptions("javascript", "backend")`, without Next.js, which was not chosen. | NestJS (recommended: modules and dependency injection fit Clean Architecture) / Express / Fastify | NestJS |
| 4 | We found that React and Node.js share one language (TypeScript). Do you want a monorepo? | Y / N | Y |
| 5 | Stock must never go below zero when two people issue at once (NFR-001), which needs transactions and row locks. Which database? Options from `getStorageOptions`. | PostgreSQL (recommended) / MySQL / MongoDB | PostgreSQL |
| 6 | The PRD requires the company's existing single sign-on. Integrate with it through OpenID Connect? | Yes, OpenID Connect (recommended) / SAML / Separate accounts | Yes, OpenID Connect |
| 7 | Stock levels, a permanent ledger and paired transfers are real domain rules, more than CRUD. Which structure? | Clean Architecture with a domain layer (recommended) / Three layers / Hexagonal | Clean Architecture with a domain layer |
| 8 | Handhelds on weak Wi-Fi will retry requests (NFR-004), which could record a movement twice. Make movement requests idempotent? | Yes (recommended) / No | Yes |

Question 3b narrows the language to a framework, and question 8 is a follow-up outside the topic list, raised by a finding. Cache, extra protocols, deployment and external managed services were skipped: nothing in the PRD needs them yet. The company identity provider already exists, so it is a constraint (ADR-005), not a service to choose.

## 3. Recorded
Every answer goes to `assessmentResults` as a `Submission` (question `key` and `prompt`, and the answered field) with tags describing the decision, for example question 4 becomes `["monorepo", "backend-frontend-same-language"]`. Tags come from `getAvailableScaffoldTags` where one fits; the rest, such as `row-locking` and `idempotency`, are new.

## 4. Design choices worth noting
- **Aggregate:** a stock level (one SKU at one location) guards "never below zero". Each movement locks that row, updates it and appends to the ledger in one transaction (ADR-003).
- **A recorded exception:** a transfer changes two stock levels in one transaction, against the rule of one aggregate per transaction (DDD 3.13). ADR-008 records why, and locks rows in a fixed order to avoid deadlocks.
- **Layer paths are null.** Step 3 chooses the folders.

## 5. Approval, write, verify
Claude shows the decision summary, waits for approval, writes the file, then checks: the JSON parses, every "must" requirement is in a use case, every ID exists, every endpoint has an auth rule.
