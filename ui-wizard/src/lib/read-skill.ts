import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { SKILLS } from "./skills";

// Relative to ui-wizard, where npm starts the server: the skills the workspaces are set up from.
const SKILLS_SOURCE = "../agents/.claude/skills";

/** The text of a skill's SKILL.md, or null for a name that is not a known skill or has no file. */
export async function readSkill(skill: string): Promise<string | null> {
  // Only the skills listed in the configuration: the name never becomes a path of its own.
  if (!SKILLS.includes(skill)) return null;
  return readFile(/*turbopackIgnore: true*/ path.resolve(/*turbopackIgnore: true*/ SKILLS_SOURCE, skill, "SKILL.md"), "utf8").catch(() => null);
}
