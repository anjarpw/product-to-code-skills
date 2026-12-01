import "server-only";
import { cp } from "node:fs/promises";
import path from "node:path";

/**
 * Copies the folder `from`, with everything in it, to `to`. Missing folders are created.
 * Files that already exist in `to` are kept as they are. `skip` names files or folders to leave out.
 */
export async function copyFolder(from: string, to: string, skip: string[] = []): Promise<void> {
  await cp(/*turbopackIgnore: true*/ from, /*turbopackIgnore: true*/ to, {
    recursive: true,
    force: false,
    filter: (source) => !skip.includes(path.basename(source)),
  });
}
