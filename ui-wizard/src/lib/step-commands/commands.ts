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
import { deliverableConfig, mcpOn, runFlags, substepConfig, webOn } from "../configuration";
import { PLAN_FILE, STORY_CONTEXT_FILE, type StoryStatus } from "./dev-plan";
import { REQUIREMENT_FILE, countAnswers, filesOfStep, latestFile, stepFileName, type StepNumber, type SubStep } from "./step-files";
import { isWizardStep, replyInstruction, type WizardStep } from "./wizard-step";

export type ClaudeArgs = {
  /** CLI flags without the leading `--`. `true` is a boolean flag. */
  args: Record<string, SettingValue>;
  query: string;
};

export type CommandOptions = {
  /** Null means no flag. A missing value keeps the recommendation of the configuration. */
  model?: string | null;
  effort?: string | null;
  maxBudgetUsd?: number | null;
  /** Web search and fetch, for a run whose configuration offers them. Missing keeps the recommendation. */
  web?: boolean;
  /** The cleancode MCP server, for a run whose configuration offers it. Missing keeps the recommendation. */
  mcp?: boolean;
};

// ---------------------------------------------------------------------------------------------------------------
// Shared pieces
// ---------------------------------------------------------------------------------------------------------------

/**
 * Flags of an agent turn in step 1 to 3, from configuration.json (`steps.<n>.substeps.<A|C>`).
 * A is the first round of questions; C concludes or asks more.
 */
/** The prompt line about the cleancode MCP server, only when the run has it. */
function cleancodeLine(step: StepNumber, subStep: "A" | "C", options: CommandOptions = {}, line: string): string[] {
  return mcpOn(substepConfig(step, subStep), options.mcp) ? [line] : [];
}

function stepArgs(step: StepNumber, subStep: "A" | "C", options: CommandOptions = {}): Record<string, SettingValue> {
  return runFlags(substepConfig(step, subStep), "wizard", options);
}

/** Finds an existing file by the naming convention. Throws, so a missing input never starts a paid run. */
function find(step: StepNumber, subStep: SubStep, files: string[]): string {
  const file = latestFile(step, subStep, files);
  if (!file) throw new Error(`No ${subStep} file of step ${step} in .aicontext/.`);
  return file.name;
}

/** All files of one kind in a step, oldest first, as one comma-separated string. */
function all(step: StepNumber, subStep: SubStep, files: string[]): string {
  const names = filesOfStep(step, files).filter((file) => file.subStep === subStep).map((file) => `.aicontext/${file.name}`);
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
    `/${substepConfig(1, "A").skill}`,
    `Phase A, first round. Read the PRD and write the first wizard questions as a JSON array of Question.`,
    `Ask about what the PRD leaves open or ambiguous. Do not ask what it already states.`,
    ``,
    `PRD: .aicontext/${prd}`,
    `Write exactly one file: .aicontext/${questions}`,
    replyInstruction([next]),
  ].join("\n");
  return { args: stepArgs(1, "A", options), query };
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
    `/${substepConfig(1, "C").skill}`,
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
  return { args: stepArgs(1, "C", options), query };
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
    `/${substepConfig(2, "A").skill}`,
    `Phase A, first round. Read the PRD output and write the first stack and architecture questions as a JSON array of Question.`,
    ...cleancodeLine(2, "A", options, `Take the options from the cleancode MCP tools.`),
    `Ask only what the PRD does not settle.`,
    ``,
    `PRD output: .aicontext/${prd}`,
    `Write exactly one file: .aicontext/${questions}`,
    replyInstruction([next]),
  ].join("\n");
  return { args: stepArgs(2, "A", options), query };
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
    `/${substepConfig(2, "C").skill}`,
    `The user answered the stack questions. Read the PRD output, every questions file and every answers file, then decide.`,
    ...cleancodeLine(2, "C", options, `Check the choices against the cleancode MCP tools.`),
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
  return { args: stepArgs(2, "C", options), query };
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
    `/${substepConfig(3, "A").skill}`,
    `Phase A, first round. Read the PRD output and the architecture design, then write the first questions about libraries, aspects and scaffolding as a JSON array of Question.`,
    ...cleancodeLine(3, "A", options, `Take the options from the cleancode MCP tools.`),
    webOn(substepConfig(3, "A"), options?.web)
      ? `Check the options on the web when you are unsure of them. Ask only what the design does not settle.`
      : `Do not use the web. Ask only what the design does not settle.`,
    ``,
    `PRD output: .aicontext/${prd}`,
    `Architecture design: .aicontext/${design}`,
    `Write exactly one file: .aicontext/${questions}`,
    replyInstruction([next]),
  ].join("\n");
  return { args: stepArgs(3, "A", options), query };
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
    `/${substepConfig(3, "C").skill}`,
    `The user answered the guideline questions. Read the PRD output, the architecture design, every questions file and every answers file.`,
    ...cleancodeLine(3, "C", options, `Validate the chosen libraries with the cleancode MCP tools.`),
    webOn(substepConfig(3, "C"), options?.web)
      ? `Validate the chosen libraries on the web (versions, maintenance, fit with the stack).`
      : `Validate the chosen libraries from what you know (versions, maintenance, fit with the stack); do not use the web.`,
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
  return { args: stepArgs(3, "C", options), query };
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
  const run = deliverableConfig(choice.deliverable);
  const inputLines = (run.needs ?? []).map((step) => {
    const stepNumber = step as StepNumber;
    return `${labels[stepNumber]}: .aicontext/${find(stepNumber, "C", files)}`;
  });

  // The deliverable's own skill is the entry point; its arguments are the dialect (migrations) or the format (API contract).
  const skillArguments = [choice.dialect, choice.apiFormat].filter(Boolean).join(" ");
  const query = [
    `/${run.skill}${skillArguments ? ` ${skillArguments}` : ""}`,
    `Generate this one deliverable. Everything is chosen in the arguments above; use the skill's recommended default for anything still open.`,
    `If you were given more than one input file, check the hash chain between them first and stop with the error reply if it is broken.`,
    `Reply with only this JSON on one line: {"done":"<file or folder you wrote>"}, or {"error":"<reason>"} if you wrote nothing.`,
    ``,
    ...inputLines,
  ].join("\n");

  const args = runFlags(run, "generator", options);
  return { args, query };
}

