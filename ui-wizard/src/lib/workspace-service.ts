/** What can be done in a workspace. Every action first checks on disk that it is allowed right now. */
import "server-only";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Submissions } from "@/components/wizard/types";
import { jobOf, startJob } from "./claude-jobs";
import { readWorkspace } from "./read-workspace";
import * as commands from "./step-commands/commands";
import type { ClaudeArgs } from "./step-commands/commands";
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
  // "wx": never replace answers that are already there.
  await writeFile(/*turbopackIgnore: true*/ aicontext(rootDirectory, name), JSON.stringify(submissions, null, 2), {
    encoding: "utf8",
    flag: "wx",
  });
}

/**
 * Hands the agent the input hashes. Left to compute them itself, it may be refused the tool and record null.
 */
function withHashes(claude: ClaudeArgs, snapshot: WorkspaceSnapshot): ClaudeArgs {
  // The requirement and the results are what steps record and check; `texts` holds exactly those.
  const hashes = snapshot.files
    .filter((file) => Object.hasOwn(snapshot.texts, file.name))
    .map((file) => `.aicontext/${file.name} ${file.sha256}`);
  if (hashes.length === 0) return claude;
  const note = [
    "",
    "SHA-256 of the input files, computed by ui-wizard. Wherever you record or check the hash of one of these files, use this value and do not compute it yourself:",
    ...hashes,
  ];
  return { ...claude, query: [claude.query, ...note].join("\n") };
}

function begin(request: Parameters<typeof startJob>[0]) {
  if (!startJob(request)) throw new WorkspaceError("Claude is already running in this workspace.");
}

/** Runs the agent for a step: the first questions, or conclude (or ask more) once there are answers. */
export async function runStep(rootDirectory: string, step: StepNumber): Promise<void> {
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
  let claude = hasAnswers ? conclude(files, next, MAX_ROUNDS) : first(files, next);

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
    claude: withHashes(claude, snapshot),
    verify: async () => (await readWorkspace(rootDirectory)).files.some((file) => expected.includes(file.name)),
  });
}

export async function generateDeliverable(rootDirectory: string, key: DeliverableKey): Promise<void> {
  const { snapshot, status } = await read(rootDirectory);
  const isMissing = status.step4.deliverables.some((item) => item.key === key && item.state === "missing");
  if (!status.step4.isUnlocked || !isMissing) throw new WorkspaceError("This document cannot be generated right now.");

  const claude = commands.generateStep4Command(
    { deliverable: key, apiFormat: key === "api-contract" ? "openapi" : undefined },
    namesOf(snapshot.files),
  );
  begin({
    rootDirectory,
    label: status.step4.deliverables.find((item) => item.key === key)!.label,
    claude: withHashes(claude, snapshot),
    verify: async () =>
      (await read(rootDirectory)).status.step4.deliverables.some((item) => item.key === key && item.state === "done"),
  });
}

export async function generateDevPlan(rootDirectory: string): Promise<void> {
  const { snapshot, status } = await read(rootDirectory);
  if (!status.step5.isUnlocked || status.step5.isDone) throw new WorkspaceError("The plan cannot be generated right now.");

  begin({
    rootDirectory,
    label: "Development plan",
    claude: withHashes(commands.generateStep5Command(namesOf(snapshot.files)), snapshot),
    verify: async () => (await read(rootDirectory)).status.step5.isDone,
  });
}
