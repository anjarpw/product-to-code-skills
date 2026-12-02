/** What can be done in a workspace. Every action first checks on disk that it is allowed right now. */
import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Submissions } from "@/components/wizard/types";
import { jobOf, startJob, stopJob } from "./claude-jobs";
import { cleanChoice, deliverableConfig, substepConfig, type RunChoice } from "./configuration";
import { buildStoryContext, parsePlan, PLAN_FILE, STORY_CONTEXT_FILE } from "./step-commands/dev-plan";
import { readWorkspace } from "./read-workspace";
import * as commands from "./step-commands/commands";
import type { ClaudeArgs } from "./step-commands/commands";
import { runInputs } from "./step-commands/inputs";
import { toSubmissions } from "./step-commands/questions";
import { REQUIREMENT_FILE, countAnswers, filesOfStep, latestFile, stepFileName, type StepNumber } from "./step-commands/step-files";
import { checkWorkspace, namesOf, type DeliverableKey, type StatusResult, type WorkspaceSnapshot } from "./step-commands/workspace-status";

/** After this many answered forms the agent must conclude the step. */
const MAX_ROUNDS = 3;

/** An action that is not possible; the message is shown to the user. */
export class WorkspaceError extends Error {}

const aicontext = (rootDirectory: string, name: string) =>
  path.join(/*turbopackIgnore: true*/ rootDirectory, ".aicontext", name);

async function read(rootDirectory: string) {
  const snapshot = await readWorkspace(rootDirectory);
  return { snapshot, status: checkWorkspace(snapshot) };
}

export async function getStatus(rootDirectory: string): Promise<StatusResult> {
  const { status } = await read(rootDirectory);
  return { status, job: jobOf(rootDirectory) };
}

export async function saveRequirement(rootDirectory: string, text: string): Promise<void> {
  const { status } = await read(rootDirectory);
  if (status.missingSetup.length > 0) throw new WorkspaceError("Set up the workspace first.");
  if (!text.trim()) throw new WorkspaceError("The requirement is empty.");
  await writeFile(/*turbopackIgnore: true*/ aicontext(rootDirectory, REQUIREMENT_FILE), text, "utf8");
}

export async function readRequirement(rootDirectory: string): Promise<string> {
  const { snapshot } = await read(rootDirectory);
  return snapshot.texts[REQUIREMENT_FILE] ?? "";
}

/** The questions file that waits for answers, and the number of its form. */
async function openQuestions(rootDirectory: string, step: StepNumber) {
  const { snapshot, status } = await read(rootDirectory);
  const files = namesOf(snapshot.files);
  const latest = filesOfStep(step, files).at(-1);
  if (status.steps[step - 1].next !== "answer" || !latest) throw new WorkspaceError("No questions are waiting.");
  return { latest, round: countAnswers(step, files) + 1 };
}

export async function readQuestions(rootDirectory: string, step: StepNumber): Promise<Submissions> {
  const { latest, round } = await openQuestions(rootDirectory, step);
  const text = await readFile(/*turbopackIgnore: true*/ aicontext(rootDirectory, latest.name), "utf8");
  const submissions = toSubmissions(text, round);
  if (!submissions) throw new WorkspaceError(`${latest.name} is not a valid list of questions.`);
  return submissions;
}

export async function saveAnswers(rootDirectory: string, step: StepNumber, submissions: Submissions): Promise<void> {
  const { latest } = await openQuestions(rootDirectory, step);
  if (!Array.isArray(submissions) || submissions.length === 0) throw new WorkspaceError("There are no answers.");
  const name = stepFileName(step, latest.counter + 1, "B");
  await mkdir(path.dirname(aicontext(rootDirectory, name)), { recursive: true });
  // "wx": never replace answers that are already there.
  await writeFile(/*turbopackIgnore: true*/ aicontext(rootDirectory, name), JSON.stringify(submissions, null, 2), {
    encoding: "utf8",
    flag: "wx",
  });
}

/**
 * Limits a run to its inputs: names them, blocks reading the other step files, and hands over the hashes.
 * Left to compute those itself, the agent may be refused the tool and record null.
 */
