# clean-code

Claude Code skills that turn a product requirement document (PRD) into a technical design grounded in Clean Code, Clean Architecture and Domain-Driven Design. Each step asks you the decisions that matter, then writes a JSON file that the next step reads.

## The pipeline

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
| 4 | `/step-4-generate [what]` | Asks which deliverables you want, then runs one generator skill per deliverable (see below). |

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

Each file records the hash of the file it was built from, so a later step can tell when an earlier one is out of date. Re-run the earlier step when it warns you.

## Project layout

```
clean-code/
├── README.md
├── .claude/skills/
│   ├── step-1-extract-prd/
│   │   ├── SKILL.md
│   │   ├── output.types.ts            # shape of step-1-product_req_desc.json
│   │   └── examples/                  # sample PRD and its output
│   ├── step-2-architecturize/
│   │   ├── SKILL.md
│   │   ├── output.types.ts            # shape of step-2-architecture.json
│   │   └── examples/                  # walkthrough and sample output
│   ├── step-3-refined-technical-guideline/
│   │   ├── SKILL.md
│   │   ├── output.types.ts            # shape of step-3-implementation-detail.json
│   │   └── examples/                  # walkthrough and sample output
│   ├── step-4-generate/SKILL.md              # step 4: asks, then runs the generators
│   ├── step-4-generate-migrations/SKILL.md   # forked generators, one per deliverable
│   ├── step-4-generate-api-contract/SKILL.md
│   ├── step-4-generate-prototype/SKILL.md
│   ├── step-4-generate-refined-prd/SKILL.md
│   └── step-4-generate-trd/SKILL.md
├── mcp/
│   ├── .mcp.json                      # MCP config: claude --mcp-config mcp/.mcp.json
│   └── cleancode/
│       ├── README.md                      # how to run, use and extend the server
│       ├── server.ts                      # MCP server in TypeScript, no dependencies
│       ├── package.json                   # marks the folder as an ES module
│       ├── Dockerfile, compose.yaml       # runs the server in a container
│       ├── options.json                   # languages, frameworks, libraries, services, storage
│       └── catalog.json                   # scaffold catalog for the search
├── docs/
│   ├── prd.md                         # sample PRD: inventory management
│   └── principles/
│       ├── clean-code.md
│       ├── clean-architecture.md
│       └── domain-driven-design.md
└── .aicontext/                        # worked example: the pipeline's output for docs/prd.md
    ├── step-1-product_req_desc.json
    ├── step-2-architecture.json
    ├── step-3-implementation-detail.json
    └── step-4-deliverables/
        ├── migrations/postgresql/     # DDL up and down, dev seed, README
        ├── api/                       # openapi.yaml, swagger.yaml, Postman collection and environment
        ├── prototype/                 # index.html and one page per screen
        ├── prd-refined.md
        └── trd.md
```

## Worked example

`.aicontext/` holds the full output of all four steps for the sample PRD in `docs/prd.md`, an inventory system with SKUs, several warehouses, stock in and out, transfers and count adjustments. The step 1-3 files are the same as the skills' examples. The step 4 deliverables follow each generator skill's rules and were checked:

| Deliverable | How it was checked |
|---|---|
| Migrations | Applied to PostgreSQL 16: up, down, up again, seed; 11 rules rejected what they should, 4 allowed what they should; two simultaneous issues of the last 10 units: exactly one succeeded |
| API contracts | Every `$ref` resolves; 10 operations in all three formats; 118 OpenAPI and 105 Swagger examples validate against their own schemas; Postman uses only defined variables |
| Prototype | Clicked through in Chrome from `file://`: 30 checks, no console errors, no network requests |
| Refined PRD and TRD | Every requirement, criterion, decision, use case, endpoint and library appears; links resolve |

Building the deliverables surfaced two gaps in the sample design. The first is fixed; the second is left open on purpose, as an example of what step 4 reports:
- A transfer records two movements under one `Idempotency-Key`, so the key is unique together with the movement type (ADR-007).
- No endpoint lists SKUs or locations, although every movement screen needs them. The prototype, PRD and TRD all flag it.

Running the skills in this repository writes to `.aicontext/` and replaces the example.

## Getting started

1. Install Docker Desktop, then build the server image once:
   ```bash
   docker compose -f mcp/cleancode/compose.yaml build
   ```
