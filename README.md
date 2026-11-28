# product-to-code-skills

Turn a product requirement document (PRD) into a technical design, and then into deliverables, grounded in Clean Code, Clean Architecture and Domain-Driven Design.

## What's in this repository

```
product-to-code-skills/
├── vibe_coding/          # where you work: start Claude Code here
│   ├── .claude/
│   │   ├── skills/       # 1. the skills
│   │   └── doc/          # 2. shared knowledge the skills reference
│   └── sample_outcomes/  # 3. what the skills produce, for a sample PRD
└── mcp/                  # 4. standalone MCP server
```

| Part | Where | What it is |
|---|---|---|
| **1. Skills** | [`vibe_coding/.claude/skills/`](vibe_coding/.claude/skills/) | A four-step pipeline: PRD, then architecture, then implementation guideline, then deliverables. Each step asks the decisions that matter and writes a JSON file the next step reads. |
| **2. Shared knowledge** | [`vibe_coding/.claude/doc/`](vibe_coding/.claude/doc/) | Clean Code, Clean Architecture and DDD: 20 points each, with do's and don'ts. Steps 1-3 reference specific sections; the docs also stand alone as a reading guide. |
| **3. Sample outcomes** | [`vibe_coding/sample_outcomes/`](vibe_coding/sample_outcomes/) | The skills' full output for a sample inventory PRD: the three step files plus migrations, API contracts, a clickable prototype, a refined PRD and a technical requirement document. |
| **4. Standalone MCP server** | [`mcp/cleancode/`](mcp/cleancode/) | `cleancode`: preset languages, frameworks, libraries, external managed services and scaffolds. The skills use it when present, and any MCP client can use it on its own. |

Parts 1 and 2 together are the Claude configuration: copy `vibe_coding/.claude/` into any project to use them there.