function withInputs(
  claude: ClaudeArgs,
  step: Parameters<typeof runInputs>[0],
  snapshot: WorkspaceSnapshot,
  needs?: StepNumber[],
  /** More files it must not read, as permission rules such as `Read(.aicontext/step-4-deliverables/**)`. */
  alsoDenied: string[] = [],
): ClaudeArgs {
  const { inputs, excluded } = runInputs(step, namesOf(snapshot.files), needs);
  const hashes = snapshot.files
    .filter((file) => inputs.includes(file.name))
    .map((file) => `.aicontext/${file.name} ${file.sha256}`);

  const note =
    inputs.length > 0
      ? [
          "",
          "Your only inputs from outside this step are the files below. Do not read any other step file or requirement in .aicontext/, even if the skill mentions it. ui-wizard has already checked the hash chain.",
          "The SHA-256 of each, computed by ui-wizard. Record or check hashes with these values and do not compute them yourself:",
          ...hashes,
        ]
      : ["", "Do not read the requirement or any file of steps 1 to 4 in .aicontext/, even if the skill mentions it: the files the request names hold what you need."];
  const deny = [...excluded.map((name) => `Read(.aicontext/${name})`), ...alsoDenied].join(",");

  return {
    // The list goes first: a flag that takes several values must not be the last one before the prompt.
    args: deny ? { disallowedTools: deny, ...claude.args } : claude.args,
    query: [claude.query, ...note].join("\n"),
  };
}

async function isJson(rootDirectory: string, name: string): Promise<boolean> {
  const text = await readFile(/*turbopackIgnore: true*/ aicontext(rootDirectory, name), "utf8");
  try {
    JSON.parse(text.replace(/^\uFEFF/, ""));
    return true;
  } catch {
    return false;
  }
}

function begin(request: Parameters<typeof startJob>[0]) {
  if (!startJob(request)) throw new WorkspaceError("Claude is already running in this workspace.");
}

/** Runs the agent for a step: the first questions, or conclude (or ask more) once there are answers. */
export async function runStep(rootDirectory: string, step: StepNumber, choice?: RunChoice): Promise<void> {
  const { snapshot, status } = await read(rootDirectory);
  if (status.missingSetup.length > 0 || status.steps[step - 1].next !== "run") {
    throw new WorkspaceError("This step cannot be run right now.");
  }

  const files = namesOf(snapshot.files);
  const counter = (filesOfStep(step, files).at(-1)?.counter ?? 0) + 1;
  const hasAnswers = countAnswers(step, files) > 0;
  const next = { step, counter, subStep: hasAnswers ? ("C" as const) : ("A" as const) };

  const first = {
    1: commands.generateStep1ForFirstRoundQuestions,
    2: commands.generateStep2ForFirstRoundQuestions,
    3: commands.generateStep3ForFirstRoundQuestions,
  }[step];
  const conclude = {
    1: commands.generateStep1FinalConclusionOrFollowingQuestionFallback,
    2: commands.generateStep2FinalConclusionOrFollowingQuestionFallback,
    3: commands.generateStep3FinalConclusionOrFollowingQuestionFallback,
  }[step];
  const options = cleanChoice(choice);
  let claude = hasAnswers ? conclude(files, next, MAX_ROUNDS, options) : first(files, next, options);

  // Steps 2 and 3 use the cleancode MCP server, whose config stays in this repository.
  if (step !== 1) {
    const mcpConfig = path.resolve(/*turbopackIgnore: true*/ "../agents/.mcp.json");
    claude = { ...claude, args: { "mcp-config": mcpConfig, ...claude.args } };
  }

  // Either the questions or the result must appear.
  const expected = [stepFileName(step, counter, "A"), stepFileName(step, counter, "C")];
  begin({
    rootDirectory,
    label: `Step ${step}`,
    claude: withInputs(claude, step, snapshot),
    verify: async () => {
      const written = namesOf((await readWorkspace(rootDirectory)).files).find((name) => expected.includes(name));
      if (!written) return false;
      return (await isJson(rootDirectory, written)) || `${written} was written, but it is not valid JSON.`;
    },
  });
}

export async function generateDeliverable(rootDirectory: string, key: DeliverableKey, choice?: RunChoice): Promise<void> {
  const { snapshot, status } = await read(rootDirectory);
  const isMissing = status.step4.deliverables.some((item) => item.key === key && item.state === "missing");
  if (!status.step4.isUnlocked || !isMissing) throw new WorkspaceError("This document cannot be generated right now.");

  const claude = commands.generateStep4Command(
    { deliverable: key, apiFormat: key === "api-contract" ? "openapi" : undefined },
    namesOf(snapshot.files),
    cleanChoice(choice),
  );
  begin({
    rootDirectory,
    label: status.step4.deliverables.find((item) => item.key === key)!.label,
    claude: withInputs(claude, 4, snapshot, (deliverableConfig(key).needs ?? []) as StepNumber[]),
    verify: async () =>
      (await read(rootDirectory)).status.step4.deliverables.some((item) => item.key === key && item.state === "done"),
  });
}

