import "server-only";
import { readFile, realpath, stat } from "node:fs/promises";
import path from "node:path";
import { isViewable } from "./step-commands/file-groups";

const MAX_BYTES = 1024 * 1024;

/**
 * The text of a file in `.aicontext/`. `filePath` is relative to that folder and comes from the browser:
 * anything that leads outside it is refused (null), also through a link.
 */
export async function readAicontextFile(rootDirectory: string, filePath: string): Promise<string | null> {
  const base = await realpath(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ rootDirectory, ".aicontext"));
  const target = await realpath(/*turbopackIgnore: true*/ path.resolve(/*turbopackIgnore: true*/ base, filePath));

  const inside = path.relative(base, target);
  if (!inside || inside === ".." || inside.startsWith(`..${path.sep}`) || path.isAbsolute(inside)) return null;

  const info = await stat(/*turbopackIgnore: true*/ target);
  // The real file's name is checked, so a link cannot pass off another kind of file.
  if (!info.isFile() || info.size > MAX_BYTES || !isViewable(target)) return null;
  return readFile(/*turbopackIgnore: true*/ target, "utf8");
}
