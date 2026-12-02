import "server-only";
import { spawn, type ChildProcess } from "node:child_process";
import { readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { composeClaudeCommandArgs } from "./claude-command-prompt";
import { applyLine, NO_PROGRESS, tokensOf, type Progress } from "./claude-stream";
import { parseAgentReply, type ClaudeArgs } from "./step-commands/commands";
import type { Job } from "./step-commands/workspace-status";

const TIMEOUT_MS = 30 * 60 * 1000;

// Kept on globalThis so that a code reload in development does not forget a running job.
const store = globalThis as typeof globalThis & { claudeJobs?: Map<string, Job>; claudeProcesses?: Map<string, ChildProcess> };
const jobs = (store.claudeJobs ??= new Map<string, Job>());
/** The running `claude` process of each workspace, so that it can be stopped. */
const processes = (store.claudeProcesses ??= new Map<string, ChildProcess>());

/** The folder whose files a run writes, in the workspace. */
const OUTPUT_FOLDER = ".aicontext";
const META_SUFFIX = ".meta.json";

/** The modification time of every file under a folder, by path; meta files left out. Never throws. */
function filesIn(folder: string, found = new Map<string, number>()): Map<string, number> {
  try {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      const full = path.join(folder, entry.name);
      if (entry.isDirectory()) filesIn(full, found);
      else if (entry.isFile() && !entry.name.endsWith(META_SUFFIX)) found.set(full, statSync(full).mtimeMs);
    }
  } catch {
    // a folder that does not exist has no files
  }
  return found;
}

/** Writes `<file>.meta.json` next to each file the run made or changed since `before`. */
function writeMeta(rootDirectory: string, before: Map<string, number>, meta: unknown) {
  const text = JSON.stringify(meta, null, 2) + "\n";
  for (const [file, mtime] of filesIn(path.join(rootDirectory, OUTPUT_FOLDER))) {
    if (before.get(file) === mtime) continue;
    try {
      writeFileSync(file + META_SUFFIX, text);
    } catch (error) {
      console.error(error);
    }
  }
}

/** How a file was made: the run, what it used, and how long it took. */
function summaryOf(job: Job, endedAt: number) {
  return {
    label: job.label,
    state: job.state,
    message: job.message,
    startedAt: job.startedAt ? new Date(job.startedAt).toISOString() : undefined,
    endedAt: new Date(endedAt).toISOString(),
    durationSeconds: job.startedAt ? Math.round((endedAt - job.startedAt) / 1000) : undefined,
    model: job.model,
    requestedModel: job.requested?.model ?? null,
    effort: job.requested?.effort ?? null,
    mcpServers: job.mcpServers ?? [],
    tools: job.tools ?? [],
    totalTokens: job.tokens?.total ?? 0,
    tokens: job.tokens,
    costUsd: job.costUsd,
    toolCalls: job.toolCalls,
    turns: job.turns,
  };
}

const keyOf =(rootDirectory: string) => path.resolve(/*turbopackIgnore: true*/ rootDirectory);

export function jobOf(rootDirectory: string): Job | null {
  return jobs.get(keyOf(rootDirectory)) ?? null;
}

type JobRequest = {
  rootDirectory: string;
  label: string;
  claude: ClaudeArgs;
  /**
   * True when the run produced what it was started for; otherwise false, or the reason as text.
   * The agent's own reply is only a claim.
   */
  verify: () => Promise<boolean | string>;
  /** The program and its leading arguments. */
  command?: string[];
};

/** Why the run failed, from the agent's reply or what the program printed. */
function failureReason(stdout: string, stderr: string): string {
  const reply = parseAgentReply(stdout);
  if (reply.kind === "error") return reply.reason;
  const text = reply.kind === "unknown" ? reply.text : "";
  return (stderr.trim() || text || "The expected file was not written.").slice(-500);
}

/**
 * Starts `claude -p` in the workspace and returns at once. One run per workspace at a time.
 * Returns false when one is already running.
 */
