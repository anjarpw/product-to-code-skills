# product-to-code-skills

Turn a product requirement document (PRD) into a technical design, and then into deliverables, grounded in Clean Code, Clean Architecture and Domain-Driven Design.

## What's in this repository

```
product-to-code-skills/
├── vibe_coding/          # where you work: start Claude Code here
│   ├── .claude/
│   │   ├── skills/       # 1. the skills
│   │   ├── doc/          # 2. shared knowledge the skills reference
│   │   ├── rules/        # short always-on rules
│   │   ├── commands/     # /complete-sub-task, /run-pipeline
│   │   ├── agents/       # read-only reviewers
│   │   └── settings.json # denies reading .env and key files
│   └── sample_outcomes/  # 3. what the skills produce, for a sample PRD
├── mcp/                  # 4. standalone MCP server
└── ui_wizard/            # local web page: pick a project, install .claude, see step status, read .aicontext
```

| Part | Where | What it is |
|---|---|---|
| **1. Skills** | [`vibe_coding/.claude/skills/`](vibe_coding/.claude/skills/) | A five-step pipeline: PRD, then architecture, then implementation guideline, then deliverables, then a development plan. Each step asks the decisions that matter; steps 1-3 write a JSON file the next step reads. |
| **2. Shared knowledge** | [`vibe_coding/.claude/doc/`](vibe_coding/.claude/doc/) | Clean Code, Clean Architecture and DDD: 20 points each, with do's and don'ts. Steps 1-3 reference specific sections; the docs also stand alone as a reading guide. |
| **3. Sample outcomes** | [`vibe_coding/sample_outcomes/`](vibe_coding/sample_outcomes/) | The skills' full output for a sample inventory PRD: the three step files, migrations, API contracts, a clickable prototype, a refined PRD, a technical requirement document, and a development plan with its Jira import. |
| **4. Standalone MCP server** | [`mcp/cleancode/`](mcp/cleancode/) | `cleancode`: preset languages, frameworks, libraries, external managed services and scaffolds. The skills use it when present, and any MCP client can use it on its own. |

