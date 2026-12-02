import "server-only";
import { spawn, type ChildProcess } from "node:child_process";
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

const keyOf = (rootDirectory: string) => path.resolve(/*turbopackIgnore: true*/ rootDirectory);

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

  // A finished job keeps what it reported, so that the page can show what the run used.
  const finish = (state: Job["state"], message?: string) => {
    processes.delete(key);
    jobs.set(key, { ...running(progress), state, message });
  };

  // The prompt goes in as one argument, without quotes: no shell reads it.
  // The event stream, one line per step, lets the page show what the agent is doing.
  const flags = composeClaudeCommandArgs({ ...claude.args, "output-format": "stream-json", verbose: true }, "").slice(0, -1);
  const [program, ...leading] = command;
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
    for (const line of lines) progress = applyLine(progress, line);
    if (jobs.get(key)?.state === "running") jobs.set(key, running(progress));
  });
  child.stderr.setEncoding("utf8").on("data", (chunk: string) => (stderr += chunk));
  child.on("error", (error) => finish("failed", `Could not start ${program}: ${error.message}`));
  processes.set(key, child);
  child.on("close", async (code) => {
    // The last line may have come without a line break.
    progress = applyLine(progress, pending);
    processes.delete(key);
    if (jobs.get(key)?.state !== "running") return; // already reported by "error", or stopped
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
