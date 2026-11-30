#!/usr/bin/env node
// cleancode MCP server: presets for languages, frameworks, libraries, external managed services and scaffolds.
// Minimal MCP server (JSON-RPC 2.0), no dependencies.
// `--http` serves Streamable HTTP on 127.0.0.1; without it, newline-delimited stdio.
// Runs directly with Node.js 22.18+ (type stripping), so only erasable TypeScript syntax is used:
// no enums, namespaces or constructor parameter properties.
// In stdio mode stdout carries protocol messages only; log to stderr.
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import type { IncomingMessage, ServerResponse } from "node:http";
import { pathToFileURL } from "node:url";
import { createInterface } from "node:readline";

// ---------- data shapes ----------

type Side = "frontend" | "backend" | "fullstack";
/** aspect -> library names */
type LibraryMap = Record<string, string[]>;

interface Language {
  label: string;
  aliases: string[];
  /** Libraries that work with any framework in this language */
  libraries: LibraryMap;
}

interface Framework {
  label: string;
  language: string;
  side: Side;
  aliases: string[];
  /** Libraries specific to this framework, offered before the language-wide ones */
  libraries: LibraryMap;
}

const SERVICE_KINDS = ["backend-platform", "cms", "auth", "payments", "email", "search", "storage", "analytics", "other"];

interface Service {
  label: string;
  /** One of SERVICE_KINDS */
  kind: string;
  aliases: string[];
  /** What the service offers, for example ["postgresql", "auth"] */
  provides: string[];
  /** language -> aspect -> SDKs and tools */
  libraries: Record<string, LibraryMap>;
}

interface Options {
  storage: string[];
  languages: Record<string, Language>;
  frameworks: Record<string, Framework>;
  services: Record<string, Service>;
}

interface Scaffold {
  key: string;
  description: string;
  tags?: string[];
}

interface Catalog {
  aliases?: Record<string, string>;
  scaffolds?: Scaffold[];
}

interface ScaffoldMatch {
  key: string;
  description: string;
  score: number;
  matched: string[];
  missing: string[];
}

type Args = Record<string, unknown>;
type JsonSchema = Record<string, unknown>;

interface Tool {
  description: string;
  inputSchema: JsonSchema;
  run: (args: Args) => unknown;
}

type Id = string | number | null;

interface Request {
  jsonrpc?: "2.0";
  id?: Id;
  method?: string;
  params?: { protocolVersion?: string; name?: string; arguments?: Args };
}

const PROTOCOLS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];

// ---------- data files ----------
// Read on every call, so edits apply without a restart.
// SCAFFOLD_CATALOG may point to another catalog file, for example a shared one.
// Each scaffold's tree is a YAML file in a scaffolds/ folder next to the catalog: scaffolds/<key>.yaml.

const readJson = <T>(path: string | URL): T => JSON.parse(readFileSync(path, "utf8")) as T;
const loadOptions = (): Options => readJson<Options>(new URL("./options.json", import.meta.url));
const catalogPath = (): string | URL => process.env.SCAFFOLD_CATALOG || new URL("./catalog.json", import.meta.url);
const loadCatalog = (): Catalog => readJson<Catalog>(catalogPath());

// ---------- languages, frameworks, libraries ----------

function requireString(value: unknown, name: string): string {
  if (typeof value !== "string" || !value.trim()) throw new Error(`${name} must be a non-empty string`);
  return value;
}

/** Find a key by its own name, its label or one of its aliases, case-insensitively. */
function resolveKey<T extends { label: string; aliases: string[] }>(table: Record<string, T>, input: unknown, name: string): string {
  const wanted = requireString(input, name).trim().toLowerCase();
  for (const [key, entry] of Object.entries(table)) {
    if (key === wanted || entry.label.toLowerCase() === wanted || entry.aliases.includes(wanted)) return key;
  }
  throw new Error(`Unknown ${name} "${String(input)}". Available: ${Object.keys(table).join(", ")}`);
}

const resolveLanguage = (d: Options, input: unknown): string => resolveKey(d.languages, input, "programmingLang");

/** The framework, checked against the language when both are given. */
function resolveFramework(d: Options, input: unknown, language?: string): string {
  const key = resolveKey(d.frameworks, input, "framework");
  const fw = d.frameworks[key];
  if (language !== undefined && fw.language !== language) {
    throw new Error(`Framework "${fw.label}" is ${d.languages[fw.language]?.label ?? fw.language}, not ${d.languages[language].label}`);
  }
  return key;
}

