"use server";

import path from "node:path";
import { isLocallyHosted } from "@/lib/only-local";
import { readWorkspace } from "@/lib/read-workspace";
import { setupWorkspace } from "@/lib/setup-workspace";
import { checkWorkspace, type WorkspaceStatus } from "@/lib/step-commands/workspace-status";

export type StatusResult = { status: WorkspaceStatus } | { error: string };

/** Reads the workspace and checks how far it is. With `setUp`, creates what is missing first. */
async function check(rootDirectory: string, setUp: boolean): Promise<StatusResult> {
  // This reads and writes folders of this machine, so only accept requests addressed to it.
  if (!(await isLocallyHosted())) return { error: "Workspaces can only be used from this machine." };
  if (!path.isAbsolute(rootDirectory)) return { error: "The root directory is not a full path." };

  try {
    if (setUp) await setupWorkspace(rootDirectory);
    return { status: checkWorkspace(await readWorkspace(rootDirectory)) };
  } catch (error) {
    console.error(error);
    return { error: setUp ? "Could not set up this folder." : "Could not read this folder. Check that it still exists." };
  }
}

export async function getWorkspaceStatus(rootDirectory: string): Promise<StatusResult> {
  return check(rootDirectory, false);
}

export async function setUpWorkspace(rootDirectory: string): Promise<StatusResult> {
  return check(rootDirectory, true);
}
