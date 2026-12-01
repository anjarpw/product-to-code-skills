import "server-only";
import { createHash } from "node:crypto";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { REQUIREMENT_FILE, parseStepFileName } from "./step-commands/step-files";
import type { WorkspaceSnapshot } from "./step-commands/workspace-status";

/** The skills the pipeline cannot run without. */
const SKILLS = [
  "general-questioner",
  "step-1-req-refinement",
  "step-2-architecture",
  "step-3-implementation-detail",
  "step-4-deliverables",
  "step-4-deliverables-api-contract",
  "step-4-deliverables-migrations",
  "step-4-deliverables-prototype",
  "step-4-deliverables-refined-prd",
  "step-4-deliverables-trd",
  "step-5-dev-plan",
];

const isThere = (target: string) =>
  stat(/*turbopackIgnore: true*/ target).then(
    () => true,
    () => false,
  );

/** Entries of a folder; a folder that does not exist has none. */
async function entriesOf(dir: string, recursive = false) {
  try {
    return await readdir(/*turbopackIgnore: true*/ dir, { withFileTypes: true, recursive });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

/** What the chronological check needs to know about a workspace. Throws when the folder cannot be read. */
export async function readWorkspace(rootDirectory: string): Promise<WorkspaceSnapshot> {
  if (!(await stat(/*turbopackIgnore: true*/ rootDirectory)).isDirectory()) throw new Error("Not a folder.");

  const join = (...parts: string[]) => path.join(/*turbopackIgnore: true*/ rootDirectory, ...parts);
  const aicontext = join(".aicontext");

  const skills = await Promise.all(SKILLS.map((skill) => isThere(join(".claude", "skills", skill, "SKILL.md"))));
  const files = (await entriesOf(aicontext)).filter((entry) => entry.isFile()).map((entry) => entry.name);

  const wanted = files.filter((name) => name === REQUIREMENT_FILE || parseStepFileName(name)?.subStep === "C");
  const contents = await Promise.all(
    wanted.map(async (name) => {
      const bytes = await readFile(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ aicontext, name));
      // Hashed as bytes, like `sha256sum`, which the skills use.
      return [name, { text: bytes.toString("utf8"), sha256: createHash("sha256").update(bytes).digest("hex") }] as const;
    }),
  );

  /** All files below a folder, relative to it, with `/` separators. */
  const filesBelow = async (dir: string) =>
    (await entriesOf(dir, true))
      .filter((entry) => entry.isFile())
      .map((entry) => path.relative(dir, path.join(entry.parentPath, entry.name)).split(path.sep).join("/"));

  return {
    hasSkills: skills.every(Boolean),
    hasAicontext: await isThere(aicontext),
    files,
    contents: Object.fromEntries(contents),
    deliverables: await filesBelow(join(".aicontext", "step-4-deliverables")),
    devPlan: await filesBelow(join(".aicontext", "step-5-dev-plan")),
  };
}