Parts 1 and 2 together are the Claude configuration: copy `vibe_coding/.claude/` into any project to use them there. The rules, commands, agents and settings in the same folder are described in [Rules, commands and agents](#rules-commands-and-agents).

New here? Read the [sample outcomes](#3-sample-outcomes) first to see what the pipeline produces, then follow the [quick start](#quick-start).

## Quick start

1. Start the MCP server in its own terminal and leave it running (Node.js 22.6 or later). This is optional: the skills work without the server.
   ```bash
   cd mcp/cleancode
   npm start
   ```
2. Start Claude Code in `vibe_coding/`, where the skills are, with the MCP config:
   ```bash
   cd vibe_coding
   claude --mcp-config ../mcp/.mcp.json
   ```
   Approve the `cleancode` server if asked, then run `/mcp` to check that it shows 11 tools. If you skip this step, steps 2 and 3 still run, but they tell you that options and scaffolds come from the model's own knowledge instead of the server.
3. Put a PRD in `vibe_coding/`, for example `docs/prd.md`, and run the step commands in order:
   ```
   /step-1-extract-prd docs/prd.md
   /step-2-architecturize
   /step-3-refined-technical-guideline
   /step-4-generate
   /step-5-build-dev-plan
   ```

Outputs go to `vibe_coding/.aicontext/`.

---

## Local web page (work in progress)

[`ui_wizard/`](ui-wizard/) is a dependency-free Node page (`cd ui-wizard && npm start`) that installs the `.claude` folder into a project, shows which steps are up to date by comparing the recorded hashes, and renders everything in `.aicontext/`. It does not run Claude yet.

## 1. Skills

```
PRD
 └─ /step-1-extract-prd <path-to-prd>   → .aicontext/step-1-product_req_desc.json
     └─ /step-2-architecturize          → .aicontext/step-2-architecture.json
         └─ /step-3-refined-technical-guideline → .aicontext/step-3-implementation-detail.json
             └─ /step-4-generate        → .aicontext/step-4-deliverables/  (what you choose)
                 └─ /step-5-build-dev-plan → .aicontext/step-5-dev-plan/  (one file per task, plus a Jira CSV)
```

| Step | Command | What it does |
|---|---|---|
| 1 | `/step-1-extract-prd <path>` | Summary, actors, entity model, requirements as Given-When-Then, definition of done, open questions. No technology yet. |
| 2 | `/step-2-architecturize` | Asks questions written from what it found (scope, stack, storage, auth, structure, repo layout, external managed services), records each answer with tags, then designs layers, use cases, data model, API contract and security. |
| 3 | `/step-3-refined-technical-guideline` | For each aspect the design needs (ORM, validation, state, a service's SDK, ...), offers options, lets you choose, checks the choice with a web search, then records how each managed service is integrated, picks a scaffold, and writes conventions and quality gates. |
| 4 | `/step-4-generate [what]` | Asks which deliverables you want, then runs one generator skill per deliverable. |
| 5 | `/step-5-build-dev-plan [scope]` | Breaks the design into an Epic; Stories, one per requirement, each with its story from step 1; Tasks, the main idea for meeting each goal, usually one backend and one frontend; and Sub-tasks, atomic operations of one commit each, test first and inside out. Every sub-task is one small commit that compiles and passes the tests, with a What to do description you can hand to Claude ("complete SUB-4.1.3"). Writes one Markdown file per task and a CSV for Jira's importer. |

Each output records the hash of the file it was built from, so a later step can tell when an earlier one is out of date. Re-run the earlier step when it warns you.

**What each skill folder holds.** `SKILL.md` (the instructions), and for steps 1-3 also `output.types.ts` (the exact shape of the JSON it writes) and `examples/` (a sample output, and for steps 2-3 a walkthrough of the questions and tool calls). Step 5 writes Markdown, so its folder has `format.md` (the layout of the plan files and the CSV columns) instead of a type file.

### Step 4 deliverables

`/step-4-generate` asks every question up front, then runs each generator as a forked subagent. The generators cannot ask questions, so they get their choices as arguments.

| Deliverable | Skill | Output in `.aicontext/step-4-deliverables/` |
|---|---|---|
| SQL migrations, DDL and DML, up and down | `step-4-generate-migrations <dialect>` | `migrations/<dialect>/` |
| API contract | `step-4-generate-api-contract <openapi\|swagger\|postman\|all>` | `api/openapi.yaml`, `api/swagger.yaml`, `api/*.postman_collection.json` |
| Prototype: HTML pages, dummy data, tooltips for each server call | `step-4-generate-prototype <external\|inline>` | `prototype/index.html` and one page per screen |
| Refined PRD | `step-4-generate-refined-prd` | `prd-refined.md` |
| Technical requirement document | `step-4-generate-trd` | `trd.md` |

Examples: `/step-4-generate` asks everything; `/step-4-generate api-contract postman` only makes the Postman collection. Generated files never change the step 1-3 files or your code.

### Rules, commands and agents

Next to the skills, `vibe_coding/.claude/` holds four more kinds of files.

| Folder | Files | What they do |
|---|---|---|
| `rules/` | `secrets`, `clean-architecture`, `clean-code`, `domain-driven-design`, `commits`, `aicontext-outputs` | Short rules Claude follows in every session. They are the one-page form of the long guides in `doc/`. `aicontext-outputs` loads only when working on files in `.aicontext/`. |
| `commands/` | `/complete-sub-task SUB-10.2.3 [commit]`, `/run-pipeline <prd>` | The first does one sub-task from the step 5 plan: reads it, checks it is not blocked, runs the quality gates and the reviewer, and stops before committing unless you add `commit`. The second runs steps 1 to 5 in order. |
| `agents/` | `code-review`, `plan-checker`, `deliverable-reviewer` | Read-only reviewers. They check one sub-task's changes, the step 5 plan folder, and the step 4 deliverables against their sources. |
| `settings.json` | permission denies | Blocks reading `.env`, `.env.local`, `.env.production`, `secrets/` and `.pem` or `.key` files. The `secrets` rule explains why; this file enforces it. |

The steps themselves stay as skills, because a skill is already a slash command. Generation stays in the step 4 skills; the agents only review.

### Using the skills in other projects

The skills are project-level, so they load only when Claude Code starts in `vibe_coding/`. To use them in another project, copy `vibe_coding/.claude/skills/` and `vibe_coding/.claude/doc/` into that project's `.claude/`, plus `rules/`, `commands/` and `agents/` if you want them. If the project already has a `.claude/settings.json`, merge the `deny` list from ours into it; do not overwrite it, or into `~/.claude/` to use them everywhere. Copy all ten skill folders together, because steps 2 to 5 read the type files in the other skills' folders, and steps 1-3 and 5 read the concept docs at `../../doc/` from their own folder. Without the docs, the skills continue without them.

---

## 2. Shared knowledge: Clean Code, Clean Architecture and DDD

These docs live in `vibe_coding/.claude/doc/`, next to the skills, so they travel with them.

| Document | Covers | Read by |
|---|---|---|
| [Clean Code](vibe_coding/.claude/doc/clean-code.md) | 20 concepts: naming, functions, errors, tests, design | Step 3, for conventions; step 5, for test-first sub-tasks |
| [Clean Architecture](vibe_coding/.claude/doc/clean-architecture.md) | 20 rules: dependencies, layers, boundaries, components | Steps 2, 3 and 5 |
| [Domain-Driven Design](vibe_coding/.claude/doc/domain-driven-design.md) | 20 concepts: strategic and tactical design | Steps 1, 2 and 5 |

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

## 3. Sample outcomes

[`vibe_coding/sample_outcomes/`](vibe_coding/sample_outcomes/) is laid out like a project that ran the skills: its input PRD is in `docs/prd.md` and the output is in `.aicontext/`. The PRD describes an inventory system with SKUs, several warehouses, stock in and out, transfers and count adjustments.

| Output | File | How it was checked |
|---|---|---|
| Step 1 | [`step-1-product_req_desc.json`](vibe_coding/sample_outcomes/.aicontext/step-1-product_req_desc.json) | Matches its TypeScript type; every ID referenced exists |
| Step 2 | [`step-2-architecture.json`](vibe_coding/sample_outcomes/.aicontext/step-2-architecture.json) | Matches its type; every DTO, path parameter and security scheme resolves |
| Step 3 | [`step-3-implementation-detail.json`](vibe_coding/sample_outcomes/.aicontext/step-3-implementation-detail.json) | Matches its type; every layer has a folder and an enforcement rule |
| Migrations | [`migrations/postgresql/`](vibe_coding/sample_outcomes/.aicontext/step-4-deliverables/migrations/postgresql/README.md) | Applied to PostgreSQL 16: up, down, up again, seed; 11 rules rejected what they should, 4 allowed what they should; of two simultaneous issues of the last 10 units, exactly one succeeded |
| API contracts | [`api/`](vibe_coding/sample_outcomes/.aicontext/step-4-deliverables/api/openapi.yaml) | Every `$ref` resolves; 10 operations in all three formats; 223 examples validate against their own schemas; Postman uses only defined variables |
| Prototype | [`prototype/index.html`](vibe_coding/sample_outcomes/.aicontext/step-4-deliverables/prototype/index.html) | Clicked through in Chrome from `file://`: 30 checks, no console errors, no network requests |
| Refined PRD | [`prd-refined.md`](vibe_coding/sample_outcomes/.aicontext/step-4-deliverables/prd-refined.md) | Every requirement, criterion and question appears once; no technology named |
| TRD | [`trd.md`](vibe_coding/sample_outcomes/.aicontext/step-4-deliverables/trd.md) | Every decision, use case, endpoint and library appears; links resolve |
| Step 5 | [`step-5-dev-plan/`](vibe_coding/sample_outcomes/.aicontext/step-5-dev-plan/index.md), with 25 task files and `jira-import.csv` | 10 stories, 25 tasks, 116 sub-tasks. Every requirement, use case, endpoint, criterion, table, DTO, NFR, DoD item, decision and convention is traced; every Refs path, ID, link and heading anchor resolves; every sub-task has a What to do and a commit message; the CSV has one row per epic, story and sub-task, each parent before its children |

Building the deliverables surfaced two gaps in the sample design, which shows what step 4 is good at:
- **Fixed:** a transfer records two movements under one `Idempotency-Key`, so the key is unique together with the movement type (ADR-007).
- **Left open on purpose:** no endpoint lists SKUs or locations, although every movement screen needs them. The prototype, refined PRD and TRD all flag it.

Planning found more, because a plan has to say who builds what and how it is tested. The plan lists them as open issues and marks the sub-tasks they block: nothing assigns staff to locations, step 2 has no sign-in routes, and no end-to-end test tool or deployment target was chosen.

The step 1-3 files are the same as the skills' own examples. Running the skills writes to `vibe_coding/.aicontext/`, so the sample is never overwritten.

---

## 4. Standalone MCP server: cleancode

[`mcp/cleancode/`](mcp/cleancode/) is a dependency-free MCP server in TypeScript, run locally over HTTP at `http://127.0.0.1:3333/mcp` (stdio and Docker still work). It serves preset choices from data files you edit and share: `options.json` (languages, frameworks, libraries, external managed services, databases), `catalog.json` (the scaffolds to search) and `scaffolds/` (one YAML folder tree per scaffold, 12 so far). The skills call it when it is available and fall back to their own suggestions when it is not.

| Tools | Returns |
|---|---|
| `getFrontEndStackOptions`, `getBackendStackOptions`, `getFrameworkOptions(lang?, side?)`, `getStorageOptions` | Stack choices for step 2 |
| `getServiceOptions(kind?)` | External managed services, such as Supabase (`backend-platform`) or Contentful (`cms`) |
| `getAvailableProgrammingLang`, `getAvailableAspects(lang, framework?, service?)` | What has presets |
| `getSpecificLibraryOptions(lang, aspect, framework?, service?)` | Candidate libraries: a service's tools first, then the framework's, then the language's. For example `javascript`, `orm`, `nestjs` returns `typeorm, prisma, drizzle, mikro-orm, sequelize` |
| `getAvailableScaffoldTags`, `getAvailableScaffoldingOptionsForProject(stack)` | Tag vocabulary, and ranked scaffolds for a stack |
| `getScaffoldStructure(key)` | A scaffold's supplementary folder tree, as YAML |

Registration is in [`mcp/.mcp.json`](mcp/.mcp.json); from `vibe_coding/`, start Claude Code with `claude --mcp-config ../mcp/.mcp.json`, or copy that file into `vibe_coding/`. Start the server before Claude Code. Running it over stdio or in Docker, every tool's parameters, the data file formats, extending the presets and troubleshooting are in the [server README](mcp/cleancode/README.md).

---

## Project layout

```
product-to-code-skills/
├── README.md
├── ui_wizard/                                    # local web UI (milestone 1), see its README
├── mcp/                                          # 4. standalone MCP server
│   ├── .mcp.json                                 # from vibe_coding/: claude --mcp-config ../mcp/.mcp.json
│   └── cleancode/
│       ├── README.md                             # how to run, use and extend the server
│       ├── server.ts                             # MCP server in TypeScript, no dependencies
│       ├── package.json                          # marks the folder as an ES module
│       ├── Dockerfile, compose.yaml              # optional: runs the server over stdio in a container
│       ├── options.json                          # languages, frameworks, libraries, services, storage
│       ├── catalog.json                          # scaffold catalog for the search
│       └── scaffolds/                            # one YAML folder tree per scaffold
└── vibe_coding/                                  # start Claude Code here
    ├── .claude/
    │   ├── rules/                                # short always-on rules (secrets, architecture, code, DDD, commits, .aicontext outputs)
    │   ├── commands/                             # complete-sub-task.md, run-pipeline.md
    │   ├── agents/                               # code-review.md, plan-checker.md, deliverable-reviewer.md
    │   ├── settings.json                         # denies reading .env, keys and secrets/
    │   ├── doc/                                  # 2. shared knowledge the skills reference
    │   │   ├── clean-code.md
    │   │   ├── clean-architecture.md
    │   │   └── domain-driven-design.md
    │   └── skills/                               # 1. Claude Code skills
    │       ├── step-1-extract-prd/
    │       │   ├── SKILL.md                      # References: DDD sections it uses
    │       │   ├── output.types.ts               # shape of step-1-product_req_desc.json
    │       │   └── examples/                     # sample PRD and its output
    │       ├── step-2-architecturize/
    │       │   ├── SKILL.md                      # References: Clean Architecture and DDD sections
    │       │   ├── output.types.ts               # shape of step-2-architecture.json
    │       │   └── examples/                     # walkthrough and sample output
    │       ├── step-3-refined-technical-guideline/
    │       │   ├── SKILL.md                      # References: Clean Code, Clean Architecture and DDD sections
    │       │   ├── output.types.ts               # shape of step-3-implementation-detail.json
    │       │   └── examples/                     # walkthrough and sample output
    │       ├── step-4-generate/SKILL.md          # step 4: asks, then runs the generators
    │       ├── step-4-generate-migrations/SKILL.md   # forked generators, one per deliverable
    │       ├── step-4-generate-api-contract/SKILL.md
    │       ├── step-4-generate-prototype/SKILL.md
    │       ├── step-4-generate-refined-prd/SKILL.md
    │       ├── step-4-generate-trd/SKILL.md
    │       └── step-5-build-dev-plan/
    │           ├── SKILL.md                      # hierarchy, sub-task order, coverage checks
    │           ├── format.md                     # layout of the plan files and the Jira CSV
    │           └── examples/step-5-dev-plan/     # the inventory plan
    └── sample_outcomes/                          # 3. sample outcomes, laid out like a project that ran the skills
        ├── docs/prd.md                           # sample PRD: inventory management
        └── .aicontext/
            ├── step-1-product_req_desc.json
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
- The commands and agents under `vibe_coding/.claude/commands/` and `agents/` have not yet run inside Claude Code, and the frontmatter fields they use (`paths` in rules, `tools` in agents) follow the documented format from memory. Run `/complete-sub-task` once on the sample plan and check `/agents` lists the three reviewers.
- The long rules in the step skills are not yet removed in favour of `rules/`; the two overlap on purpose until the rules have run.
