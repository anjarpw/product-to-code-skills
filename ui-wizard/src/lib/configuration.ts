import raw from "@/configuration.json";
import type { SettingValue } from "./claude-command-prompt";

/** How one agent run is set up. Present on every substep and deliverable that runs `claude -p`. */
export type RunConfig = {
  label: string;
  actor: "agent" | "user";
  description: string;
  /** The skills the run takes, the first one being the one it is started with. */
  skills: string[];
  /** Recommended model, or null to leave it to the Claude CLI. */
  model?: string | null;
  effort?: "low" | "medium" | "high" | "xhigh" | "max" | null;
  maxBudgetUsd?: number | null;
  /** Added to `common.allowedTools`. */
  allowedTools?: string[];
  /** CLI flags without the leading `--`. */
  flags?: Record<string, SettingValue>;
  /** Steps whose results the run reads. */
  needs?: number[];
};

export type StepConfig = {
  title: string;
  /** The goal of the step, shown to the user. */
  description: string;
  /** The skill whose SKILL.md the "See the skill" link opens, or null when the step has no skill. */
  skillLink: string | null;
  substeps?: Record<string, RunConfig>;
  /** Step 4 only: each deliverable is a run of its own. */
  deliverables?: Record<string, RunConfig & { requiredForStep5: boolean }>;
};

type Configuration = {
  common: { allowedTools: string[]; flags: Record<string, SettingValue>; protocols: { wizard: string; generator: string } };
  messages: { redo: string };
  steps: Record<string, StepConfig>;
};

export const configuration = raw as unknown as Configuration;

export const stepConfig = (step: number | "setup"): StepConfig => configuration.steps[String(step)];

/** The run settings of one substep of a step, such as `("2", "A")`. */
export function substepConfig(step: number, subStep: string): RunConfig {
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
  overrides: { model?: string; effort?: string; maxBudgetUsd?: number } = {},
): Record<string, SettingValue> {
  return {
    ...run.flags,
    allowedTools: [...configuration.common.allowedTools, ...(run.allowedTools ?? [])].join(","),
    ...configuration.common.flags,
    "append-system-prompt": configuration.common.protocols[protocol],
    model: overrides.model ?? run.model,
    effort: overrides.effort ?? run.effort,
    "max-budget-usd": overrides.maxBudgetUsd ?? run.maxBudgetUsd,
  };
}
