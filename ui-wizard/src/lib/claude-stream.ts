/**
 * Reads the output of `claude -p --output-format stream-json --verbose`: one JSON event per line.
 * Used to tell the user what the agent is doing while it runs.
 */

export type Progress = {
  /** What the agent did last, in a few words. */
  activity?: string;
  toolCalls: number;
  turns: number;
};

export const NO_PROGRESS: Progress = { toolCalls: 0, turns: 0 };

type Block = { type?: string; name?: string; input?: Record<string, unknown> };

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
    default: return name.startsWith("mcp__") ? `Asking the ${name.split("__")[1]} server` : `Using ${name}`;
  }
}

/** Applies one output line to the progress. Lines that are not events are ignored. */
export function applyLine(progress: Progress, line: string): Progress {
  let event: { type?: string; message?: { content?: Block[] } };
  try {
    event = JSON.parse(line);
  } catch {
    return progress;
  }
  if (event.type !== "assistant") return progress;

  const blocks = Array.isArray(event.message?.content) ? event.message.content : [];
  const tools = blocks.filter((block) => block.type === "tool_use");
  const last = tools.at(-1);
  return {
    turns: progress.turns + 1,
    toolCalls: progress.toolCalls + tools.length,
    activity: last ? describeTool(last) : progress.activity ?? "Thinking",
  };
}

/** The `result` text of the closing event, or null when the output has none. */
export function resultOf(stdout: string): string | null {
  for (const line of stdout.split("\n").reverse()) {
    if (!line.startsWith('{"type":"result"')) continue;
    try {
      const { result } = JSON.parse(line) as { result?: unknown };
      return typeof result === "string" ? result : null;
    } catch {
      return null;
    }
  }
  return null;
}
