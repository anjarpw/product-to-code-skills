import "server-only";
import { mkdir, stat } from "node:fs/promises";
import path from "node:path";
import { copyFolder } from "./copy-folder";

// Relative to ui-wizard, where npm starts the server.
const CLAUDE_SOURCE = "../agents/.claude";

/** Personal settings of whoever works on this repository: never handed to a workspace. */
const NOT_COPIED = ["settings.local.json"];

/**
 * Prepares a workspace: copies `.claude` into it and creates `.aicontext`.
 * Safe to run again: nothing that already exists is changed.
 */
export async function setupWorkspace(workspaceDir: string): Promise<void> {
  // A mistyped path must fail here, not create a new folder tree.
  const isFolder = path.isAbsolute(workspaceDir) && (await stat(/*turbopackIgnore: true*/ workspaceDir)).isDirectory();
  if (!isFolder) throw new Error(`Not a full path to a folder: ${workspaceDir}`);

  const source = path.resolve(/*turbopackIgnore: true*/ CLAUDE_SOURCE);
  await copyFolder(source, path.join(/*turbopackIgnore: true*/ workspaceDir, ".claude"), NOT_COPIED);
  await mkdir(path.join(/*turbopackIgnore: true*/ workspaceDir, ".aicontext"), { recursive: true });
}
