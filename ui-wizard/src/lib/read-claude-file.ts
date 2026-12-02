import "server-only";
import { readdir, readFile, realpath, stat } from "node:fs/promises";
import path from "node:path";

// Relative to ui-wizard, where npm starts the server: the `.claude` folder the workspaces are set up from.
const CLAUDE_SOURCE = "../agents/.claude";

const MAX_BYTES = 1024 * 1024;
/** The kinds of file a skill links to. Personal settings are never shown. */
const READABLE = /\.(md|json|ts|ya?ml|txt|csv)$/i;
const PERSONAL = /(^|[\\/])settings\.local\.json$/i;

/**
 * The text of a file under `.claude`. `filePath` is relative to that folder and comes from the browser:
 * anything that leads outside it is refused (null), also through a link.
 */
export async function readClaudeFile(filePath: string): Promise<string | null> {
  if (!READABLE.test(filePath) || PERSONAL.test(filePath)) return null;

  try {
    const base = await realpath(/*turbopackIgnore: true*/ path.resolve(/*turbopackIgnore: true*/ CLAUDE_SOURCE));
    const target = await realpath(/*turbopackIgnore: true*/ path.resolve(/*turbopackIgnore: true*/ base, filePath));

    const inside = path.relative(base, target);
    if (!inside || inside === ".." || inside.startsWith(`..${path.sep}`) || path.isAbsolute(inside)) return null;

    // The real file's name is checked, so a link cannot pass off another kind of file.
    const info = await stat(/*turbopackIgnore: true*/ target);
    if (!info.isFile() || info.size > MAX_BYTES || !READABLE.test(target) || PERSONAL.test(target)) return null;
    return await readFile(/*turbopackIgnore: true*/ target, "utf8");
  } catch {
    return null;
  }
}

/** Inside the `.claude` folder: the real path of `relativePath`, or null when it leads outside. */
async function insideClaude(relativePath: string): Promise<string | null> {
  const base = await realpath(/*turbopackIgnore: true*/ path.resolve(/*turbopackIgnore: true*/ CLAUDE_SOURCE));
  const target = await realpath(/*turbopackIgnore: true*/ path.resolve(/*turbopackIgnore: true*/ base, relativePath));
  const inside = path.relative(base, target);
  const isOutside = inside === ".." || inside.startsWith(`..${path.sep}`) || path.isAbsolute(inside);
  return isOutside ? null : target;
}

/** The entries of a folder under `.claude` (folders first), or null when it is not a folder inside it. */
export async function listClaudeDir(relativePath: string): Promise<{ name: string; isDirectory: boolean }[] | null> {
  try {
    const target = await insideClaude(relativePath);
    if (!target || !(await stat(/*turbopackIgnore: true*/ target)).isDirectory()) return null;
    const entries = await readdir(/*turbopackIgnore: true*/ target, { withFileTypes: true });
    return entries
      .filter((entry) => !PERSONAL.test(entry.name))
      .map((entry) => ({ name: entry.name, isDirectory: entry.isDirectory() }))
      .sort((a, b) => Number(b.isDirectory) - Number(a.isDirectory) || a.name.localeCompare(b.name));
  } catch {
    return null;
  }
}
