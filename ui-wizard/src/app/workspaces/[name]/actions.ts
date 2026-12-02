"use server";

import path from "node:path";
import type { Submissions } from "@/components/wizard/types";
import { findDefinition } from "@/lib/definition-index";
import { isLocallyHosted } from "@/lib/only-local";
import { readAicontextFile } from "@/lib/read-aicontext-file";
import type { RunChoice } from "@/lib/configuration";
import { readClaudeFile } from "@/lib/read-claude-file";
import { setupWorkspace } from "@/lib/setup-workspace";
import type { Definition } from "@/lib/step-commands/definitions";
import type { StepNumber } from "@/lib/step-commands/step-files";
import type { DeliverableKey, StatusResult } from "@/lib/step-commands/workspace-status";
import * as service from "@/lib/workspace-service";

type Failure = { error: string };

/** Every action reads, writes or runs things on this machine: local requests only, full paths only. */
async function guard<T>(rootDirectory: string, action: () => Promise<T>): Promise<T | Failure> {
  if (!(await isLocallyHosted())) return { error: "Workspaces can only be used from this machine." };
  if (!path.isAbsolute(rootDirectory)) return { error: "The root directory is not a full path." };
  try {
    return await action();
  } catch (error) {
    if (error instanceof service.WorkspaceError) return { error: error.message };
    console.error(error);
    return { error: "Something went wrong with this folder. Check that it still exists." };
  }
}

/** Does the work, then reports the new status. */
async function act(rootDirectory: string, work: () => Promise<void>): Promise<StatusResult> {
  return guard(rootDirectory, async () => {
    await work();
    return service.getStatus(rootDirectory);
  });
}

export async function getWorkspaceStatus(rootDirectory: string): Promise<StatusResult> {
  return guard(rootDirectory, () => service.getStatus(rootDirectory));
}

export async function setUpWorkspace(rootDirectory: string): Promise<StatusResult> {
  return act(rootDirectory, () => setupWorkspace(rootDirectory));
}

export async function getRequirement(rootDirectory: string): Promise<{ text: string } | Failure> {
  return guard(rootDirectory, async () => ({ text: await service.readRequirement(rootDirectory) }));
}

export async function saveRequirement(rootDirectory: string, text: string): Promise<StatusResult> {
  return act(rootDirectory, () => service.saveRequirement(rootDirectory, text));
}

export async function getQuestions(rootDirectory: string, step: StepNumber): Promise<{ submissions: Submissions } | Failure> {
  return guard(rootDirectory, async () => ({ submissions: await service.readQuestions(rootDirectory, step) }));
}

export async function saveAnswers(rootDirectory: string, step: StepNumber, submissions: Submissions): Promise<StatusResult> {
  return act(rootDirectory, () => service.saveAnswers(rootDirectory, step, submissions));
}

export async function runStep(rootDirectory: string, step: StepNumber, choice?: RunChoice): Promise<StatusResult> {
  return act(rootDirectory, () => service.runStep(rootDirectory, step, choice));
}

export async function generateDeliverable(rootDirectory: string, key: DeliverableKey, choice?: RunChoice): Promise<StatusResult> {
  return act(rootDirectory, () => service.generateDeliverable(rootDirectory, key, choice));
}

export async function generateDevPlan(rootDirectory: string, choice?: RunChoice): Promise<StatusResult> {
  return act(rootDirectory, () => service.generateDevPlan(rootDirectory, choice));
}

export async function generateStoryTasks(rootDirectory: string, storyId: string, choice?: RunChoice): Promise<StatusResult> {
  return act(rootDirectory, () => service.generateStoryTasks(rootDirectory, storyId, choice));
}

export async function generateDevPlanIndex(rootDirectory: string, choice?: RunChoice): Promise<StatusResult> {
  return act(rootDirectory, () => service.generateDevPlanIndex(rootDirectory, choice));
}

export async function getFile(rootDirectory: string, filePath: string): Promise<{ text: string } | Failure> {
  return guard(rootDirectory, async () => {
    const text = await readAicontextFile(rootDirectory, filePath);
    return text === null ? { error: "This file cannot be shown: only .md and .json files of .aicontext up to 1 MB can be opened." } : { text };
  });
}

/** A file under `.claude` that a skill links to, such as its SKILL.md, to show in a tab. */
export async function getClaudeFile(claudePath: string): Promise<{ text: string } | Failure> {
  if (!(await isLocallyHosted())) return { error: "Workspaces can only be used from this machine." };
  const text = await readClaudeFile(claudePath);
  return text === null ? { error: "This file cannot be shown: only .md, .json, .ts, .yaml, .txt and .csv files of .claude up to 1 MB can be opened." } : { text };
}

/** The definition of an ID such as "ENT-001"; `detail` is null when the workspace does not define it. */
export async function getDetail(rootDirectory: string, id: string): Promise<{ detail: Definition | null } | Failure> {
  return guard(rootDirectory, async () => ({ detail: await findDefinition(rootDirectory, id) }));
}

export async function stopRun(rootDirectory: string): Promise<StatusResult> {
  return act(rootDirectory, () => service.stopRun(rootDirectory));
}