/** Step 5 runs read step 4 by path only: the story context already holds what they need. */
const STEP_4_UNREAD = ["Read(.aicontext/step-4-deliverables/**)"];

const parsed = (text: string | undefined): unknown => {
  try {
    return text ? JSON.parse(text.replace(/^\uFEFF/, "")) : null;
  } catch {
    return null;
  }
};

/** Step 5, phase A: the epic and the stories. */
export async function generateDevPlan(rootDirectory: string, choice?: RunChoice): Promise<void> {
  const { snapshot, status } = await read(rootDirectory);
  if (!status.step5.isUnlocked || status.step5.planState === "ready") throw new WorkspaceError("The stories cannot be planned right now.");

  const claude = commands.generateStep5PlanCommand(namesOf(snapshot.files), cleanChoice(choice));
  begin({
    rootDirectory,
    label: "Step 5: plan the stories",
    claude: withInputs(claude, 5, snapshot, (substepConfig(5, "A").needs ?? []) as StepNumber[], STEP_4_UNREAD),
    verify: async () => (await read(rootDirectory)).status.step5.planState === "ready" || `${PLAN_FILE} was not written, or it is not a plan.`,
  });
}

/** Step 5, phase B: the task files of one story. Its context is written into its folder first, by rule, from steps 1 to 4. */
export async function generateStoryTasks(rootDirectory: string, storyId: string, choice?: RunChoice): Promise<void> {
  const { snapshot, status } = await read(rootDirectory);
  const story = status.step5.stories.find((candidate) => candidate.id === storyId);
  const planned = parsePlan(snapshot.texts[`step-5-dev-plan/${PLAN_FILE}`])?.find((candidate) => candidate.id === storyId);
  if (!status.step5.isUnlocked || !story || !planned) throw new WorkspaceError("This story cannot be planned right now.");
  if (story.taskFiles.length > 0) throw new WorkspaceError(`${story.id} already has its task files.`);

  const names = namesOf(snapshot.files);
  const result = (step: StepNumber) => parsed(snapshot.texts[latestFile(step, "C", names)?.name ?? ""]);
  const context = buildStoryContext(planned, { prd: result(1), design: result(2), guideline: result(3) }, namesOf(snapshot.deliverables));
  const folder = aicontext(rootDirectory, path.join("step-5-dev-plan", story.folder));
  await mkdir(folder, { recursive: true });
  await writeFile(/*turbopackIgnore: true*/ path.join(folder, STORY_CONTEXT_FILE), JSON.stringify(context, null, 2), "utf8");

  begin({
    rootDirectory,
    label: `Step 5: ${story.id} ${story.name}`,
    claude: withInputs(commands.generateStep5StoryCommand(story, cleanChoice(choice)), 5, snapshot, [], STEP_4_UNREAD),
    verify: async () =>
      ((await read(rootDirectory)).status.step5.stories.find((candidate) => candidate.id === storyId)?.taskFiles.length ?? 0) > 0 ||
      `No task file was written in ${story.folder}/.`,
  });
}

/** Step 5, phase C: index.md and the Jira CSV, once every story has its task files. */
export async function generateDevPlanIndex(rootDirectory: string, choice?: RunChoice): Promise<void> {
  const { snapshot, status } = await read(rootDirectory);
  const { stories, hasIndex } = status.step5;
  if (stories.length === 0 || stories.some((story) => story.taskFiles.length === 0) || hasIndex) {
    throw new WorkspaceError("The index can be written once every story has its task files.");
  }

  begin({
    rootDirectory,
    label: "Step 5: index and Jira CSV",
    claude: withInputs(commands.generateStep5IndexCommand(cleanChoice(choice)), 5, snapshot, [], STEP_4_UNREAD),
    verify: async () => (await read(rootDirectory)).status.step5.hasIndex || "index.md was not written.",
  });
}

/** Stops the agent that runs in this workspace. */
export async function stopRun(rootDirectory: string): Promise<void> {
  if (!stopJob(rootDirectory)) throw new WorkspaceError("Nothing is running in this workspace.");
}