export function startJob({ rootDirectory, label, claude, verify, command = ["claude"] }: JobRequest): boolean {
  const key = keyOf(rootDirectory);
  if (jobs.get(key)?.state === "running") return false;
  const startedAt = Date.now();
  let progress: Progress = NO_PROGRESS;
  const requested = {
    model: typeof claude.args.model === "string" ? claude.args.model : null,
    effort: typeof claude.args.effort === "string" ? claude.args.effort : null,
  };
  const running = (progress: Progress): Job => ({
    label,
    state: "running",
    startedAt,
    model: progress.model,
    requested,
    tokens: tokensOf(progress),
    costUsd: progress.costUsd,
    activity: progress.activity,
    recent: progress.recent,
    toolCalls: progress.toolCalls,
    turns: progress.turns,
    tools: progress.tools,
    mcpServers: progress.mcpServers,
  });
  jobs.set(key, running(NO_PROGRESS));
  const before = filesIn(path.join(key, OUTPUT_FOLDER));
  /** Every line Claude printed, with when it came: the stream-json event, or the raw text when a line is not JSON. */
  const logs: { at: string; event?: unknown; text?: string; stderr?: string }[] = [];
  const log = (line: string) => {
    if (!line.trim()) return;
    const at = new Date().toISOString();
    try {
      logs.push({ at, event: JSON.parse(line) });
    } catch {
      logs.push({ at, text: line });
    }
  };
  const metaOf = (job: Job) => ({ ...summaryOf(job, Date.now()), command: fullCommand, query: claude.query, logs });

  // A finished job keeps what it reported, so that the page can show what the run used.
  const finish = (state: Job["state"], message?: string) => {
    processes.delete(key);
    const job: Job = { ...running(progress), state, message };
    jobs.set(key, job);
    writeMeta(key, before, metaOf(job));
  };

  // The prompt goes in as one argument, without quotes: no shell reads it.
  // The event stream, one line per step, lets the page show what the agent is doing.
  const flags = composeClaudeCommandArgs({ ...claude.args, "output-format": "stream-json", verbose: true }, "").slice(0, -1);
  const [program, ...leading] = command;
  const fullCommand = [...command, ...flags];
  const child = spawn(program, [...leading, ...flags, claude.query], {
    cwd: key,
    stdio: ["ignore", "pipe", "pipe"],
    timeout: TIMEOUT_MS,
  });

  let stdout = "";
  let stderr = "";
  let pending = "";
  child.stdout.setEncoding("utf8").on("data", (chunk: string) => {
    stdout += chunk;
    const lines = (pending + chunk).split("\n");
    pending = lines.pop() ?? "";
    for (const line of lines) {
      log(line);
      progress = applyLine(progress, line);
    }
    if (jobs.get(key)?.state === "running") jobs.set(key, running(progress));
  });
  child.stderr.setEncoding("utf8").on("data", (chunk: string) => {
    stderr += chunk;
    if (chunk.trim()) logs.push({ at: new Date().toISOString(), stderr: chunk });
  });
  child.on("error", (error) => finish("failed", `Could not start ${program}: ${error.message}`));
  processes.set(key, child);
  child.on("close", async (code) => {
    // The last line may have come without a line break.
    log(pending);
    progress = applyLine(progress, pending);
    processes.delete(key);
    const current = jobs.get(key);
    if (current?.state === "stopped") {
      const job: Job = { ...running(progress), state: "stopped", message: current.message };
      writeMeta(key, before, metaOf(job));
    }
    if (current?.state !== "running") return; // already reported by "error", or stopped
    try {
      const verified = code === 0 && (await verify());
      if (verified === true) finish("done");
      else finish("failed", verified || failureReason(stdout, stderr));
    } catch (error) {
      console.error(error);
      finish("failed", "Could not check the result.");
    }
  });

  return true;
}

/**
 * Stops the run of a workspace, with every process it started (tools, MCP servers). Files it wrote so far stay.
 * Returns false when nothing is running.
 */
export function stopJob(rootDirectory: string): boolean {
  const key = keyOf(rootDirectory);
  const job = jobs.get(key);
  const child = processes.get(key);
  if (job?.state !== "running" || !child) return false;

  jobs.set(key, { ...job, state: "stopped", message: "Stopped before it finished. Files it wrote so far are kept." });
  processes.delete(key);
  if (process.platform === "win32" && child.pid) {
    // On Windows a kill reaches only the one process; taskkill /T ends its children too.
    spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" }).on("error", () => child.kill());
  } else {
    child.kill("SIGTERM");
  }
  return true;
}
