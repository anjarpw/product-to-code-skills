/**
 * `claude -p` commands: two methods per step, each holding its own prompt as plain text.
 * Only these are shared: skill names, file-name helpers, flag presets.
 *
 *   ...ForFirstRoundQuestions                       no answers yet: write the first questions (A file)
 *   ...FinalConclusionOrFollowingQuestionFallback   answers saved: write the final output (C file),
 *                                                   or, if something is still open, the next questions (A file)
 *
 * ui-wizard does the user's part in between: it plays the questions file and saves the answers (B file).
 * There is no separate "complete" command: the second method already has the context to conclude, and the
 * round limit in its prompt forces a conclusion.
 *
 * The business layer (`nextAction` in ./next-action.ts) returns the WizardStep to run; pass it as `next`.
 * Feed the result to `composeClaudeCommandArgs(args, query)` and run it with cwd `../agents`.
 */
import type { SettingValue } from "../claude-command-prompt";
import { resultOf } from "../claude-stream";
import { REQUIREMENT_FILE, STEPS, countAnswers, latestFile, stepFileName, type StepNumber, type SubStep } from "./step-files";
import { isWizardStep, replyInstruction, type WizardStep } from "./wizard-step";

export type ClaudeArgs = {
  /** CLI flags without the leading `--`. `true` is a boolean flag. */
  args: Record<string, SettingValue>;
  query: string;
};

export type CommandOptions = {
  model?: string;
  effort?: "low" | "medium" | "high" | "xhigh" | "max";
  maxBudgetUsd?: number;
};

// ---------------------------------------------------------------------------------------------------------------
// Shared pieces
// ---------------------------------------------------------------------------------------------------------------

/** Stable text for the cached system prompt. Never put file names or counters here. */
const HEADLESS_PROTOCOL = [
  "You run headless inside ui-wizard. Nobody can answer you, so never ask the user anything.",
  "Write only the single file the request names, inside .aicontext/. Never write S*B-* files; ui-wizard owns them.",
  "Do not edit anything outside .aicontext/. Do not commit.",
  "Write the file's JSON itself with the Write tool: only the JSON, no code fences. Never write a script or program to build it; none can be run.",
  "If the files you need are missing or unreadable, write nothing and reply with the error JSON the request names.",
  "Finish with the one line of JSON that the request asks for, and nothing else.",
].join(" ");

const STEP_4_PROTOCOL = [
  "You run headless inside ui-wizard. Nobody can answer you, so never ask the user anything.",
  "Settle anything left open with the recommended default of the skill, and say which defaults you used.",
  "Read from .aicontext/. Write only under .aicontext/. Do not commit.",
  "No program can be run: write every file with the Write tool, and never write a script to build one. Do the skill's checks by reading, and report the checks that need a program as not run.",
  "If the files you need are missing, write nothing and reply {\"error\":\"<reason>\"}.",
  "When done, finish with one line of JSON only: {\"done\":\"<file or folder>\"}.",
].join(" ");

/** Additional flags per step, added as they are. `allowedTools` is added to the default tools. */
const STEP_PRESETS = {
  1: { allowedTools: [], "max-turns": 25, "strict-mcp-config": true, "mcp-config": '{"mcpServers":{}}' },
  2: { allowedTools: ["mcp__cleancode__*"], "max-turns": 40 },
  3: { allowedTools: ["mcp__cleancode__*", "WebSearch", "WebFetch"], "max-turns": 60 },
} as const satisfies Record<StepNumber, Record<string, SettingValue | readonly string[]>>;

/**
 * Flags of an agent turn in step 1 to 3. Order matters: composeClaudeCommandArgs puts the prompt after the
 * flags, and --allowedTools and --mcp-config take several values, so a single-value flag must come last.
 */
