import "server-only";
import { readdir } from "node:fs/promises";
import path from "node:path";
import type { DirStructure } from "./dir-structure";

const SKIPPED = new Set(["node_modules", ".git"]);

/** The folders under `dirPath`, `depth` levels down. Throws when `dirPath` itself cannot be read. */
export async function readDirStructure(dirPath: string, depth = 2): Promise<DirStructure> {
  if (depth === 0) return { fullPath: dirPath, isLoaded: false, children: [] };

  const entries = await readdir(/*turbopackIgnore: true*/ dirPath, { withFileTypes: true });
  const names = entries
    .filter((entry) => entry.isDirectory() && !SKIPPED.has(entry.name))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));

  const children = await Promise.all(
    names.map((name) => {
      const childPath = path.join(/*turbopackIgnore: true*/ dirPath, name);
      // A folder we may not open (permissions) is shown as empty instead of failing the whole tree.
      return readDirStructure(childPath, depth - 1).catch(() => ({ fullPath: childPath, isLoaded: true, children: [] }));
    }),
  );

  return { fullPath: dirPath, isLoaded: true, children };
}
