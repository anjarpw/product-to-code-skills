import "server-only";
import { readdir } from "node:fs/promises";
import path from "node:path";
import type { DirMap } from "./dir-map";

const SKIPPED = new Set(["node_modules", ".git"]);

/**
 * The folder and the folders under it, `level` levels deep. Paths in `excludes` are left out, with
 * everything inside them. Throws when `fullDirectoryPath` itself cannot be read.
 */
export async function exploreDirectory(fullDirectoryPath: string, level: number, excludes: string[]): Promise<DirMap> {
  const dirs: DirMap = {};
  const excluded = new Set(excludes);

  async function visit(dirPath: string, remaining: number): Promise<void> {
    dirs[dirPath] = { isLoaded: false };
    if (remaining <= 0) return;

    const entries = await readdir(/*turbopackIgnore: true*/ dirPath, { withFileTypes: true });
    dirs[dirPath] = { isLoaded: true };

    const children = entries
      .filter((entry) => entry.isDirectory() && !SKIPPED.has(entry.name))
      .map((entry) => path.join(/*turbopackIgnore: true*/ dirPath, entry.name))
      .filter((childPath) => !excluded.has(childPath));

    await Promise.all(
      children.map((childPath) =>
        // A folder we may not open (permissions) counts as empty instead of failing the whole call.
        visit(childPath, remaining - 1).catch(() => {
          dirs[childPath] = { isLoaded: true };
        }),
      ),
    );
  }

  await visit(fullDirectoryPath, level);
  return dirs;
}