function stepArgs(step: StepNumber, options: CommandOptions = {}): Record<string, SettingValue> {
  const preset = STEP_PRESETS[step];
  const tools = ["Read", "Glob", "Grep", "Edit(.aicontext/**)", "Bash(sha256sum *)"];
  return {
    ...preset,
    allowedTools: [...tools, ...preset.allowedTools].join(","),
    "permission-mode": "dontAsk",
    "append-system-prompt": HEADLESS_PROTOCOL,
    "exclude-dynamic-system-prompt-sections": true,
    "no-session-persistence": true,
    model: options.model,
    effort: options.effort,
    "max-budget-usd": options.maxBudgetUsd,
    "output-format": "json",
  };
}

/** Finds an existing file by the naming convention. Throws, so a missing input never starts a paid run. */
function find(step: StepNumber, subStep: SubStep, files: string[]): string {
  const file = latestFile(step, subStep, files);
  if (!file) throw new Error(`No ${subStep} file of step ${step} in .aicontext/.`);
  return file.name;
}

/** All files of one kind in a step, oldest first, as one comma-separated string. */
function all(step: StepNumber, subStep: SubStep, files: string[]): string {
  const pattern = new RegExp(`^S${step}\\d{2}${subStep}-`);
  const names = files.filter((name) => pattern.test(name)).sort();
  if (names.length === 0) throw new Error(`No ${subStep} file of step ${step} in .aicontext/.`);
  return names.join(", ");
}

/** Checks that the caller passed the WizardStep this method is for, and returns its counter. */
function expectStep(next: WizardStep, step: StepNumber, subStep: SubStep): number {
  if (next.step !== step || next.subStep !== subStep) {
    throw new Error(`Expected step ${step} ${subStep}, got step ${next.step} ${next.subStep}.`);
  }
  return next.counter;
}

function requireFile(name: string, files: string[]): string {
  if (!files.includes(name)) throw new Error(`${name} is missing in .aicontext/.`);
  return name;
}

// ---------------------------------------------------------------------------------------------------------------
// Step 1: requirement refinement  (/step-1-req-refinement)
// ---------------------------------------------------------------------------------------------------------------

/** 1A: the PRD is saved, no questions yet. */
export function generateStep1ForFirstRoundQuestions(files: string[], next: WizardStep, options?: CommandOptions): ClaudeArgs {
  const counter = expectStep(next, 1, "A");
  const prd = requireFile(REQUIREMENT_FILE, files);
  const questions = stepFileName(1, counter, "A");
  const query = [
    `/${STEPS[1].skill}`,
    `Phase A, first round. Read the PRD and write the first wizard questions as a JSON array of Question.`,
    `Ask about what the PRD leaves open or ambiguous. Do not ask what it already states.`,
    ``,
    `PRD: .aicontext/${prd}`,
    `Write exactly one file: .aicontext/${questions}`,
    replyInstruction([next]),
  ].join("\n");
  return { args: stepArgs(1, options), query };
}

/** 1B: the user's answers are saved. Ask more, or complete. */
export function generateStep1FinalConclusionOrFollowingQuestionFallback(
  files: string[],
  next: WizardStep,
  maxRounds: number,
  options?: CommandOptions,
): ClaudeArgs {
  const counter = expectStep(next, 1, "C");
  const round = { current: countAnswers(1, files), max: maxRounds };
  const prd = requireFile(REQUIREMENT_FILE, files);
  const questions = all(1, "A", files);
  const answers = all(1, "B", files);
  const moreQuestions = stepFileName(1, counter, "A");
  const output = stepFileName(1, counter, "C");
  const query = [
    `/${STEPS[1].skill}`,
    `The user answered the wizard. Read the PRD, every questions file and every answers file, then decide.`,
    `Ask again only for an INVALID answer, a heavy question (weight 0.8 or more) that is NEED_ELABORATION or UNANSWERED, or a topic the answers opened.`,
    `If any of those applies, write the next questions file. Otherwise write the PRD output (Phase C).`,
    `This is answer round ${round.current} of at most ${round.max}. When the round equals the maximum, you must write the final output and put every unsettled question into openQuestions. Do not ask again.`,
    ``,
    `PRD: .aicontext/${prd}`,
    `Questions: ${questions}`,
    `Answers: ${answers}`,
    `Write exactly one of these files:`,
    `- more questions: .aicontext/${moreQuestions}`,
    `- final output:   .aicontext/${output}`,
    replyInstruction([{ ...next, subStep: "A" }, next]),
  ].join("\n");
  return { args: stepArgs(1, options), query };
}

