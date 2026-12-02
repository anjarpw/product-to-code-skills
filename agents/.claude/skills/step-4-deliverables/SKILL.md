---
name: step-4-deliverables
description: "Step 4: generate deliverables from the step 1-3 outputs: SQL migrations, an API contract (OpenAPI, Swagger or Postman) with the TypeScript types of its requests and responses, an HTML prototype, a refined PRD and a technical requirement document."
argument-hint: "[migrations] [api-contract] [prototype] [refined-prd] [trd] [all]"
disable-model-invocation: true
allowed-tools: Skill(step-4-deliverables-migrations) Skill(step-4-deliverables-api-contract) Skill(step-4-deliverables-prototype) Skill(step-4-deliverables-refined-prd) Skill(step-4-deliverables-trd)
---

# Generate deliverables

This skill decides what to generate and asks every question. Each deliverable is made by its own skill, which runs as a forked subagent without this conversation and cannot ask questions. So settle every choice here and pass it as an argument.

Requested: $ARGUMENTS

## 1. Check the inputs
All inputs are the results (C files) of steps 1 to 3, each in its step's folder: `.aicontext/step-1-req-refinement/`, `.aicontext/step-2-architecture/` and `.aicontext/step-3-implementation-detail/`.

Each generator reads only the files below, to keep its context small. Do not pass it any other step file.

| Deliverable | Skill | Needs |
|---|---|---|
| Migration scripts | `step-4-deliverables-migrations` | S2*C-architecture-design.json, S3*C-implementation-detail-guideline.json |
| API contract and TypeScript types | `step-4-deliverables-api-contract` | S2*C-architecture-design.json |
| Prototype | `step-4-deliverables-prototype` | S2*C-architecture-design.json |
| Refined PRD | `step-4-deliverables-refined-prd` | S1*C-req-refinement-prd.json |
| Technical requirement document | `step-4-deliverables-trd` | S2*C-architecture-design.json, S3*C-implementation-detail-guideline.json |

Step 5 needs only the API contract and the migrations from this step.

- A deliverable whose inputs are missing cannot be generated: say which command creates them.
- Check the hash chain only between the files the chosen deliverables read: `S2*C-architecture-design.json` `input.sha256` must match `S1*C-req-refinement-prd.json`, and `S3*C-implementation-detail-guideline.json` `input.sha256` must match `S2*C-architecture-design.json`. Compare the hashes without reading the other file's content. If the chain breaks, warn that the outputs would be built on stale inputs and ask whether to continue.
- Migrations need a SQL database in `S2*C-architecture-design.json` `stack.databases`. With none, say migrations do not apply and drop them.
- An API contract needs a non-empty `api`. A prototype needs at least one use case. With no `stack.frontend`, the prototype is a small mock API service instead of HTML pages.

## 2. Choose
If `$ARGUMENTS` names deliverables (`migrations`, `api-contract`, `prototype`, `refined-prd`, `trd`, `all`) or options, use them and ask only what is still open.

Otherwise ask with AskUserQuestion, in one call (each question allows several answers):
1. "Which documents?" (multi-select): Refined PRD / Technical requirement document
2. "Which technical outputs?" (multi-select): Migration scripts / API contract / Prototype

Then one more call with only the questions that apply:
- API contract format: OpenAPI 3.1 (recommended: Swagger UI and Postman both import it) / Swagger 2.0 / Postman collection / All three
- SQL dialect: only when `stack.databases` has more than one SQL database
- Prototype script, only when `stack.frontend` is not null: Separate prototype.js file (recommended) / Inline in each page

Outputs go to `.aicontext/step-4-deliverables/`. If any chosen output already exists there, list it and ask once whether to replace it.

## 3. Run the skills
Invoke each chosen skill with the Skill tool, one at a time, in this order, so the TRD can link to what the others produced:

| Order | Skill | Arguments |
|---|---|---|
| 1 | `step-4-deliverables-migrations` | the dialect: `postgresql`, `mysql`, `sqlite` or `sqlserver` |
| 2 | `step-4-deliverables-api-contract` | the format: `openapi`, `swagger`, `postman` or `all` |
| 3 | `step-4-deliverables-prototype` | `external` or `inline` (none for a backend-only design) |
| 4 | `step-4-deliverables-refined-prd` | none |
| 5 | `step-4-deliverables-trd` | none |

Do not write the deliverables yourself. If a skill fails or reports a blocking gap, note it and continue with the others.

## 4. Report
One short table: deliverable, files written, checks run, open issues. Then list anything a skill could not decide and left as a note in its output. Do not repeat the files' content. Suggest `/step-5-dev-plan` next.
