/**
 * Reads the output of `claude -p --output-format stream-json --verbose`: one JSON event per line.
 * Used to tell the user what the agent is doing while it runs.
 *
 * The events seen, in order: `system` (init, then `thinking_tokens` while it thinks), `assistant` (one line per
 * content block: thinking, text or tool_use, all sharing one `message.id`), `user` (tool results), and at the end `result`.
 */

/** Tokens as Claude counts them. */
export type TokenUsage = { input: number; output: number; cacheRead: number; cacheWrite: number };

export type Progress = {
  /** The model Claude says it runs, from its `init` event and its replies. */
  model?: string;
  /** The tools the run may use, from its `init` event. */
  tools?: string[];
  /** Each MCP server of the run and whether it connected, from its `init` event. */
  mcpServers?: { name: string; status: string }[];
  /** The latest usage of each reply, by message id: a reply's lines repeat its usage, growing as it streams. */
  byMessage: Record<string, TokenUsage>;
  /** The exact totals from the closing `result` event, once it has come. */
  final?: TokenUsage;
  costUsd?: number;
  /** What the agent does right now, in a few words. */
  activity?: string;
  /** The latest distinct activities, oldest first. */
  recent: string[];
  toolCalls: number;
  /** Replies of the model so far. */
  turns: number;
  /** The reply the last line belonged to, so that its other lines are not counted again. */
  lastMessageId?: string;
};

export const NO_PROGRESS: Progress = { toolCalls: 0, turns: 0, recent: [], byMessage: {} };

const count = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : 0);

function usageOf(raw: unknown): TokenUsage | null {
  if (typeof raw !== "object" || raw === null) return null;
  const usage = raw as Record<string, unknown>;
  return {
    input: count(usage.input_tokens),
    output: count(usage.output_tokens),
    cacheRead: count(usage.cache_read_input_tokens),
    cacheWrite: count(usage.cache_creation_input_tokens),
  };
}

/** The tokens used so far: the exact totals once the run has ended, otherwise the sum of the replies seen. */
export function tokensOf(progress: Progress): TokenUsage & { total: number; isFinal: boolean } {
  const parts = progress.final ? [progress.final] : Object.values(progress.byMessage);
  const sum = (key: keyof TokenUsage) => parts.reduce((total, part) => total + part[key], 0);
  const usage = { input: sum("input"), output: sum("output"), cacheRead: sum("cacheRead"), cacheWrite: sum("cacheWrite") };
  return { ...usage, total: usage.input + usage.output + usage.cacheRead + usage.cacheWrite, isFinal: !!progress.final };
}

const MAX_RECENT = 6;

type Block = { type?: string; name?: string; input?: Record<string, unknown> };
type Event = {
  type?: string;
  subtype?: string;
  model?: string;
  estimated_tokens?: number;
  tools?: unknown;
  mcp_servers?: unknown;
  usage?: unknown;
  total_cost_usd?: number;
  message?: { id?: string; model?: string; usage?: unknown; content?: Block[] };
};

const text = (value: unknown) => (typeof value === "string" ? value : "");
const short = (value: string, max = 80) => (value.length > max ? `...${value.slice(-(max - 3))}` : value);

/** A short description of one tool call, such as "Writing .aicontext/step-4-deliverables/trd.md". */
function describeTool({ name = "tool", input = {} }: Block): string {
  const path = short(text(input.file_path) || text(input.path));
  switch (name) {
    case "Read": return `Reading ${path}`;
    case "Write": return `Writing ${path}`;
    case "Edit": return `Editing ${path}`;
    case "Glob": return `Searching files: ${short(text(input.pattern))}`;
    case "Grep": return `Searching for: ${short(text(input.pattern))}`;
    case "Skill": return `Running skill ${text(input.skill)}`;
    case "Bash": return `Running: ${short(text(input.command))}`;
    case "WebSearch": return `Searching the web: ${short(text(input.query))}`;
    case "WebFetch": return `Reading a web page: ${short(text(input.url))}`;
    default: return name.startsWith("mcp__") ? `Asking the ${name.split("__")[1]} server` : `Using ${name}`;
  }
}

/** Sets the current activity, and adds it to the recent ones unless it only repeats the last. */
function doing(progress: Progress, activity: string, counts: Partial<Progress> = {}): Progress {
  const last = progress.recent.at(-1);
  const recent = last === activity ? progress.recent : [...progress.recent, activity].slice(-MAX_RECENT);
  return { ...progress, ...counts, activity, recent };
}

/** Applies one output line to the progress. Lines that are not events are ignored. */
export function applyLine(progress: Progress, line: string): Progress {
  let event: Event;
  try {
    event = JSON.parse(line);
  } catch {
    return progress;
  }

  if (event.type === "system") {
    if (event.subtype === "init") {
      const tools = Array.isArray(event.tools) ? event.tools.filter((tool): tool is string => typeof tool === "string") : progress.tools;
      const mcpServers = Array.isArray(event.mcp_servers)
        ? event.mcp_servers.map((server: { name?: unknown; status?: unknown }) => ({ name: text(server?.name), status: text(server?.status) || "unknown" }))
        : progress.mcpServers;
      return doing({ ...progress, model: event.model ?? progress.model, tools, mcpServers }, "Starting Claude");
    }
    // Updated many times while it thinks: it replaces the activity, and counts once in the recent ones.
    if (event.subtype === "thinking_tokens") {
      const thinking = `Thinking${event.estimated_tokens ? ` (about ${event.estimated_tokens} tokens)` : ""}`;
      return progress.recent.at(-1)?.startsWith("Thinking") ? { ...progress, activity: thinking, recent: [...progress.recent.slice(0, -1), thinking] } : doing(progress, thinking);
    }
    return progress;
  }

  if (event.type === "result") {
    const final = usageOf(event.usage);
    return { ...progress, final: final ?? progress.final, costUsd: typeof event.total_cost_usd === "number" ? event.total_cost_usd : progress.costUsd };
  }

  if (event.type !== "assistant") return progress;

  const blocks = Array.isArray(event.message?.content) ? event.message.content : [];
  const id = event.message?.id;
  const usage = usageOf(event.message?.usage);
  let next: Progress = {
    ...progress,
    model: event.message?.model ?? progress.model,
    byMessage: id && usage ? { ...progress.byMessage, [id]: usage } : progress.byMessage,
    turns: id && id === progress.lastMessageId ? progress.turns : progress.turns + 1,
    lastMessageId: id,
  };

  for (const block of blocks) {
    if (block.type === "tool_use") next = doing(next, describeTool(block), { toolCalls: next.toolCalls + 1 });
    else if (block.type === "text") next = doing(next, "Writing a reply");
    else if (block.type === "thinking" && !next.recent.at(-1)?.startsWith("Thinking")) next = doing(next, "Thinking");
  }
  return next;
}

/** The `result` text of the closing event, or null when the output has none. The event's other keys come in any order. */
export function resultOf(stdout: string): string | null {
  for (const line of stdout.split("\n").reverse()) {
    if (!line.includes('"type":"result"')) continue;
    try {
      const event = JSON.parse(line) as { type?: string; result?: unknown };
      if (event.type === "result") return typeof event.result === "string" ? event.result : null;
    } catch {
      // not a whole line: keep looking
    }
  }
  return null;
}