// ---------------------------------------------------------------------------------------------------------------
// Step 2: architecture  (/step-2-architecture)
// ---------------------------------------------------------------------------------------------------------------

/** 2A: step 1 is done, no stack questions yet. */
export function generateStep2ForFirstRoundQuestions(files: string[], next: WizardStep, options?: CommandOptions): ClaudeArgs {
  const counter = expectStep(next, 2, "A");
  const prd = find(1, "C", files);
  const questions = stepFileName(2, counter, "A");
  const query = [
    `/${STEPS[2].skill}`,
    `Phase A, first round. Read the PRD output and write the first stack and architecture questions as a JSON array of Question.`,
    `Use the cleancode MCP tools for the options. Ask only what the PRD does not settle.`,
    ``,
    `PRD output: .aicontext/${prd}`,
    `Write exactly one file: .aicontext/${questions}`,
    replyInstruction([next]),
  ].join("\n");
  return { args: stepArgs(2, options), query };
}

/** 2B: answers saved. Ask follow-ups on dependent topics, or complete. */
export function generateStep2FinalConclusionOrFollowingQuestionFallback(
  files: string[],
  next: WizardStep,
  maxRounds: number,
  options?: CommandOptions,
): ClaudeArgs {
  const counter = expectStep(next, 2, "C");
  const round = { current: countAnswers(2, files), max: maxRounds };
  const prd = find(1, "C", files);
  const questions = all(2, "A", files);
  const answers = all(2, "B", files);
  const moreQuestions = stepFileName(2, counter, "A");
  const output = stepFileName(2, counter, "C");
  const query = [
    `/${STEPS[2].skill}`,
    `The user answered the stack questions. Read the PRD output, every questions file and every answers file, then decide.`,
    `Ask again for an INVALID answer, a heavy question that is still open, or a dependent topic the answers opened (for example a framework after a language was chosen).`,
    `If any of those applies, write the next questions file. Otherwise write the architecture design (Phase C).`,
    `This is answer round ${round.current} of at most ${round.max}. When the round equals the maximum, you must write the final output and put every unsettled question into openQuestions. Do not ask again.`,
    ``,
    `PRD output: .aicontext/${prd}`,
    `Questions: ${questions}`,
    `Answers: ${answers}`,
    `Write exactly one of these files:`,
    `- more questions: .aicontext/${moreQuestions}`,
    `- final output:   .aicontext/${output}`,
    replyInstruction([{ ...next, subStep: "A" }, next]),
  ].join("\n");
  return { args: stepArgs(2, options), query };
}

// ---------------------------------------------------------------------------------------------------------------
// Step 3: technical guideline  (/step-3-implementation-detail)
// ---------------------------------------------------------------------------------------------------------------

/** 3A: step 2 is done, no guideline questions yet. */
export function generateStep3ForFirstRoundQuestions(files: string[], next: WizardStep, options?: CommandOptions): ClaudeArgs {
  const counter = expectStep(next, 3, "A");
  const prd = find(1, "C", files);
  const design = find(2, "C", files);
  const questions = stepFileName(3, counter, "A");
  const query = [
    `/${STEPS[3].skill}`,
    `Phase A, first round. Read the PRD output and the architecture design, then write the first questions about libraries, aspects and scaffolding as a JSON array of Question.`,
    `Use the cleancode MCP tools for the options. Ask only what the design does not settle.`,
    ``,
    `PRD output: .aicontext/${prd}`,
    `Architecture design: .aicontext/${design}`,
    `Write exactly one file: .aicontext/${questions}`,
    replyInstruction([next]),
  ].join("\n");
  return { args: stepArgs(3, options), query };
}