// ---------------------------------------------------------------------------------------------------------------
// Step 5: development plan  (/step-5-dev-plan)
// ---------------------------------------------------------------------------------------------------------------

const DEV_PLAN = ".aicontext/step-5-dev-plan";
const DONE_OR_ERROR = (done: string) =>
  `Reply with only this JSON on one line: {"done":"${done}"}, or {"error":"<reason>"} if you wrote nothing.`;

/** Phase A: the epic and the stories, from the results of steps 1 and 2. Small: no tasks yet. */
export function generateStep5PlanCommand(files: string[], options: CommandOptions = {}): ClaudeArgs {
  const run = substepConfig(5, "A");
  const inputs = (run.needs ?? []).map((step) => `.aicontext/${find(step as StepNumber, "C", files)}`);
  const query = [
    `/${run.skill} plan all`,
    `Phase A only: plan the epic and the stories. Write no task files.`,
    `Write exactly one file: ${DEV_PLAN}/${PLAN_FILE}`,
    DONE_OR_ERROR(`${DEV_PLAN}/${PLAN_FILE}`),
    ``,
    `Inputs: ${inputs.join(", ")}`,
  ].join("\n");
  return { args: runFlags(run, "generator", options), query };
}

/** Phase B: the task files of one story, from the plan and the story's context, which ui-wizard wrote into its folder. */
export function generateStep5StoryCommand(story: Pick<StoryStatus, "id" | "name" | "folder">, options: CommandOptions = {}): ClaudeArgs {
  const run = substepConfig(5, "B");
  const folder = `${DEV_PLAN}/${story.folder}`;
  const query = [
    `/${run.skill} story ${story.id}`,
    `Phase B only: write the task files of ${story.id} (${story.name}).`,
    `Read only these two files: ${DEV_PLAN}/${PLAN_FILE} and ${folder}/${STORY_CONTEXT_FILE}. The context file holds everything this story needs from steps 1 to 4.`,
    `Write the task files, TASK-<n>.<m>-<slug>.md, into ${folder}/ and nowhere else.`,
    DONE_OR_ERROR(folder),
  ].join("\n");
  return { args: runFlags(run, "generator", options), query };
}

/** Phase C: index.md and the Jira CSV, from the plan and every story's task files. */
export function generateStep5IndexCommand(options: CommandOptions = {}): ClaudeArgs {
  const run = substepConfig(5, "C");
  const query = [
    `/${run.skill} index`,
    `Phase C only: read the plan and every task file in ${DEV_PLAN}/, then write ${DEV_PLAN}/index.md and ${DEV_PLAN}/jira-import.csv.`,
    DONE_OR_ERROR(`${DEV_PLAN}/index.md`),
  ].join("\n");
  return { args: runFlags(run, "generator", options), query };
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
