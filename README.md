# product-to-code-skills

## 1. Goal

Turn a product requirement document (PRD) into a development-ready package: a refined requirement model, an architecture, library and convention choices, deliverables (migrations, API contract, prototype, refined PRD, TRD) and a development plan of small, one-commit sub-tasks. The design follows Clean Code, Clean Architecture and Domain-Driven Design.

Claude does the thinking, but you make every decision that is expensive to reverse. Each step asks you questions written from what it found, records your answers, and saves its result as files in `.aicontext/`, where the next step, your team and your tools can read them. You can drive it from the terminal, or through a local web page (the UI wizard) that shows each set of questions as a form.


#### Running AI to generate clarifying questions 
![Running AI to generate clarifying questions](docs/ss02.png)

#### Generating Questions
![Generating Questions](docs/ss03.png)


#### Clarification and Refinement
![Clarification and Refinement](docs/ss01.png)

#### Generated Documents
![Generated Documents](docs/ss04.png)


## 2. Structure

Three parts work together: **Skills** (the instructions for each step), the **MCP server** (preset options for stacks, libraries and scaffolds) and **`.aicontext/`** (the files every step reads and writes).

```mermaid
flowchart LR
    subgraph Claude["Claude Code (started in agents/)"]
        C[Claude]
    end
    C <--> MCP["MCP server<br/>cleancode<br/>(options, scaffolds)"]
    C <--> SK["Skills<br/>step-1 ... step-5<br/>(agents/.claude/skills)"]
    C <--> AC[(".aicontext/<br/>JSON, Markdown, SQL, HTML")]
```

With the UI wizard, the wizard sits in front of Claude and moves the files between you and Claude:

```mermaid
flowchart LR
    U([User]) <--> W["UI wizard<br/>(local web page)"]
    W -- "runs claude -p" --> C[Claude]
    C -- "follows" --> S[Skill]
    S -- "generates" --> A[(".aicontext/")]
    A -- "questions, results" --> W
    W -- "your answers" --> A
```

## 3. How to

### a. Run the MCP server

Optional: without it, the skills use the model's own knowledge for stack and library options and say so.

```bash
cd mcp/cleancode
npm start            # Node.js 22.6 or later; leave it running
```

It listens on `http://127.0.0.1:3333/mcp`. Then start Claude Code in `agents/`, approve the `cleancode` server, and run `/mcp`: it should show 11 tools.

```bash
cd agents
claude
```

Put a PRD in `agents/` and run the steps in order: `/step-1-req-refinement docs/prd.md`, `/step-2-architecture`, `/step-3-implementation-detail`, `/step-4-deliverables`, `/step-5-dev-plan`. Outputs go to `agents/.aicontext/`. Stdio, Docker, tools and troubleshooting: [server README](mcp/cleancode/README.md).

### b. Run the UI wizard

Needs Node.js and the `claude` CLI on your PATH. Start the MCP server first (above) if you want its options.

```bash
cd ui-wizard
npm install          # first time only
npm run dev          # http://127.0.0.1:3000
```

1. Open the page and create a workspace: pick your project folder.
2. If `.claude/` or `.aicontext/` is missing, press **Create the folders**: the wizard installs the skills into your project.
3. Paste your PRD, then work through the steps. Each time Claude has questions, the wizard shows a form; your answers are saved and Claude is run again, until the step is complete.
4. Step 4 is a checklist of deliverables you generate one by one; step 5 builds the plan. Every output can be read in the page.

The wizard binds to `127.0.0.1` only. It is a work in progress.

## 4. Skills

| Step | Skill | One line |
|---|---|---|
| 1 | `/step-1-req-refinement <prd>` | PRD to a clean requirement model: actors, entities, stories, Given-When-Then, definition of done. No technology. |
| 2 | `/step-2-architecture` | Asks the stack and structure questions, then designs layers, use cases, data model, API contract and security. |
| 3 | `/step-3-implementation-detail` | Chooses libraries, scaffold, conventions and quality gates inside the architecture. |
| 4 | `/step-4-deliverables [what]` | Generates migrations, API contract, prototype, refined PRD and TRD. |
| 5 | `/step-5-dev-plan [scope]` | Breaks the design into Epic, Stories, Tasks and one-commit Sub-tasks, plus a Jira CSV. |
| - | `general-questioner` | Helper: writes the questions (choice, scale, text, checklist...) and reads the answers back. Used by steps 1 to 3. |