/** 3B: answers saved. Validate the chosen libraries, then ask more or complete. */
export function generateStep3FinalConclusionOrFollowingQuestionFallback(
  files: string[],
  next: WizardStep,
  maxRounds: number,
  options?: CommandOptions,
): ClaudeArgs {
  const counter = expectStep(next, 3, "C");
  const round = { current: countAnswers(3, files), max: maxRounds };
  const prd = find(1, "C", files);
  const design = find(2, "C", files);
  const questions = all(3, "A", files);
  const answers = all(3, "B", files);
  const moreQuestions = stepFileName(3, counter, "A");
  const output = stepFileName(3, counter, "C");
  const query = [
    `/${STEPS[3].skill}`,
    `The user answered the guideline questions. Read the PRD output, the architecture design, every questions file and every answers file.`,
    `Validate the chosen libraries with the cleancode MCP tools and the web (versions, maintenance, fit with the stack).`,
    `If a choice does not hold up, or an answer is INVALID or a heavy question is still open, write the next questions file.`,
    `Otherwise write the technical guideline (Phase C).`,
    `This is answer round ${round.current} of at most ${round.max}. When the round equals the maximum, you must write the final output and put every unsettled question into openQuestions. Do not ask again.`,
    ``,
    `PRD output: .aicontext/${prd}`,
    `Architecture design: .aicontext/${design}`,
    `Questions: ${questions}`,
    `Answers: ${answers}`,
    `Write exactly one of these files:`,
    `- more questions: .aicontext/${moreQuestions}`,
    `- final output:   .aicontext/${output}`,
    replyInstruction([{ ...next, subStep: "A" }, next]),
  ].join("\n");
  return { args: stepArgs(3, options), query };
}

// ---------------------------------------------------------------------------------------------------------------
// Step 4: deliverables  (/step-4-deliverables, one deliverable per call)
// ---------------------------------------------------------------------------------------------------------------

export type Step4Deliverable = "migrations" | "api-contract" | "prototype" | "refined-prd" | "trd";

export type Step4Choice = {
  deliverable: Step4Deliverable;
  /** migrations only, when the design lists more than one SQL database */
  dialect?: "postgresql" | "mysql" | "sqlite" | "sqlserver";
  /** api-contract only */
  apiFormat?: "openapi" | "swagger" | "postman" | "all";
};

/**
 * Step 4 has no questions loop: the user picks the deliverable (and its options) in ui-wizard, and one call makes it.
 * The step 4 skills write under .aicontext/step-4-deliverables/. The path rule also allows creating new files,
 * which a bare "Edit" did not.
 */
export function generateStep4Command(choice: Step4Choice, files: string[], options: CommandOptions = {}): ClaudeArgs {
  // Each generator reads only what it needs, so the run does not carry the other step files.
  const labels: Record<StepNumber, string> = { 1: "PRD output", 2: "architecture design", 3: "technical guideline" };
  const needed: Record<Step4Deliverable, StepNumber[]> = {
    migrations: [2, 3],
    "api-contract": [2],
    prototype: [2],
    "refined-prd": [1],
    trd: [2, 3],
  };
  const inputLines = needed[choice.deliverable].map((step) => `${labels[step]}: .aicontext/${find(step, "C", files)}`);

  const skillArguments = [choice.deliverable, choice.dialect, choice.apiFormat].filter(Boolean).join(" ");
  const query = [
    `/step-4-deliverables ${skillArguments}`,
    `Generate this one deliverable. Everything is chosen in the arguments above; use the skill's recommended default for anything still open.`,
    `If you were given more than one input file, check the hash chain between them first and stop with the error reply if it is broken.`,
    `Reply with only this JSON on one line: {"done":"<file or folder you wrote>"}, or {"error":"<reason>"} if you wrote nothing.`,
    ``,
    ...inputLines,
  ].join("\n");

  const args: Record<string, SettingValue> = {
    allowedTools: [
      "Read", "Glob", "Grep", "Edit(.aicontext/**)", "Bash(sha256sum *)",
      "Skill(step-4-deliverables-migrations)", "Skill(step-4-deliverables-api-contract)", "Skill(step-4-deliverables-prototype)",
      "Skill(step-4-deliverables-refined-prd)", "Skill(step-4-deliverables-trd)",
    ].join(","),
    "strict-mcp-config": true,
    "mcp-config": '{"mcpServers":{}}',
    "permission-mode": "dontAsk",
    "max-turns": 60,
    "append-system-prompt": STEP_4_PROTOCOL,
    "exclude-dynamic-system-prompt-sections": true,
    "no-session-persistence": true,
    model: options.model,
    effort: options.effort,
    "max-budget-usd": options.maxBudgetUsd,
    "output-format": "json",
  };
  return { args, query };
}

