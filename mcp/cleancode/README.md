# cleancode MCP server

An MCP server that gives the clean-code skills their preset choices: languages, frameworks, libraries per language and framework, external managed services, databases and scaffolds. It has no dependencies, serves HTTP or stdio, and is written in TypeScript that Node.js runs directly.

[Back to the project overview](../../README.md)

## Contents
- [Files](#files)
- [Run it](#run-it)
- [Tools](#tools)
- [Data files](#data-files)
- [Extend the presets](#extend-the-presets)
- [Test it by hand](#test-it-by-hand)
- [How it works](#how-it-works)
- [Troubleshooting](#troubleshooting)

## Files

```
mcp/
├── .mcp.json            # MCP config: from vibe_coding/, claude --mcp-config ../mcp/.mcp.json
└── cleancode/
    ├── README.md        # this file
    ├── server.ts        # the server: protocol, tool table, search
    ├── options.json     # languages, frameworks, libraries, services, storage
    ├── catalog.json     # scaffolds for the search: key, description, tags
    ├── scaffolds/       # one YAML folder tree per scaffold: <key>.yaml
    ├── package.json     # "type": "module"; Node.js 22.18 or later
    ├── Dockerfile       # optional, stdio: node:24-alpine, non-root user
    ├── compose.yaml     # mounts options.json, catalog.json and scaffolds/ read-only
    └── .dockerignore    # sends only the files the image needs
```

## Run it

### Over HTTP (default)

Start the server yourself, in its own terminal, and leave it running. It needs Node.js 22.6 or later:

```bash
cd mcp/cleancode
npm start
```

It listens on `http://127.0.0.1:3333/mcp`, on this machine only. `mcp/.mcp.json` points Claude Code there:

```json
{
  "mcpServers": {
    "cleancode": { "type": "http", "url": "http://127.0.0.1:3333/mcp" }
  }
}
```

- To use another port, set `MCP_PORT` before starting and change the URL to match.
- Edits to `options.json`, `catalog.json` and `scaffolds/` apply on the next tool call. Restart after changing `server.ts`.

### Over stdio (optional)

Without `--http` the server speaks stdio, and Claude Code starts it itself. Replace the `cleancode` entry with one of these:

```json
{ "command": "node", "args": ["--experimental-strip-types", "${CLAUDE_PROJECT_DIR:-.}/../mcp/cleancode/server.ts"] }
```

```json
{ "command": "docker", "args": ["compose", "-f", "${CLAUDE_PROJECT_DIR:-.}/../mcp/cleancode/compose.yaml", "run", "--rm", "-T", "cleancode"] }
```

For Docker, build the image first, and again after every change to `server.ts`:

```bash
docker compose -f mcp/cleancode/compose.yaml build
```

### Check it in Claude Code

With the server running, start Claude Code in `vibe_coding/` with `claude --mcp-config ../mcp/.mcp.json`, and approve the `cleancode` server if asked. Then run `/mcp`: it should show the server as connected with 11 tools.

## Tools

Every tool returns its result as JSON text, except `getScaffoldStructure`, which returns YAML text. Input errors come back as a tool result with `isError: true` and a message, so Claude can correct the call.

Names, labels and aliases are matched without regard to case: `"NestJS"`, `"nest"` and `"nestjs"` all find the same framework, and `"typescript"` or `"node"` find `javascript`.

### Choosing a stack (step 2)

| Tool | Parameters | Returns |
|---|---|---|
| `getFrontEndStackOptions` | none | Labels of frontend and full-stack frameworks: `["React", "Vue", "Angular", "Next.js", "Laravel", "Ruby on Rails"]` |
| `getBackendStackOptions` | none | Labels of languages that have a backend or full-stack framework: `["NodeJS", "Golang", "C#", "PHP", "Ruby"]` |
| `getFrameworkOptions` | `programmingLang?`, `side?` (`"frontend"` or `"backend"`) | `[{name, label, language, side}]`. Full-stack frameworks match both sides |
| `getStorageOptions` | none | `["PostgreSQL", "MySQL", "MongoDB", "SQLite"]` |
| `getServiceOptions` | `kind?` | External managed services as `[{name, label, kind, provides, languages}]`. Kinds: `backend-platform`, `cms`, `auth`, `payments`, `email`, `search`, `storage`, `analytics`, `other` |
| `getAvailableScaffoldTags` | none | Every tag used in `catalog.json`, so recorded answers use words the search knows |

### Choosing libraries (step 3)

| Tool | Parameters | Returns |
|---|---|---|
| `getAvailableProgrammingLang` | none | Language keys: `["javascript", "golang", "csharp", "php", "ruby"]` |
| `getAvailableAspects` | `programmingLang`, `framework?`, `service?` | Aspects that have presets, such as `orm`, `state-management` or a service's `sdk` |
| `getSpecificLibraryOptions` | `programmingLang`, `aspect`, `framework?`, `service?` | Library names: the service's tools first, then the framework's own, then the language-wide ones, without duplicates. `[]` when there is no preset |

Examples:

| Call | Result |
|---|---|
| `getSpecificLibraryOptions("javascript", "orm")` | `["prisma", "drizzle", "typeorm", "sequelize"]` |
| `getSpecificLibraryOptions("javascript", "orm", "nestjs")` | `["typeorm", "prisma", "drizzle", "mikro-orm", "sequelize"]` |
| `getSpecificLibraryOptions("javascript", "state-management", "react")` | `["zustand", "redux-toolkit", "jotai"]` |
| `getSpecificLibraryOptions("javascript", "state-management", "vue")` | `["pinia"]` |
| `getSpecificLibraryOptions("javascript", "state-management")` | `[]`: state management is per framework, so pass one |
| `getSpecificLibraryOptions("golang", "orm", "laravel")` | Error: `Framework "Laravel" is PHP, not Golang` |
| `getSpecificLibraryOptions("javascript", "sdk", service: "supabase")` | `["@supabase/supabase-js", "@supabase/ssr"]` |
| `getSpecificLibraryOptions("javascript", "migrations", service: "contentful")` | `["contentful-migration", "contentful-cli"]` |

### Finding a scaffold (step 3)

| Tool | Parameters | Returns |
|---|---|---|
| `getAvailableScaffoldingOptionsForProject` | `stack` (array of terms, any order), `limit?` (1-20, default 5) | `[{key, description, score, matched, missing}]`, best first; `[]` when nothing fits |
| `getScaffoldStructure` | `key` | The scaffold's folder tree from `scaffolds/<key>.yaml`, as YAML text. Only keys in `catalog.json` are accepted |

```json
getAvailableScaffoldingOptionsForProject({ "stack": ["ReactJS", "NextJS", "Typescript", "FullStack", "Monorepo"], "limit": 2 })

[{
  "key": "MonorepoNextJS-threeLayer",
  "description": "One Next.js app provides both the pages and the API endpoints, ...",
  "score": 1,
  "matched": ["react", "nextjs", "typescript", "fullstack", "monorepo"],
  "missing": []
}, {
  "key": "Monorepo-ReactVite-NestJS-CleanArchitecture",
  "description": "npm workspaces monorepo with a React single-page app built with Vite, ...",
  "score": 0.8,
  "matched": ["react", "typescript", "fullstack", "monorepo"],
  "missing": ["nextjs"]
}]
```

`missing` lists the terms the scaffold does not cover, which step 3 handles itself. See [how the score works](#scaffold-search). Step 3 then reads the chosen tree with `getScaffoldStructure("MonorepoNextJS-threeLayer")`.

The catalog has 12 scaffolds. Each one follows the onion architecture and groups code by business domain (`domain_1`, `domain_2`). Each one names the folder that holds the business logic, keeps external vendors behind contracts (interfaces), and defines the app's own model types or classes:

| Key | For |
|---|---|
| `MonorepoNextJS-threeLayer` | One Next.js app for pages and API; services and repositories behind interfaces |
| `Monorepo-ReactVite-NestJS-CleanArchitecture` | React with Vite plus a NestJS API in Clean Architecture layers, with a shared package |
| `NextJS-Supabase-Ports` | Next.js on Supabase, with a service layer, the SDK behind contracts and row-level security in migrations |
| `NextJS-Contentful-ContentSite` | Content site with a service layer and Contentful behind CMS-neutral contracts |
| `ReactVite-SPA-FeatureFolders` | Frontend-only React single-page app, organized by feature |
| `Vue-Vite-SPA-FeatureFolders` | Frontend-only Vue single-page app with Pinia, organized by feature |
| `Express-API-threeLayer` | Backend-only Express API: routes, services, repositories |
| `Fastify-ModularMonolith-DDD` | Backend-only modular monolith with bounded contexts, domain events and an outbox |
| `Go-Gin-CleanArchitecture` | Backend-only Go service with `cmd/` and `internal/` in Clean Architecture layers |
| `ASPNetCore-CleanArchitecture` | Backend-only .NET solution with one project per layer |
| `Laravel-DomainModules` | Laravel with business code in domain modules |
| `Rails-ServiceObjects` | Rails with service objects, query objects and policies |

## Data files

The data files are read on every tool call.

### options.json

```json
{
  "storage": ["PostgreSQL", "MySQL", "MongoDB", "SQLite"],
  "languages": {
    "javascript": {
      "label": "NodeJS",
      "aliases": ["typescript", "ts", "js", "node", "nodejs"],
      "libraries": { "orm": ["prisma", "drizzle", "typeorm", "sequelize"], "validation": ["zod", "valibot"] }
    }
  },
  "frameworks": {
    "react": {
      "label": "React",
      "language": "javascript",
      "side": "frontend",
      "aliases": ["reactjs", "react.js"],
      "libraries": { "state-management": ["zustand", "redux-toolkit", "jotai"] }
    }
  }
}
```

| Field | Meaning |
|---|---|
| `storage` | Database labels for step 2 |
| `languages.<key>` | A language. The key is what tools return and accept, such as `javascript` |
| `languages.<key>.label` | Shown in step 2, such as `NodeJS` |
| `languages.<key>.aliases` | Other names that find this language, in lowercase |
| `languages.<key>.libraries` | `aspect -> library names` that work with any framework in this language |
| `frameworks.<key>.language` | The language key it belongs to |
| `frameworks.<key>.side` | `frontend`, `backend` or `fullstack` |
| `frameworks.<key>.libraries` | `aspect -> library names` that only fit this framework |
| `services.<key>.kind` | One of the service kinds listed under `getServiceOptions` |
| `services.<key>.provides` | What it offers, such as `postgresql` or `content-delivery-api` |
| `services.<key>.libraries` | `language -> aspect -> SDKs and tools`. Service aspects are usually `sdk`, `type-generation`, `local-development`, `migrations` and `testing` |

A service entry, for example:

```json
"services": {
  "supabase": {
    "label": "Supabase",
    "kind": "backend-platform",
    "aliases": ["supabase.com"],
    "provides": ["postgresql", "auth", "storage", "realtime", "edge-functions", "auto-generated-rest-api"],
    "libraries": {
      "javascript": { "sdk": ["@supabase/supabase-js", "@supabase/ssr"], "type-generation": ["supabase CLI: supabase gen types"] }
    }
  }
}
```

Tools that are not packages, such as a CLI command, are written as plain descriptions. Community SDKs are marked "(community)".

Order matters: list the library you would recommend first. Step 3 still checks every choice with a web search, so these are candidates, not decisions.

### catalog.json

```json
{
  "aliases": { "reactjs": "react", "next.js": "nextjs", "fe": "frontend" },
  "scaffolds": [
    {
      "key": "MonorepoNextJS-threeLayer",
      "description": "One Next.js app provides both the pages and the API ...",
      "tags": ["react", "nextjs", "typescript", "fullstack", "monorepo", "three-layer"]
    }
  ]
}
```

| Field | Meaning |
|---|---|
| `aliases` | Search terms mapped to a tag, in lowercase |
| `scaffolds[].key` | Unique name, recorded in `step-3-implementation-detail.json` |
| `scaffolds[].description` | Shown to the user when choosing; also searched |
| `scaffolds[].tags` | Lowercase kebab-case terms the scaffold covers |

Each entry needs a tree file at `scaffolds/<key>.yaml`. To use a shared catalog, set the `SCAFFOLD_CATALOG` environment variable to its path; the server then reads the tree files from a `scaffolds/` folder next to that catalog.

### scaffolds/&lt;key&gt;.yaml

A scaffold is supplementary. It adds layers, contracts and wiring on top of what the framework generates, and never replaces the framework's own files.

```yaml
# Scaffold: Express-API-threeLayer
base: npm init with TypeScript and Express
notes:
  - Business logic lives only in each domain's services folder.
  - Only infrastructure folders import the ORM or the database driver.
tree:
  src/:
    domains/:
      domain_1/:
        models/<entity>.ts: The domain's own type for one entity
        contracts/:
          _: Interfaces only
          <entity>.repository.ts: Repository contract
        services/<entity>.service.ts: Business rules and authorization
        infrastructure/sql/<entity>.repository.ts: Database implementation
      domain_2/: Same layers as domain_1
    container.ts: Composition root
  migrations/: Database migrations
```

| Key | Meaning |
|---|---|
| `base` | How the framework's own files are generated, for example `nest new` |
| `notes` | Rules the tree follows, such as which folder may import the ORM |
| `tree` | The folders and files to add |

Inside `tree`:
- A key ending in `/` is a folder. Its value is either a description or a map of what it contains.
- Any other key is a file, and its value is a description.
- `_` is a folder's own description, used when the folder also lists contents.
- A key may hold several path segments, such as `sql/<entity>.repository.ts`.
- `domain_1` and `domain_2` stand for business domains. Step 3 renames them after the design and adds more when needed.
- Placeholders in angle brackets, such as `<entity>` or `<feature>`, stand for names that step 3 takes from the design.

YAML traps to avoid:
- Quote names that start with `@`, `*`, `&`, `!`, `[` or `{`, such as `"@types/"`.
- Don't put `: ` (colon and space) inside a description or a note. YAML reads it as a key, so rephrase or quote the text.
- Indent with two spaces. A wrong indent silently moves a file into another folder.

## Extend the presets

**A library.** Add it under the framework when it only fits that framework, such as `pinia` under `vue`. Add it under the language when it fits every framework, such as `zod` under `javascript`.

**A new aspect.** Use a new key, such as `file-upload` or `job-queue`, under a language or framework. It appears in `getAvailableAspects` at once. Use lowercase kebab-case, and reuse an existing aspect name when one fits.

**A framework.** Add an entry under `frameworks` with its `language`, `side`, `label`, `aliases` and `libraries`. It then appears in `getFrameworkOptions`, and in `getFrontEndStackOptions` if its side is `frontend` or `fullstack`.

**A language.** Add an entry under `languages`, and at least one framework for it. A language appears in `getBackendStackOptions` only once it has a backend or full-stack framework.

**An external managed service.** Add an entry under `services` with its `kind`, `provides` and, per language, its SDKs and tools. It then appears in `getServiceOptions` and adds its aspects when a skill passes `service`.

**A scaffold.** Add an entry to `catalog.json`, and its tree as `scaffolds/<key>.yaml`, in the format above. Mark the service layer, put every external vendor behind a contract, and give the app its own model types, mapped at the edges. Reuse tags from `getAvailableScaffoldTags` where they fit, so step 2's recorded answers find it.

After editing, check the JSON is valid, for example with `node -e "JSON.parse(require('fs').readFileSync('mcp/cleancode/options.json','utf8'))"`.

## Test it by hand

In stdio mode, the server reads one JSON-RPC message per line on stdin and writes one per line on stdout. You can talk to it without Claude Code:

```bash
cd mcp/cleancode
printf '%s\n' \
  '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18"}}' \
  '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"getSpecificLibraryOptions","arguments":{"programmingLang":"javascript","aspect":"state-management","framework":"react"}}}' \
  | node --experimental-strip-types server.ts
```

Output:

```json
{"jsonrpc":"2.0","id":1,"result":{"protocolVersion":"2025-06-18","capabilities":{"tools":{}},"serverInfo":{"name":"cleancode","version":"2.2.0"}}}
{"jsonrpc":"2.0","id":2,"result":{"content":[{"type":"text","text":"[\"zustand\",\"redux-toolkit\",\"jotai\"]"}]}}
```

In Docker, pipe the same lines into `docker compose -f compose.yaml run --rm -T cleancode`. Use `"method":"tools/list"` to see every tool with its input schema.

## How it works

### Protocol
- JSON-RPC 2.0. Over HTTP (`--http`), each `POST /mcp` gets one JSON response, with no sessions or server-sent events; requests with a non-local `Host` or `Origin` are rejected. Over stdio, messages are newline-delimited and stdout carries only protocol messages.
- Supported methods: `initialize`, `ping`, `tools/list`, `tools/call`. Notifications get no reply.
- Protocol versions `2025-11-25`, `2025-06-18`, `2025-03-26` and `2024-11-05`. The server answers with the version the client asks for, or the newest one.

### Library lookup
`getSpecificLibraryOptions` resolves the language, framework and service through their keys, labels and aliases, and checks that the framework belongs to the language. It then merges three lists for the aspect, in this order, without duplicates: the service's tools for that language, the framework's libraries, and the language's libraries.

### Scaffold search
Every term is lowercased and mapped through the catalog's `aliases`. For each scaffold:

```
score = (terms matching a tag + 0.5 × terms found only in the key or description) / number of terms
```

Scaffolds with a score above 0 are returned, highest first. This is keyword matching. The ranking sits in one function, `searchScaffolds` in `server.ts`, so a retrieval backend can replace it without changing the tool's input or output.

### TypeScript without a build
Node.js 22.18 and later run `.ts` files by stripping the types. That only works for TypeScript syntax that can be erased, so `server.ts` uses no `enum`, `namespace` or constructor parameter properties. To type-check it:

```bash
npx -p typescript -p @types/node tsc --noEmit --strict --erasableSyntaxOnly \
  --target es2022 --lib es2024 --module nodenext --types node server.ts
```

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `/mcp` shows the server as failed | The server is not running, or the port differs from the URL | Run `npm start` in `mcp/cleancode`, then reconnect in `/mcp` |
| `EADDRINUSE` on start | Another process uses port 3333 | Stop it, or set `MCP_PORT` and change the URL |
| `/mcp` does not list `cleancode` | Claude Code was started without the config | From `vibe_coding/`, start it with `claude --mcp-config ../mcp/.mcp.json`, or copy that file into `vibe_coding/` |
| `/mcp` shows "pending approval" | The config was copied into `vibe_coding/`, and project servers need approval once | Approve it in `/mcp`, or reset with `claude mcp reset-project-choices` |
| `Unknown file extension ".ts"` or `SyntaxError` on a type annotation | Node.js older than 22.18, run without the flag | Add `--experimental-strip-types` (22.6 or later), or upgrade Node.js |
| A tool returns `Unknown programmingLang`, `framework` or `service` | The name is not a key, label or alias | Check `getAvailableProgrammingLang`, `getFrameworkOptions` or `getServiceOptions`, or add an alias |
| Edits to `options.json` do not show | The file is invalid JSON, so every call fails | Validate the file; the tool's error message says what failed to parse |
| The compose file is not found (stdio with Docker) | Claude Code was started outside `vibe_coding/`, so `../mcp/` points elsewhere | Start Claude Code in `vibe_coding/` |
