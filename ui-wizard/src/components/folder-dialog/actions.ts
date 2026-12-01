"use server";

import path from "node:path";
import type { DirStructure } from "@/lib/dir-structure";
import { isLocallyHosted } from "@/lib/only-local";
import { readDirStructure } from "@/lib/read-dir-structure";

export type DirResult = { dir: DirStructure } | { error: string };

/** The folder tree under `dirPath`, or under the server's current folder when none is given. */
export async function getDirStructure(dirPath?: string): Promise<DirResult> {
  // This shows the machine's folders, so only accept requests addressed to it.
  if (!(await isLocallyHosted())) return { error: "Folders can only be browsed from this machine." };

  // Quotes come along with "Copy as path" on Windows.
  const wanted = dirPath?.trim().replace(/^"(.*)"$/, "$1");
  if (wanted && !path.isAbsolute(wanted)) return { error: "Enter a full path." };

  try {
    return { dir: await readDirStructure(path.resolve(/*turbopackIgnore: true*/ wanted || process.cwd())) };
  } catch {
    return { error: "Cannot open this folder. Check that it exists and that you may read it." };
  }
}