// ---------------------------------------------------------------------------------------------------------------
// Step 5: development plan  (/step-5-dev-plan)
// ---------------------------------------------------------------------------------------------------------------

/** One call writes the whole plan. Needs the results of steps 1 to 3. */
export function generateStep5Command(files: string[], options: CommandOptions = {}): ClaudeArgs {
  const inputs = ([1, 2, 3] as const).map((step) => `.aicontext/${find(step, "C", files)}`);
  const query = [
    `/step-5-dev-plan all`,
    `Write the whole development plan. Use the skill's recommended default for anything still open.`,
    `Check the hash chain between the input files first and stop with the error reply if it is broken.`,
    `Reply with only this JSON on one line: {"done":"<folder you wrote>"}, or {"error":"<reason>"} if you wrote nothing.`,
    ``,
    `Inputs: ${inputs.join(", ")}`,
  ].join("\n");

  const args: Record<string, SettingValue> = {
    allowedTools: ["Read", "Glob", "Grep", "Edit(.aicontext/**)", "Bash(sha256sum *)"].join(","),
    "strict-mcp-config": true,
    "mcp-config": '{"mcpServers":{}}',
    "permission-mode": "dontAsk",
    "max-turns": 200,
    "append-system-prompt": STEP_4_PROTOCOL,
    "exclude-dynamic-system-prompt-sections": true,
    "no-session-persistence": true,
    model: options.model,
    effort: options.effort,
    "max-budget-usd": options.maxBudgetUsd,
    "output-format": "json",
  };
  return { args, query };
}

// ---------------------------------------------------------------------------------------------------------------
// Reading the reply
// ---------------------------------------------------------------------------------------------------------------

export type AgentReply =
  /** Steps 1 to 3: the file the agent says it wrote. */
  | { kind: "wrote"; wizardStep: WizardStep }
  /** Step 4: the file or folder the agent says it made. */
  | { kind: "done"; path: string }
  | { kind: "error"; reason: string }
  | { kind: "unknown"; text: string };

/**
 * Reads the agent's one-line JSON reply from `--output-format json` (its `result` field, or the closing `result` event of `stream-json`).
 * Treat it as a claim: confirm that the file named by `wizardStep` now exists in `.aicontext/`.
 */
export function parseAgentReply(stdout: string): AgentReply {
  let text = (resultOf(stdout) ?? stdout).trim();
  try {
    const outer = JSON.parse(text) as { result?: unknown };
    if (typeof outer.result === "string") text = outer.result.trim();
  } catch {
    // plain text: use as is
  }
  const line = text.split("\n").findLast((l) => l.trim().startsWith("{"))?.trim();
  if (!line) return { kind: "unknown", text };
  try {
    const reply: unknown = JSON.parse(line);
    if (isWizardStep(reply)) return { kind: "wrote", wizardStep: { step: reply.step, subStep: reply.subStep, counter: reply.counter } };
    const r = reply as { error?: unknown; done?: unknown };
    if (typeof r.error === "string") return { kind: "error", reason: r.error };
    if (typeof r.done === "string") return { kind: "done", path: r.done };
  } catch {
    // fall through
  }
  return { kind: "unknown", text };
}
