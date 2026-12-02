import "server-only";
import { createHash } from "node:crypto";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { PLAN_FILE } from "./step-commands/dev-plan";
import { REQUIREMENT_FILE, STEP_FOLDERS, parseStepFileName } from "./step-commands/step-files";
import type { AicontextFile, WorkspaceSnapshot } from "./step-commands/workspace-status";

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

/** A run writes `<file>.meta.json` next to each file it makes: how it was made, hidden from the listings. */
export const isMetaFile = (name: string) => name.endsWith(".meta.json");

/** Entries of a folder, without meta files; a folder that does not exist has none. */
async function entriesOf(dir: string, recursive = false) {
  try {
    // A run's `<file>.meta.json` records how a file was made; it is not a file of the workspace.
    return (await readdir(/*turbopackIgnore: true*/ dir, { withFileTypes: true, recursive })).filter((entry) => !isMetaFile(entry.name));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

/**
 * The files the step loop reads: those at the top of `.aicontext/` (the requirement of step 0) and those in the
 * folders of steps 1 to 3, named by their path inside `.aicontext/` with `/` separators.
 */
export async function aicontextFileNames(aicontext: string): Promise<string[]> {
  const top = (await entriesOf(aicontext)).filter((entry) => entry.isFile()).map((entry) => entry.name);
  const inFolders = await Promise.all(
    STEP_FOLDERS.map(async (folder) =>
      (await entriesOf(path.join(/*turbopackIgnore: true*/ aicontext, folder))).filter((entry) => entry.isFile()).map((entry) => `${folder}/${entry.name}`),
    ),
  );
  return [...top, ...inFolders.flat()];
}

/** One file with its hash and times. The bytes are returned too, so that nothing is read twice. */
async function describe(filePath: string, name: string): Promise<{ file: AicontextFile; bytes: Buffer }> {
  const [bytes, info] = await Promise.all([
    readFile(/*turbopackIgnore: true*/ filePath),
    stat(/*turbopackIgnore: true*/ filePath),
  ]);
  const file = {
    name,
    sha256: createHash("sha256").update(bytes).digest("hex"),
    createdAt: info.birthtimeMs > 0 ? info.birthtime.toISOString() : undefined,
    updatedAt: info.mtime.toISOString(),
  };
  return { file, bytes };
}

/** What the chronological check needs to know about a workspace. Throws when the folder cannot be read. */
export async function readWorkspace(rootDirectory: string): Promise<WorkspaceSnapshot> {
  if (!(await stat(/*turbopackIgnore: true*/ rootDirectory)).isDirectory()) throw new Error("Not a folder.");

  const join = (...parts: string[]) => path.join(/*turbopackIgnore: true*/ rootDirectory, ...parts);
  const aicontext = join(".aicontext");

  const skills = await Promise.all(SKILLS.map((skill) => isThere(join(".claude", "skills", skill, "SKILL.md"))));
  const names = await aicontextFileNames(aicontext);
  const found = await Promise.all(names.map((name) => describe(path.join(/*turbopackIgnore: true*/ aicontext, name), name)));
  const texts = found
    .filter(({ file }) => file.name === REQUIREMENT_FILE || parseStepFileName(file.name)?.subStep === "C")
    .map(({ file, bytes }) => [file.name, bytes.toString("utf8")]);

  /** All files below a folder, named relative to it, with `/` separators. */
  const filesBelow = async (dir: string) =>
    Promise.all(
      (await entriesOf(dir, true))
        .filter((entry) => entry.isFile())
        .map(async (entry) => {
          const filePath = path.join(entry.parentPath, entry.name);
          return (await describe(filePath, path.relative(dir, filePath).split(path.sep).join("/"))).file;
        }),
    );

  const devPlan = await filesBelow(join(".aicontext", "step-5-dev-plan"));
  // The plan of step 5 lists the stories whose folders the status checks.
  const plan = devPlan.some((file) => file.name === PLAN_FILE)
    ? await readFile(/*turbopackIgnore: true*/ join(".aicontext", "step-5-dev-plan", PLAN_FILE), "utf8").catch(() => undefined)
    : undefined;

  return {
    hasSkills: skills.every(Boolean),
    hasAicontext: await isThere(aicontext),
    files: found.map(({ file }) => file),
    texts: { ...Object.fromEntries(texts), ...(plan === undefined ? {} : { [`step-5-dev-plan/${PLAN_FILE}`]: plan }) },
    deliverables: await filesBelow(join(".aicontext", "step-4-deliverables")),
    devPlan,
  };
}
