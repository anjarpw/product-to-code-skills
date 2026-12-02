/** What can be done in a workspace. Every action first checks on disk that it is allowed right now. */
import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Submissions } from "@/components/wizard/types";
import { jobOf, startJob } from "./claude-jobs";
import { cleanChoice, type RunChoice } from "./configuration";
import { readWorkspace } from "./read-workspace";
import * as commands from "./step-commands/commands";
import type { ClaudeArgs } from "./step-commands/commands";
import { runInputs } from "./step-commands/inputs";
import { toSubmissions } from "./step-commands/questions";
import { REQUIREMENT_FILE, countAnswers, filesOfStep, stepFileName, type StepNumber } from "./step-commands/step-files";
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
function withInputs(claude: ClaudeArgs, step: Parameters<typeof runInputs>[0], snapshot: WorkspaceSnapshot): ClaudeArgs {
  const { inputs, excluded } = runInputs(step, namesOf(snapshot.files));
  const hashes = snapshot.files
    .filter((file) => inputs.includes(file.name))
    .map((file) => `.aicontext/${file.name} ${file.sha256}`);

  const note = [
    "",
    "Your only inputs from outside this step are the files below. Do not read any other step file or requirement in .aicontext/, even if the skill mentions it. ui-wizard has already checked the hash chain.",
    "The SHA-256 of each, computed by ui-wizard. Record or check hashes with these values and do not compute them yourself:",
    ...hashes,
  ];
  const deny = excluded.map((name) => `Read(.aicontext/${name})`).join(",");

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
    claude: withInputs(claude, 4, snapshot),
    verify: async () =>
      (await read(rootDirectory)).status.step4.deliverables.some((item) => item.key === key && item.state === "done"),
  });
}

export async function generateDevPlan(rootDirectory: string, choice?: RunChoice): Promise<void> {
  const { snapshot, status } = await read(rootDirectory);
  if (!status.step5.isUnlocked || status.step5.isDone) throw new WorkspaceError("The plan cannot be generated right now.");

  begin({
    rootDirectory,
    label: "Development plan",
    claude: withInputs(commands.generateStep5Command(namesOf(snapshot.files), cleanChoice(choice)), 5, snapshot),
    verify: async () => (await read(rootDirectory)).status.step5.isDone,
  });
}