New here? Read the [sample outcomes](#3-sample-outcomes) first to see what the pipeline produces, then follow the [quick start](#quick-start).

## Quick start

1. Install Docker Desktop and build the MCP server image once. This is optional: the skills work without the server.
   ```bash
   docker compose -f mcp/cleancode/compose.yaml build
   ```
2. Start Claude Code in `vibe_coding/`, where the skills are, with the MCP config:
   ```bash
   cd vibe_coding
   claude --mcp-config ../mcp/.mcp.json
   ```
   Approve the `cleancode` server if asked, then run `/mcp` to check that it shows 11 tools.
3. Put a PRD in `vibe_coding/`, for example `docs/prd.md`, and run the step commands in order:
   ```
   /step-1-extract-prd docs/prd.md
   /step-2-architecturize
   /step-3-refined-technical-guideline
   /step-4-generate
   ```

Outputs go to `vibe_coding/.aicontext/`.

---

## 1. Skills

```
PRD
 └─ /step-1-extract-prd <path-to-prd>   → .aicontext/step-1-product_req_desc.json
     └─ /step-2-architecturize          → .aicontext/step-2-architecture.json
         └─ /step-3-refined-technical-guideline → .aicontext/step-3-implementation-detail.json
             └─ /step-4-generate        → .aicontext/step-4-deliverables/  (what you choose)
```

| Step | Command | What it does |
|---|---|---|
| 1 | `/step-1-extract-prd <path>` | Summary, actors, entity model, requirements as Given-When-Then, definition of done, open questions. No technology yet. |
| 2 | `/step-2-architecturize` | Asks questions written from what it found (scope, stack, storage, auth, structure, repo layout, external managed services), records each answer with tags, then designs layers, use cases, data model, API contract and security. |
| 3 | `/step-3-refined-technical-guideline` | For each aspect the design needs (ORM, validation, state, a service's SDK, ...), offers options, lets you choose, checks the choice with a web search, then records how each managed service is integrated, picks a scaffold, and writes conventions and quality gates. |
| 4 | `/step-4-generate [what]` | Asks which deliverables you want, then runs one generator skill per deliverable. |

Each output records the hash of the file it was built from, so a later step can tell when an earlier one is out of date. Re-run the earlier step when it warns you.

**What each skill folder holds.** `SKILL.md` (the instructions), and for steps 1-3 also `output.types.ts` (the exact shape of the JSON it writes) and `examples/` (a sample output, and for steps 2-3 a walkthrough of the questions and tool calls).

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

### Using the skills in other projects

The skills are project-level, so they load only when Claude Code starts in `vibe_coding/`. To use them in another project, copy `vibe_coding/.claude/skills/` and `vibe_coding/.claude/doc/` into that project's `.claude/`, or into `~/.claude/` to use them everywhere. Copy all nine skill folders together, because steps 2 to 4 read the type files in the other skills' folders, and steps 1-3 read the concept docs at `../../doc/` from their own folder. Without the docs, the skills continue without them.

---

## 2. Shared knowledge: Clean Code, Clean Architecture and DDD

These docs live in `vibe_coding/.claude/doc/`, next to the skills, so they travel with them.

| Document | Covers | Read by |
|---|---|---|
| [Clean Code](vibe_coding/.claude/doc/clean-code.md) | 20 concepts: naming, functions, errors, tests, design | Step 3, for conventions |
| [Clean Architecture](vibe_coding/.claude/doc/clean-architecture.md) | 20 rules: dependencies, layers, boundaries, components | Steps 2 and 3 |
| [Domain-Driven Design](vibe_coding/.claude/doc/domain-driven-design.md) | 20 concepts: strategic and tactical design | Steps 1 and 2 |

Each point has a short explanation and three do's and three don'ts. Sections are numbered (1.1-1.20, 2.1-2.20, 3.1-3.20). Each of steps 1-3 has a **References** section in its `SKILL.md` listing the exact sections it reads and what for, and step 3 cites them in the conventions it writes, for example "(1.5)".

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

Building the deliverables surfaced two gaps in the sample design, which shows what step 4 is good at:
- **Fixed:** a transfer records two movements under one `Idempotency-Key`, so the key is unique together with the movement type (ADR-007).
- **Left open on purpose:** no endpoint lists SKUs or locations, although every movement screen needs them. The prototype, refined PRD and TRD all flag it.

The step 1-3 files are the same as the skills' own examples. Running the skills writes to `vibe_coding/.aicontext/`, so the sample is never overwritten.

---

## 4. Standalone MCP server: cleancode

[`mcp/cleancode/`](mcp/cleancode/) is a dependency-free MCP server in TypeScript, run in Docker or directly with Node.js 22.18 or later. It serves preset choices from data files you edit and share: `options.json` (languages, frameworks, libraries, external managed services, databases), `catalog.json` (the scaffolds to search) and `scaffolds/` (one YAML folder tree per scaffold, 12 so far). The skills call it when it is available and fall back to their own suggestions when it is not.

| Tools | Returns |
|---|---|
| `getFrontEndStackOptions`, `getBackendStackOptions`, `getFrameworkOptions(lang?, side?)`, `getStorageOptions` | Stack choices for step 2 |
| `getServiceOptions(kind?)` | External managed services, such as Supabase (`backend-platform`) or Contentful (`cms`) |
| `getAvailableProgrammingLang`, `getAvailableAspects(lang, framework?, service?)` | What has presets |
| `getSpecificLibraryOptions(lang, aspect, framework?, service?)` | Candidate libraries: a service's tools first, then the framework's, then the language's. For example `javascript`, `orm`, `nestjs` returns `typeorm, prisma, drizzle, mikro-orm, sequelize` |
| `getAvailableScaffoldTags`, `getAvailableScaffoldingOptionsForProject(stack)` | Tag vocabulary, and ranked scaffolds for a stack |
| `getScaffoldStructure(key)` | A scaffold's supplementary folder tree, as YAML |

Registration is in [`mcp/.mcp.json`](mcp/.mcp.json); from `vibe_coding/`, start Claude Code with `claude --mcp-config ../mcp/.mcp.json`, or copy that file into `vibe_coding/`. Running it without Docker, every tool's parameters, the data file formats, extending the presets and troubleshooting are in the [server README](mcp/cleancode/README.md).

---

## Project layout

```
product-to-code-skills/
├── README.md
├── mcp/                                          # 4. standalone MCP server
│   ├── .mcp.json                                 # from vibe_coding/: claude --mcp-config ../mcp/.mcp.json
│   └── cleancode/
│       ├── README.md                             # how to run, use and extend the server
│       ├── server.ts                             # MCP server in TypeScript, no dependencies
│       ├── package.json                          # marks the folder as an ES module
│       ├── Dockerfile, compose.yaml              # runs the server in a container
│       ├── options.json                          # languages, frameworks, libraries, services, storage
│       ├── catalog.json                          # scaffold catalog for the search
│       └── scaffolds/                            # one YAML folder tree per scaffold
└── vibe_coding/                                  # start Claude Code here
    ├── .claude/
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
    │       └── step-4-generate-trd/SKILL.md
    └── sample_outcomes/                          # 3. sample outcomes, laid out like a project that ran the skills
        ├── docs/prd.md                           # sample PRD: inventory management
        └── .aicontext/
            ├── step-1-product_req_desc.json
            ├── step-2-architecture.json
            ├── step-3-implementation-detail.json
            └── step-4-deliverables/
                ├── migrations/postgresql/        # DDL up and down, dev seed, README
                ├── api/                          # openapi.yaml, swagger.yaml, Postman collection and environment
                ├── prototype/                    # index.html and one page per screen
                ├── prd-refined.md
                └── trd.md
```

## Known gaps

- DDD's strategic concepts (bounded contexts, subdomains, aggregates) are not yet part of the step outputs.
- The JSON outputs are described by TypeScript types but not validated at runtime.
- The step 4 generator skills have not yet run end to end inside Claude Code: the sample outcome was produced by following their rules. They also do not yet use `services` or `content_model` (for example Supabase access policies in migrations, or Contentful content-model migrations).
- The concept docs use restaurant and review examples, while the sample outcome uses inventory.
