"use server";

import path from "node:path";
import type { DirMap } from "@/lib/dir-map";
import { exploreDirectory } from "@/lib/explore-directory";
import { isLocallyHosted } from "@/lib/only-local";

const MAX_LEVEL = 3;

/** `fullPath` is the explored folder as the server writes it: its key in `dirs`. */
export type ExploreResult = { fullPath: string; dirs: DirMap } | { error: string };

/** `exploreDirectory` for the browser. An empty path means the server's current folder. */
export async function explore(fullDirectoryPath: string, level: number, excludes: string[] = []): Promise<ExploreResult> {
  // This shows the machine's folders, so only accept requests addressed to it.
  if (!(await isLocallyHosted())) return { error: "Folders can only be browsed from this machine." };

  // Quotes come along with "Copy as path" on Windows.
  const wanted = fullDirectoryPath.trim().replace(/^"(.*)"$/, "$1");
  if (wanted && !path.isAbsolute(wanted)) return { error: "Enter a full path." };

  try {
    const fullPath = path.resolve(/*turbopackIgnore: true*/ wanted || process.cwd());
    // The level comes from the browser: keep one call from reading the whole disk.
    const safeLevel = Math.min(Math.max(Math.trunc(level) || 1, 1), MAX_LEVEL);
    return { fullPath, dirs: await exploreDirectory(fullPath, safeLevel, excludes) };
  } catch {
    return { error: "Cannot open this folder. Check that it exists and that you may read it." };
  }
}