2. Start Claude Code from this folder with the MCP config: `claude --mcp-config mcp/.mcp.json`. Approve the `cleancode` server if asked, then run `/mcp` to check that it shows 10 tools. To load it without the flag, copy `mcp/.mcp.json` to the project root.
3. Put a PRD in the project, for example `docs/prd.md`, run the three step commands in order, then `/step-4-generate` for any deliverables.

The skills here are project-level, so they load only in this folder. To use them in every project, copy all nine skill folders to `~/.claude/skills/` together, because steps 2 to 4 read the type files in the other skills' folders. The links to `docs/principles/` then need that folder copied too, or the skills continue without it.

## The cleancode MCP server (optional)

Full reference: [mcp/cleancode/README.md](mcp/cleancode/README.md). The skills work without it, falling back to their own suggestions. When it is available, they take frameworks, libraries and scaffolds from it, so the choices come from data you control and can share.

| Tool | Used in | Returns |
|---|---|---|
| `getFrontEndStackOptions` | Step 2 | Frontend frameworks, including full-stack ones such as Next.js, Laravel and Rails |
| `getBackendStackOptions` | Step 2 | Languages that have backend frameworks |
| `getFrameworkOptions(lang?, side?)` | Step 2 | Frameworks as `{name, label, language, side}`, for example the backend frameworks for `javascript` |
| `getStorageOptions` | Step 2 | Databases |
| `getServiceOptions(kind?)` | Step 2 | External managed services, such as Supabase (`backend-platform`) or Contentful (`cms`) |
| `getAvailableScaffoldTags` | Step 2 | Tag vocabulary for recording answers |
| `getAvailableProgrammingLang` | Steps 2 and 3 | Languages that have presets |
| `getAvailableAspects(lang, framework?, service?)` | Step 3 | Aspects with presets, used as a checklist |
| `getSpecificLibraryOptions(lang, aspect, framework?, service?)` | Step 3 | A service's tools first, then the framework's libraries, then the language-wide ones. For example `javascript`, `orm`, `nestjs` returns `typeorm, prisma, drizzle, mikro-orm, sequelize` |
| `getAvailableScaffoldingOptionsForProject(stack)` | Step 3 | Ranked scaffolds with `key`, `description`, `githubPath`, `matched`, `missing` |

**Data files**
- `options.json` has four parts: `storage`; `languages`, each with a label, aliases and libraries that work with any framework; `frameworks`, each with its language, side (`frontend`, `backend` or `fullstack`), aliases and its own libraries; and `services`, each external managed service with its kind and its SDKs and tools per language. Put a library under a framework when it only fits that framework, such as `pinia` under `vue`, and under the language when it fits all of them.
- `catalog.json` lists scaffolds, each with `key`, `description`, `githubPath` and `tags`.

Both files are mounted into the container, so edits apply without a rebuild or restart. Rebuild the image only after changing `server.ts`.

**Running without Docker.** With Node.js 22.18 or later, which runs TypeScript directly, change `mcp/.mcp.json` to run the file instead:

```json
{ "mcpServers": { "cleancode": { "command": "node", "args": ["${CLAUDE_PROJECT_DIR:-.}/mcp/cleancode/server.ts"] } } }
```

Set `SCAFFOLD_CATALOG` to use a shared catalog file instead of `catalog.json`.

## Principles

| Document | Covers | Read by |
|---|---|---|
| [Clean Code](docs/principles/clean-code.md) | 20 concepts: naming, functions, errors, tests, design | Step 3, for conventions |
| [Clean Architecture](docs/principles/clean-architecture.md) | 20 rules: dependencies, layers, boundaries, components | Steps 2 and 3 |
| [Domain-Driven Design](docs/principles/domain-driven-design.md) | 20 concepts: strategic and tactical design | Steps 1 and 2 |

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

## Known gaps

- DDD's strategic concepts (bounded contexts, subdomains, aggregates) are not yet part of the step outputs.
- `githubPath` in `catalog.json` is a placeholder until the scaffold repository exists.
- The JSON outputs are described by TypeScript types but not validated at runtime.
- The step 4 generator skills have not yet run end to end inside Claude Code: the worked example was produced by following their rules. They also do not yet use `services` or `content_model` (for example Supabase access policies in migrations, or Contentful content-model migrations).