const matchesSide = (fw: Framework, side: string): boolean => fw.side === side || fw.side === "fullstack";

const resolveService = (d: Options, input: unknown): string => resolveKey(d.services ?? {}, input, "service");

/** Service tools first, then framework-specific libraries, then the language-wide ones, without duplicates. */
function librariesFor(d: Options, language: string, framework?: string, service?: string): LibraryMap {
  const merged: LibraryMap = {};
  const sources = [
    service ? (d.services[service].libraries[language] ?? {}) : {},
    framework ? d.frameworks[framework].libraries : {},
    d.languages[language].libraries,
  ];
  for (const source of sources) {
    for (const [aspect, names] of Object.entries(source)) {
      merged[aspect] = [...new Set([...(merged[aspect] ?? []), ...names])];
    }
  }
  return merged;
}

// ---------- scaffold search ----------
// Keyword ranking for now. Replace searchScaffolds with a retrieval backend later;
// the tool's input and output stay the same.

const normalizeTerm = (aliases: Record<string, string>, value: string): string => {
  const key = value.trim().toLowerCase();
  return Object.hasOwn(aliases, key) ? aliases[key] : key.replace(/[^a-z0-9#+.-]+/g, "-");
};

function searchScaffolds(terms: unknown, limit: number): ScaffoldMatch[] {
  if (!Array.isArray(terms) || terms.length === 0 || terms.some((t) => typeof t !== "string" || !t.trim())) {
    throw new Error("stack must be a non-empty array of non-empty strings");
  }
  const { aliases = {}, scaffolds = [] } = loadCatalog();
  const wanted = [...new Set((terms as string[]).map((t) => normalizeTerm(aliases, t)))];

  return scaffolds
    .map((s): ScaffoldMatch => {
      const tags = new Set((s.tags ?? []).map((t) => normalizeTerm(aliases, t)));
      const text = `${s.key} ${s.description}`.toLowerCase();
      const matched = wanted.filter((t) => tags.has(t));
      const mentioned = wanted.filter((t) => !tags.has(t) && text.includes(t));
      const score = (matched.length + 0.5 * mentioned.length) / wanted.length;
      const missing = wanted.filter((t) => !matched.includes(t) && !mentioned.includes(t));
      return { key: s.key, description: s.description, score: Math.round(score * 100) / 100, matched, missing };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.key.localeCompare(b.key))
    .slice(0, limit);
}

/** The scaffold's YAML tree, returned as text. Only catalog keys are accepted, so the key cannot name another file. */
function readScaffoldTree(key: unknown): string {
  const wanted = requireString(key, "key").trim();
  const { scaffolds = [] } = loadCatalog();
  const scaffold = scaffolds.find((s) => s.key === wanted);
  if (!scaffold) throw new Error(`Unknown scaffold "${wanted}". Available: ${scaffolds.map((s) => s.key).join(", ")}`);
  const base = catalogPath();
  const catalogUrl = base instanceof URL ? base : pathToFileURL(base);
  try {
    return readFileSync(new URL(`scaffolds/${encodeURIComponent(scaffold.key)}.yaml`, catalogUrl), "utf8");
  } catch {
    throw new Error(`Scaffold "${scaffold.key}" has no tree file at scaffolds/${scaffold.key}.yaml`);
  }
}

// ---------- tool table ----------

const str = (description: string): JsonSchema => ({ type: "string", description });
const tool = (
  description: string,
  run: (args: Args) => unknown,
  properties: Record<string, JsonSchema> = {},
  required: string[] = [],
): Tool => ({
  description,
  inputSchema: { type: "object", properties, required, additionalProperties: false },
  run,
});

const TOOLS: Record<string, Tool> = {
  getFrontEndStackOptions: tool(
    "List frontend frameworks, including full-stack ones such as Next.js or Laravel.",
    () => {
      const d = loadOptions();
      return Object.values(d.frameworks).filter((fw) => matchesSide(fw, "frontend")).map((fw) => fw.label);
    },
  ),
  getBackendStackOptions: tool(
    "List languages that have backend frameworks. Follow up with getFrameworkOptions(programmingLang, \"backend\").",
    () => {
      const d = loadOptions();
      const used = new Set(Object.values(d.frameworks).filter((fw) => matchesSide(fw, "backend")).map((fw) => fw.language));
      return Object.entries(d.languages).filter(([key]) => used.has(key)).map(([, lang]) => lang.label);
    },
  ),
  getStorageOptions: tool("List preset storage engines.", () => loadOptions().storage),
  getAvailableProgrammingLang: tool(
    "List programming languages that have presets.",
    () => Object.keys(loadOptions().languages),
  ),
  getFrameworkOptions: tool(
    "List frameworks as {name, label, language, side}, optionally for one language and one side. Full-stack frameworks match both sides.",
    ({ programmingLang, side }) => {
      const d = loadOptions();
      const language = programmingLang === undefined ? undefined : resolveLanguage(d, programmingLang);
      if (side !== undefined && side !== "frontend" && side !== "backend") throw new Error('side must be "frontend" or "backend"');
      return Object.entries(d.frameworks)
        .filter(([, fw]) => (language === undefined || fw.language === language) && (side === undefined || matchesSide(fw, side)))
        .map(([name, fw]) => ({ name, label: fw.label, language: fw.language, side: fw.side }));
    },
    { programmingLang: str("Optional, for example javascript or golang"), side: str('Optional: "frontend" or "backend"') },
  ),
  getServiceOptions: tool(
    `List external managed services as {name, label, kind, provides, languages}, optionally of one kind: ${SERVICE_KINDS.join(", ")}.`,
    ({ kind }) => {
      const d = loadOptions();
      if (kind !== undefined && !SERVICE_KINDS.includes(String(kind))) throw new Error(`kind must be one of: ${SERVICE_KINDS.join(", ")}`);
      return Object.entries(d.services ?? {})
        .filter(([, s]) => kind === undefined || s.kind === kind)
        .map(([name, s]) => ({ name, label: s.label, kind: s.kind, provides: s.provides, languages: Object.keys(s.libraries) }));
    },
    { kind: str("Optional, for example cms or backend-platform") },
  ),
  getAvailableAspects: tool(
    "List library aspects (orm, validation, state-management, sdk, ...) for a language, optionally narrowed to one framework and one service.",
    ({ programmingLang, framework, service }) => {
      const d = loadOptions();
      const language = resolveLanguage(d, programmingLang);
      const fw = framework === undefined ? undefined : resolveFramework(d, framework, language);
      const svc = service === undefined ? undefined : resolveService(d, service);
      return Object.keys(librariesFor(d, language, fw, svc));
    },
    {
      programmingLang: str("For example javascript or golang"),
      framework: str("Optional, for example react or nestjs"),
      service: str("Optional, for example supabase or contentful"),
    },
    ["programmingLang"],
  ),
  getSpecificLibraryOptions: tool(
    "List preset libraries for a language and an aspect. A service's tools come first, then the framework's own libraries, then the language-wide ones. Empty list means no preset.",
    ({ programmingLang, aspect, framework, service }) => {
      const d = loadOptions();
      const language = resolveLanguage(d, programmingLang);
      const fw = framework === undefined ? undefined : resolveFramework(d, framework, language);
      const svc = service === undefined ? undefined : resolveService(d, service);
      const key = requireString(aspect, "aspect").trim().toLowerCase();
      return librariesFor(d, language, fw, svc)[key] ?? [];
    },
    {
      programmingLang: str("For example javascript, golang, csharp"),
      aspect: str("For example orm, state-management or sdk"),
      framework: str("Optional, for example react, nestjs or laravel"),
      service: str("Optional, for example supabase or contentful"),
    },
    ["programmingLang", "aspect"],
  ),
  getAvailableScaffoldTags: tool(
    "List the tags used in the scaffold catalog, so recorded answers use words the search knows.",
    () => {
      const { aliases = {}, scaffolds = [] } = loadCatalog();
      return [...new Set(scaffolds.flatMap((s) => (s.tags ?? []).map((t) => normalizeTerm(aliases, t))))].sort();
    },
  ),
  getAvailableScaffoldingOptionsForProject: tool(
    "Search the scaffold catalog with any terms that describe the project, in any order, for example [\"ReactJS\", \"NextJS\", \"Typescript\", \"FullStack\", \"Monorepo\"]. Returns ranked {key, description, score, matched, missing}; empty when nothing fits. Read a result's tree with getScaffoldStructure.",
    ({ stack, limit = 5 }) => {
      if (!Number.isInteger(limit) || (limit as number) < 1 || (limit as number) > 20) {
        throw new Error("limit must be an integer from 1 to 20");
      }
      return searchScaffolds(stack, limit as number);
    },
    {
      stack: { type: "array", items: { type: "string" }, minItems: 1, description: "Framework, language, scope, repo layout, architecture style, storage, ORM ..." },
      limit: { type: "integer", minimum: 1, maximum: 20, description: "Maximum results, default 5" },
    },
    ["stack"],
  ),
  getScaffoldStructure: tool(
    "Return a scaffold's supplementary folder tree as YAML text: base (how the framework generates its own files), notes (rules the tree follows) and tree. Keys ending in \"/\" are folders, other keys are files, and \"_\" is a folder's own description. Placeholders such as <entity> are expanded from the design.",
    ({ key }) => readScaffoldTree(key),
    { key: str("A key from getAvailableScaffoldingOptionsForProject, for example MonorepoNextJS-threeLayer") },
    ["key"],
  ),
};

// ---------- protocol ----------

type Reply = Record<string, unknown>;

const reply = (message: Reply): Reply => ({ jsonrpc: "2.0", ...message });
const fail = (id: Id, code: number, message: string): Reply => reply({ id, error: { code, message } });
const errorText = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** The response for one message, or undefined for notifications, which need no reply. */
function handle({ id, method, params = {} }: Request): Reply | undefined {
  if (id === undefined) return;

  if (method === "initialize") {
    const wanted = params.protocolVersion;
    return reply({
      id,
      result: {
        protocolVersion: wanted && PROTOCOLS.includes(wanted) ? wanted : PROTOCOLS[0],
        capabilities: { tools: {} },
        serverInfo: { name: "cleancode", version: "2.2.0" },
      },
    });
  }
  if (method === "ping") return reply({ id, result: {} });
  if (method === "tools/list") {
    const tools = Object.entries(TOOLS).map(([name, { description, inputSchema }]) => ({ name, description, inputSchema }));
    return reply({ id, result: { tools } });
  }
  if (method === "tools/call") {
    const name = params.name ?? "";
    if (!Object.hasOwn(TOOLS, name)) return fail(id, -32602, `Unknown tool: ${name}`);
    try {
      const value = TOOLS[name].run(params.arguments ?? {});
      return reply({ id, result: { content: [{ type: "text", text: typeof value === "string" ? value : JSON.stringify(value) }] } });
    } catch (error) {
      return reply({ id, result: { content: [{ type: "text", text: errorText(error) }], isError: true } });
    }
  }
  return fail(id, -32601, `Method not found: ${method}`);
}

/** Parse one JSON-RPC message and answer it. */
function respond(text: string): Reply | undefined {
  let message: unknown;
  try {
    message = JSON.parse(text);
  } catch {
    return fail(null, -32700, "Parse error");
  }
  if (message && typeof message === "object") return handle(message as Request);
}

// ---------- transports ----------

function serveStdio(): void {
  createInterface({ input: process.stdin }).on("line", (line: string) => {
    if (!line.trim()) return;
    const response = respond(line);
    if (response) process.stdout.write(JSON.stringify(response) + "\n");
  });
}

const MAX_BODY = 1024 * 1024;
const LOCAL_HOST = /^(localhost|127\.0\.0\.1)(:\d+)?$/;
const LOCAL_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

/** Streamable HTTP without sessions or server-sent events: each POST gets one JSON answer. */
async function serveRequest(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const end = (status: number, headers: Record<string, string> = {}): void => void res.writeHead(status, headers).end();

  // Reject other hosts and web origins, so a web page cannot reach the server through DNS rebinding.
  const { host = "", origin } = req.headers;
  if (!LOCAL_HOST.test(host) || (origin !== undefined && !LOCAL_ORIGIN.test(origin))) return end(403);
  if (req.url !== "/mcp") return end(404);
  if (req.method !== "POST") return end(405, { Allow: "POST" });

  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += (chunk as Buffer).length;
    if (size > MAX_BODY) return end(413);
    chunks.push(chunk as Buffer);
  }
  const response = respond(Buffer.concat(chunks).toString("utf8"));
  if (!response) return end(202);
  res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(response));
}

function serveHttp(port: number): void {
  createServer((req, res) => {
    serveRequest(req, res).catch((error: unknown) => {
      console.error(errorText(error));
      res.destroy();
    });
  }).listen(port, "127.0.0.1", () => console.error(`cleancode MCP server: http://127.0.0.1:${port}/mcp`));
}

if (process.argv.includes("--http")) serveHttp(Number(process.env.MCP_PORT) || 3333);
else serveStdio();
