import raw from "@/configuration.json";
import type { SettingValue } from "./claude-command-prompt";

/** How one agent run is set up. Present on every substep and deliverable that runs `claude -p`. */
export type RunConfig = {
  label: string;
  actor: "agent" | "user";
  description: string;
  /**
   * The one SKILL.md the action starts from; it may refer to other skills. Null when no skill takes part.
   * The description above is shown to the user before the action, with a link to this skill.
   */
  skill: string | null;
  /** Recommended model, or null to leave it to the Claude CLI. */
  model?: string | null;
  effort?: "low" | "medium" | "high" | "xhigh" | "max" | null;
  maxBudgetUsd?: number | null;
  /** Added to `common.allowedTools`. */
  allowedTools?: string[];
  /**
   * Web search and fetch: true or false is the recommendation, and the user can switch it in ui-wizard.
   * Missing or null: the run never gets the web, and no switch is shown.
   */
  web?: boolean | null;
  /**
   * The cleancode MCP server (`common.mcpServers`): true or false is the recommendation, and the user can switch it
   * in ui-wizard. Missing or null: the run never gets it, and no switch is shown.
   */
  mcp?: boolean | null;
  /** CLI flags without the leading `--`. */
  flags?: Record<string, SettingValue>;
  /** Steps whose results the run reads. */
  needs?: number[];
};

export type StepConfig = {
  title: string;
  /** What the page says about the step when it is locked, in progress or complete. */
  narration?: { locked?: string; inProgress?: string; complete?: string };
  /** Step 4 only: what the checklist of deliverables is for. Every other text is on the action it belongs to. */
  intro?: string;
  substeps?: Record<string, RunConfig>;
  /** Step 4 only: each deliverable is a run of its own. */
  deliverables?: Record<string, RunConfig & { requiredForStep5: boolean }>;
};

type Option = { value: string; label: string; hint?: string };

type Configuration = {
  choices: { models: Option[]; efforts: Option[] };
  common: { allowedTools: string[]; mcpServers: Record<string, unknown>; flags: Record<string, SettingValue>; protocols: { wizard: string; generator: string } };
  messages: { redo: string };
  steps: Record<string, StepConfig>;
};

export const configuration = raw as unknown as Configuration;

/** What the user picks before a run. An empty string means "leave it to the Claude CLI". */
export type RunChoice = { model?: string; effort?: string; web?: boolean; mcp?: boolean };

/** The built-in tools every run loads (`--tools`). Anything else, such as Agent or TodoWrite, is never loaded. */
export const BASE_TOOLS = ["Read", "Glob", "Grep", "Edit", "Write", "Bash", "Skill"];
export const WEB_TOOLS = ["WebSearch", "WebFetch"];

/** Whether a run gets the web: the user's switch if the run offers one, else never. */
export const webOn = (run: RunConfig, web?: boolean | null): boolean => run.web != null && (web ?? run.web);

/** Whether a run gets the cleancode MCP server: the user's switch if the run offers one, else never. */
export const mcpOn = (run: RunConfig, mcp?: boolean | null): boolean => run.mcp != null && (mcp ?? run.mcp);

const isOneOf = (options: Option[], value: unknown): value is string => typeof value === "string" && options.some((option) => option.value === value);

/**
 * A choice from the browser, checked against the options in the configuration: it ends up on a command line,
 * so anything else is dropped. A missing or unknown value is left out, which keeps the recommendation.
 */
export function cleanChoice(choice: RunChoice | undefined): { model?: string | null; effort?: string | null; web?: boolean; mcp?: boolean } {
  const clean: { model?: string | null; effort?: string | null; web?: boolean; mcp?: boolean } = {};
  if (typeof choice?.web === "boolean") clean.web = choice.web;
  if (typeof choice?.mcp === "boolean") clean.mcp = choice.mcp;
  if (isOneOf(configuration.choices.models, choice?.model)) clean.model = choice.model || null;
  if (isOneOf(configuration.choices.efforts, choice?.effort)) clean.effort = choice.effort || null;
  return clean;
}

export const stepConfig = (step: number | "setup"): StepConfig => configuration.steps[String(step)];

/** The run settings of one substep of a step, such as `("2", "A")`. */
export function substepConfig(step: number | "setup", subStep: string): RunConfig {
  const config = stepConfig(step).substeps?.[subStep];
  if (!config) throw new Error(`The configuration has no substep ${subStep} for step ${step}.`);
  return config;
}

export function deliverableConfig(key: string) {
  const config = stepConfig(4).deliverables?.[key];
  if (!config) throw new Error(`The configuration has no deliverable ${key}.`);
  return config;
}

/**
 * The flags of one run: its tools, its own flags, then the common ones. A value from the caller wins over the
 * recommendation in the configuration. Order matters: the prompt follows the flags, and `--allowedTools` and
 * `--mcp-config` take several values, so a single-value flag must come last.
 */
export function runFlags(
  run: RunConfig,
  protocol: "wizard" | "generator",
  overrides: { model?: string | null; effort?: string | null; maxBudgetUsd?: number | null; web?: boolean | null; mcp?: boolean | null } = {},
): Record<string, SettingValue> {
  const web = webOn(run, overrides.web) ? WEB_TOOLS : [];
  const mcp = mcpOn(run, overrides.mcp);
  const mcpTools = mcp ? Object.keys(configuration.common.mcpServers).map((name) => `mcp__${name}__*`) : [];
  return {
    ...run.flags,
    // Keeps the position of the run's own (empty) mcp-config, so the order of the flags stays the same.
    ...(mcp && { "mcp-config": JSON.stringify({ mcpServers: configuration.common.mcpServers }) }),
    // Only these built-in tools are loaded, so the others cost no tokens; allowedTools grants permission among them.
    tools: [...BASE_TOOLS, ...web].join(","),
    allowedTools: [...configuration.common.allowedTools, ...(run.allowedTools ?? []), ...web, ...mcpTools].join(","),
    ...configuration.common.flags,
    "append-system-prompt": configuration.common.protocols[protocol],
    // A value from the caller wins, also null (no flag); only a missing one falls back to the recommendation.
    model: overrides.model !== undefined ? overrides.model : run.model,
    effort: overrides.effort !== undefined ? overrides.effort : run.effort,
    "max-budget-usd": overrides.maxBudgetUsd !== undefined ? overrides.maxBudgetUsd : run.maxBudgetUsd,
  };
}