Also in `agents/.claude/`: `doc/` (Clean Code, Clean Architecture, DDD guides), `rules/`, `commands/` (`/run-pipeline`, `/complete-sub-task`) and `agents/` (read-only reviewers). See [Reference](#reference).

## 5. Skills in detail

**Actors**: **User**; **UI wizard** (shows forms, saves answers; optional); **Claude** (follows the skill); **MCP** (the `cleancode` server); **Web** (web search); **Files** (`.aicontext/`).

**The loop (steps 1 to 3).** Each step keeps its files in its own folder, like steps 4 and 5: `.aicontext/step-1-req-refinement/`, `.aicontext/step-2-architecture/` and `.aicontext/step-3-implementation-detail/`. Only the requirement, `.aicontext/S0-requirement.md`, stays at the top. Files are named `S<step><nn><A|B|C>-...json`. **A** = questions (written by Claude), **B** = answers (written by the UI wizard, or by Claude from your chat replies), **C** = the result (written by Claude). A and B repeat until nothing more needs asking; C comes once.

### Step 1: requirement refinement

```mermaid
flowchart LR
    U([User]) -- "PRD" --> W[UI wizard]
    W -- "S0-requirement.md" --> C[Claude + step-1]
    C -- "S1..A questions" --> W
    W -- "form" --> U
    U -- "answers" --> W
    W -- "S1..B submissions" --> C
    C -- "S1..C prd.json" --> F[(.aicontext/step-1-req-refinement)]
```

| Step | Input | Process | Output | Done by | Used for | Output goes to |
|---|---|---|---|---|---|---|
| Provide the PRD | The PRD text or file | Manual: paste or point to it | `S0-requirement.md` | User, UI wizard | Source of truth for the step | Claude |
| Find gaps (A) | PRD, earlier B files | Automatic: read the PRD, extract actors, entities and rules, turn gaps and contradictions into weighted questions | `S1nnA-...-wizard-questions.json` | Claude | Asking only what the PRD does not answer | UI wizard, then User |
| Answer | The questions | Answering questions | `S1nnB-...-wizard-submissions.json` | User, via UI wizard | Settling scope and entity model | Claude (next run) |
| Repeat | B files | Automatic: ask again only for invalid, vague or heavy open answers | More A and B files | Claude, User | Closing gaps | Claude |
| Complete (C) | PRD, all B files | Automatic: write summary, actors, entities, requirements with stories, Given-When-Then, NFRs, definition of done, assumptions, open questions | `S1nnC-req-refinement-prd.json` | Claude | The requirement model | Steps 2 to 5; the team |

### Step 2: architecture

```mermaid
flowchart LR
    F1[(S1 C file)] --> C[Claude + step-2]
    C <-- "stack options" --> M[MCP]
    C -- "A questions" --> W[UI wizard]
    W <--> U([User])
    W -- "B answers" --> C
    C -- "S2..C design.json" --> F2[(.aicontext/step-2-architecture)]
```

| Step | Input | Process | Output | Done by | Used for | Output goes to |
|---|---|---|---|---|---|---|
| Check inputs | S1 C file, existing code | Automatic: verify the hash, carry over architecture-relevant open questions, inspect the code | Warnings | Claude | Catching stale input | User |
| Get options | Topic (frontend, backend, database, services) | Automatic: call the MCP tools (or fall back to model knowledge and say so) | Option lists | Claude, MCP | Offering real choices | Claude |
| Ask (A) | Requirements, options, answers so far | Automatic: write questions with a recommendation citing REQ and NFR IDs: scope, frontend, backend, communication, cache, databases, auth, deployment, code structure, managed services | `S2nnA-...-wizard-questions.json` | Claude | Decisions that are expensive to reverse | UI wizard, then User |
| Answer | The questions | Answering questions | `S2nnB-...-wizard-submissions.json` | User, via UI wizard | Recording each decision with tags | Claude |
| Complete (C) | S1 C file, all B files | Automatic: design layers, use cases, data model, API contract, security, decisions (ADRs) | `S2nnC-architecture-design.json` | Claude | The architecture | Steps 3 to 5; developers |

### Step 3: implementation detail

```mermaid
flowchart LR
    F[(S1 + S2 C files)] --> C[Claude + step-3]
    C <-- "libraries, scaffolds" --> M[MCP]
    C -- "A: one question per aspect" --> W[UI wizard]
    W <--> U([User])
    W -- "B choices" --> C
    C <-- "validate each choice" --> Web[Web search]
    C -- "S3..C guideline.json" --> O[(.aicontext/step-3-implementation-detail)]
```

| Step | Input | Process | Output | Done by | Used for | Output goes to |
|---|---|---|---|---|---|---|
| Derive aspects | S1 and S2 C files | Automatic: list what the design needs (ORM, validation, auth, testing, SDK per service...) and ask the user to remove or add | A checklist question | Claude | Not missing a concern | User |
| Get options | Aspect, language, framework, service | Automatic: MCP library lookup, filtered to fit the architecture; existing manifest wins | Candidates with a recommendation | Claude, MCP | Offering real choices | User |
| Choose | One question per aspect and one for the scaffold | Answering questions | `S3nnB-...-wizard-submissions.json` | User, via UI wizard | Picking libraries and scaffold | Claude |
| Validate | Each chosen library | Automatic: web search for version, maintenance, advisories, license, compatibility; ask again if it fails | Follow-up questions, if any | Claude, Web | Not adopting a dead or unsafe library | User |
| Complete (C) | All choices | Automatic: pick the folder structure (MCP scaffold), write conventions citing the concept docs, integration of each service, quality gates | `S3nnC-implementation-detail-guideline.json` | Claude | Coding standards | Step 5; developers; reviewers |

### Step 4: deliverables

```mermaid
flowchart LR
    F[(S1 to S3 C files)] --> C[Claude + step-4]
    C -- "which ones? format?" --> U([User])
    U -- "choices" --> C
    C -- "forks one subagent each" --> G["Generators:<br/>migrations, api-contract,<br/>prototype, refined-prd, trd"]
    G --> O[(.aicontext/step-4-deliverables)]
```

| Step | Input | Process | Output | Done by | Used for | Output goes to |
|---|---|---|---|---|---|---|
| Check inputs | S1 to S3 C files | Automatic: check each deliverable's inputs and the hash chain | Warnings, what applies | Claude | Avoiding stale output | User |
| Choose | Applicable deliverables | Answering questions: which documents, API format, SQL dialect, prototype script | Choices passed as arguments | User | Settling every choice up front, since generators cannot ask | Generators |
| Migrations | S1, S2 | Automatic | `migrations/<dialect>/` (up, down, seed) | Generator subagent | Creating the database | Developers, DBAs |
| API contract | S2 | Automatic | `api/openapi.yaml`, `swagger.yaml`, Postman collection, and `api/types.ts` (TypeScript types of every JSON request and response) | Generator subagent | Agreeing on the API | Frontend and backend developers, testers |
| Prototype | S1, S2 | Automatic | `prototype/index.html` and one page per screen | Generator subagent | Showing screens with dummy data | Stakeholders, frontend developers |
| Refined PRD | S1 | Automatic | `prd-refined.md` | Generator subagent | A readable requirement document with no technology | Business stakeholders |
| TRD | S1 to S3 | Automatic | `trd.md` | Generator subagent | One document of every technical decision | Development team |
| Report | Generator results | Automatic | Table of files, checks, open issues | Claude | Seeing gaps the design had | User |

### Step 5: development plan

Step 5 runs in three phases, so that the heavy work is done one story at a time with only that story's context.

```mermaid
flowchart LR
    F1[(S1 + S2 C files)] --> A["A: plan<br/>(small)"]
    A --> P[(task-breakdown-plan.json)]
    P --> W[UI wizard: story context<br/>by rule, per story]
    F2[(S1-S3 C files<br/>+ step-4 paths)] --> W
    W --> X[(STORY-nn-name/<br/>story-context.json)]
    X --> B["B: one story's tasks"]
    P --> B
    B --> T[(STORY-nn-name/<br/>TASK-*.md)]
    T --> C["C: index + CSV"]
    C --> I[(index.md, jira-import.csv)]
    T --> D([Developer]) -- "complete SUB-x.y.z" --> C2[Claude: /complete-sub-task]
```

| Step | Input | Process | Output | Done by | Used for | Output goes to |
|---|---|---|---|---|---|---|
| A. Plan stories | S1 C file (requirements), S2 C file (use cases) | Automatic, small effort: Epic; a Story per requirement in scope (its step 1 story, word for word) plus Setup first and Release readiness last; use cases assigned to stories; known open issues | `task-breakdown-plan.json` | Claude | The list of stories to work through | UI wizard, phase B |
| Prepare a story | The plan, S1 to S3 C files, step 4 file list | Automatic, deterministic (no LLM): the story's requirements and criteria, entities, use cases, endpoints, DTOs, tables, decisions, conventions, quality gates, and the step 4 paths | `STORY-nn-name/story-context.json` | UI wizard | Giving phase B only what this story needs | Claude, phase B |
| B. Write a story's tasks | The plan and that story's context only | Automatic: Tasks (usually backend and frontend), each split into sub-tasks of one commit: contracts first, tests before code as expected failures | `STORY-nn-name/TASK-<n>.<m>-*.md` | Claude | Small, reviewable, always-green commits | Developers, reviewers |
| Checklist | Story folders | Automatic: a story is done when its folder holds task files | Ticks in the wizard | UI wizard | Seeing which stories are left | User |
| C. Index and export | The plan and every task file | Automatic: open issues numbered, traceability, one CSV row per epic, story and sub-task | `index.md`, `jira-import.csv` | Claude | Proving nothing is missed; importing into Jira | Team lead, project manager |
| Execute | One sub-task ID | `/complete-sub-task SUB-4.1.3`: do it, run gates and reviewer, stop before commit | Code changes | Claude, reviewer agent | Building the product | Developer |

---

## Reference

### Rules, commands and agents

Next to the skills, `agents/.claude/` holds four more kinds of files.

| Folder | Files | What they do |
|---|---|---|
| `rules/` | `secrets`, `clean-architecture`, `clean-code`, `domain-driven-design`, `commits`, `aicontext-outputs` | Short rules Claude follows in every session. They are the one-page form of the long guides in `doc/`. `aicontext-outputs` loads only when working on files in `.aicontext/`. |
| `commands/` | `/complete-sub-task SUB-10.2.3 [commit]`, `/run-pipeline <prd>` | The first does one sub-task from the step 5 plan: reads it, checks it is not blocked, runs the quality gates and the reviewer, and stops before committing unless you add `commit`. The second runs steps 1 to 5 in order. |
| `agents/` | `code-review`, `plan-checker`, `deliverable-reviewer` | Read-only reviewers. They check one sub-task's changes, the step 5 plan folder, and the step 4 deliverables against their sources. |
| `settings.json` | permission denies | Blocks reading `.env`, `.env.local`, `.env.production`, `secrets/` and `.pem` or `.key` files. The `secrets` rule explains why; this file enforces it. |

The steps themselves stay as skills, because a skill is already a slash command. Generation stays in the step 4 skills; the agents only review.

### Using the skills in other projects

The skills are project-level, so they load only when Claude Code starts in `agents/`. To use them in another project, copy `agents/.claude/skills/` and `agents/.claude/doc/` into that project's `.claude/`, plus `rules/`, `commands/` and `agents/` if you want them. If the project already has a `.claude/settings.json`, merge the `deny` list from ours into it; do not overwrite it, or into `~/.claude/` to use them everywhere. Copy all ten skill folders together, because steps 2 to 5 read the type files in the other skills' folders, and steps 1-3 and 5 read the concept docs at `../../doc/` from their own folder. Without the docs, the skills continue without them.

## Shared knowledge: Clean Code, Clean Architecture and DDD

These docs live in `agents/.claude/doc/`, next to the skills, so they travel with them.

| Document | Covers | Read by |
|---|---|---|
| [Clean Code](agents/.claude/doc/clean-code.md) | 20 concepts: naming, functions, errors, tests, design | Step 3, for conventions; step 5, for test-first sub-tasks |
| [Clean Architecture](agents/.claude/doc/clean-architecture.md) | 20 rules: dependencies, layers, boundaries, components | Steps 2, 3 and 5 |
| [Domain-Driven Design](agents/.claude/doc/domain-driven-design.md) | 20 concepts: strategic and tactical design | Steps 1, 2 and 5 |

Each point has a short explanation and three do's and three don'ts. Sections are numbered (1.1-1.20, 2.1-2.20, 3.1-3.20). Each of steps 1-3 and 5 has a **References** section in its `SKILL.md` listing the exact sections it reads and what for, and step 3 cites them in the conventions it writes, for example "(1.5)".

### How they fit together

```
DDD                  decides the boundaries and what the model means
                     (bounded contexts, aggregates, ubiquitous language)
Clean Architecture   decides which way dependencies point
                     (domain inside, frameworks and databases outside)
SOLID / Clean Code   decides how the code inside each part is shaped
                     (small units, clear names, depend on interfaces)
```

They support each other: DDD's domain model sits in Clean Architecture's inner circle, a repository is both DDD's persistence concept and Clean Architecture's output port, and Clean Code keeps both readable.

**Common over-engineering traps**
- An interface for every class, with only one implementation and no test that needs a fake.
- Full DDD tactical patterns on a simple CRUD screen.
- Functions split so small that the flow is hard to follow. See John Ousterhout's *A Philosophy of Software Design* for the case for deeper modules.
- Layers that only pass data through without adding meaning.

---

## Sample outcomes

[`agents/sample-outcomes/`](agents/sample-outcomes/) is laid out like a project that ran the skills: its input PRD is in `docs/prd.md` and the output is in `.aicontext/`. The PRD describes an inventory system with SKUs, several warehouses, stock in and out, transfers and count adjustments.

| Output | File | How it was checked |
|---|---|---|
| Step 1 | [`step-1-req-refinement.json`](agents/sample-outcomes/.aicontext/step-1-req-refinement.json) | Matches its TypeScript type; every ID referenced exists |
| Step 2 | [`step-2-architecture.json`](agents/sample-outcomes/.aicontext/step-2-architecture.json) | Matches its type; every DTO, path parameter and security scheme resolves |
| Step 3 | [`step-3-implementation-detail.json`](agents/sample-outcomes/.aicontext/step-3-implementation-detail.json) | Matches its type; every layer has a folder and an enforcement rule |
| Migrations | [`migrations/postgresql/`](agents/sample-outcomes/.aicontext/step-4-deliverables/migrations/postgresql/README.md) | Applied to PostgreSQL 16: up, down, up again, seed; 11 rules rejected what they should, 4 allowed what they should; of two simultaneous issues of the last 10 units, exactly one succeeded |
| API contracts | [`api/`](agents/sample-outcomes/.aicontext/step-4-deliverables/api/openapi.yaml) | Every `$ref` resolves; 10 operations in all three formats; 223 examples validate against their own schemas; Postman uses only defined variables |
| Prototype | [`prototype/index.html`](agents/sample-outcomes/.aicontext/step-4-deliverables/prototype/index.html) | Clicked through in Chrome from `file://`: 30 checks, no console errors, no network requests |
| Refined PRD | [`prd-refined.md`](agents/sample-outcomes/.aicontext/step-4-deliverables/prd-refined.md) | Every requirement, criterion and question appears once; no technology named |
| TRD | [`trd.md`](agents/sample-outcomes/.aicontext/step-4-deliverables/trd.md) | Every decision, use case, endpoint and library appears; links resolve |
| Step 5 | [`step-5-dev-plan/`](agents/sample-outcomes/.aicontext/step-5-dev-plan/index.md), with 25 task files and `jira-import.csv` | 10 stories, 25 tasks, 116 sub-tasks. Every requirement, use case, endpoint, criterion, table, DTO, NFR, DoD item, decision and convention is traced; every Refs path, ID, link and heading anchor resolves; every sub-task has a What to do and a commit message; the CSV has one row per epic, story and sub-task, each parent before its children |

Building the deliverables surfaced two gaps in the sample design, which shows what step 4 is good at:
- **Fixed:** a transfer records two movements under one `Idempotency-Key`, so the key is unique together with the movement type (ADR-007).
- **Left open on purpose:** no endpoint lists SKUs or locations, although every movement screen needs them. The prototype, refined PRD and TRD all flag it.

Planning found more, because a plan has to say who builds what and how it is tested. The plan lists them as open issues and marks the sub-tasks they block: nothing assigns staff to locations, step 2 has no sign-in routes, and no end-to-end test tool or deployment target was chosen.

The step 1-3 files are the same as the skills' own examples. Running the skills writes to `agents/.aicontext/`, so the sample is never overwritten.

---

## Standalone MCP server: cleancode

[`mcp/cleancode/`](mcp/cleancode/) is a dependency-free MCP server in TypeScript, run locally over HTTP at `http://127.0.0.1:3333/mcp` (stdio and Docker still work). It serves preset choices from data files you edit and share: `options.json` (languages, frameworks, libraries, external managed services, databases), `catalog.json` (the scaffolds to search) and `scaffolds/` (one YAML folder tree per scaffold, 12 so far). The skills call it when it is available and fall back to their own suggestions when it is not.

| Tools | Returns |
|---|---|
| `getFrontEndStackOptions`, `getBackendStackOptions`, `getFrameworkOptions(lang?, side?)`, `getStorageOptions` | Stack choices for step 2 |
| `getServiceOptions(kind?)` | External managed services, such as Supabase (`backend-platform`) or Contentful (`cms`) |
| `getAvailableProgrammingLang`, `getAvailableAspects(lang, framework?, service?)` | What has presets |
| `getSpecificLibraryOptions(lang, aspect, framework?, service?)` | Candidate libraries: a service's tools first, then the framework's, then the language's. For example `javascript`, `orm`, `nestjs` returns `typeorm, prisma, drizzle, mikro-orm, sequelize` |
| `getAvailableScaffoldTags`, `getAvailableScaffoldingOptionsForProject(stack)` | Tag vocabulary, and ranked scaffolds for a stack |
| `getScaffoldStructure(key)` | A scaffold's supplementary folder tree, as YAML |

Registration is in [`agents/.mcp.json`](agents/.mcp.json), which Claude Code loads when started in `agents/`. Start the server before Claude Code. Running it over stdio or in Docker, every tool's parameters, the data file formats, extending the presets and troubleshooting are in the [server README](mcp/cleancode/README.md).

---

## Project layout

```
product-to-code-skills/
├── README.md
├── ui-wizard/                                    # local web UI: runs the skills through forms
├── mcp/                                          # 4. standalone MCP server
│   └── cleancode/
│       ├── README.md                             # how to run, use and extend the server
│       ├── server.ts                             # MCP server in TypeScript, no dependencies
│       ├── package.json                          # marks the folder as an ES module
│       ├── Dockerfile, compose.yaml              # optional: runs the server over stdio in a container
│       ├── options.json                          # languages, frameworks, libraries, services, storage
│       ├── catalog.json                          # scaffold catalog for the search
│       └── scaffolds/                            # one YAML folder tree per scaffold
└── agents/                                       # start Claude Code here
    ├── .claude/
    │   ├── rules/                                # short always-on rules (secrets, architecture, code, DDD, commits, .aicontext outputs)
    │   ├── commands/                             # complete-sub-task.md, run-pipeline.md
    │   ├── agents/                               # code-review.md, plan-checker.md, deliverable-reviewer.md
    │   ├── settings.json                         # denies reading .env, keys and secrets/
    │   ├── doc/                                  # shared knowledge the skills reference
    │   │   ├── clean-code.md
    │   │   ├── clean-architecture.md
    │   │   └── domain-driven-design.md
    │   └── skills/                               # 1. Claude Code skills
    │       ├── step-1-req-refinement/
    │       │   ├── SKILL.md                      # References: DDD sections it uses
    │       │   ├── output.types.ts               # shape of S1*C-req-refinement-prd.json
    │       │   └── examples/                     # sample PRD and its output
    │       ├── step-2-architecture/
    │       │   ├── SKILL.md                      # References: Clean Architecture and DDD sections
    │       │   ├── output.types.ts               # shape of S2*C-architecture-design.json
    │       │   └── examples/                     # walkthrough and sample output
    │       ├── step-3-implementation-detail/
    │       │   ├── SKILL.md                      # References: Clean Code, Clean Architecture and DDD sections
    │       │   ├── output.types.ts               # shape of S3*C-implementation-detail-guideline.json
    │       │   └── examples/                     # walkthrough and sample output
    │       ├── step-4-deliverables/SKILL.md          # step 4: asks, then runs the generators
    │       ├── step-4-deliverables-migrations/SKILL.md   # forked generators, one per deliverable
    │       ├── step-4-deliverables-api-contract/SKILL.md
    │       ├── step-4-deliverables-prototype/SKILL.md
    │       ├── step-4-deliverables-refined-prd/SKILL.md
    │       ├── step-4-deliverables-trd/SKILL.md
    │       └── step-5-dev-plan/
    │           ├── SKILL.md                      # hierarchy, sub-task order, coverage checks
    │           ├── format.md                     # layout of the plan files and the Jira CSV
    │           └── examples/step-5-dev-plan/     # the inventory plan
    └── sample-outcomes/                          # 3. sample outcomes, laid out like a project that ran the skills
        ├── docs/prd.md                           # sample PRD: inventory management
        └── .aicontext/
            ├── step-1-req-refinement.json
            ├── step-2-architecture.json
            ├── step-3-implementation-detail.json
            ├── step-4-deliverables/
            │   ├── migrations/postgresql/        # DDL up and down, dev seed, README
            │   ├── api/                          # openapi.yaml, swagger.yaml, Postman collection and environment
            │   ├── prototype/                    # index.html and one page per screen
            │   ├── prd-refined.md
            │   └── trd.md
            └── step-5-dev-plan/                  # development plan
                ├── index.md                      # overview, open issues, traceability
                ├── STORY-01-setup/ ...           # one folder per story, one file per task
                └── jira-import.csv               # the same plan for Jira's CSV importer
```

## Known gaps

- DDD's strategic concepts (bounded contexts, subdomains, aggregates) are not yet part of the step outputs.
- The JSON outputs are described by TypeScript types but not validated at runtime.
- The step 4 generator skills have not yet run end to end inside Claude Code: the sample outcome was produced by following their rules. They also do not yet use `services` or `content_model` (for example Supabase access policies in migrations, or Contentful content-model migrations).
- The concept docs use restaurant and review examples, while the sample outcome uses inventory.
- The step 5 skill has not yet run end to end inside Claude Code: the sample plan was produced by following its rules.
- The commands and agents under `agents/.claude/commands/` and `agents/` have not yet run inside Claude Code, and the frontmatter fields they use (`paths` in rules, `tools` in agents) follow the documented format from memory. Run `/complete-sub-task` once on the sample plan and check `/agents` lists the three reviewers.
- The long rules in the step skills are not yet removed in favour of `rules/`; the two overlap on purpose until the rules have run.
