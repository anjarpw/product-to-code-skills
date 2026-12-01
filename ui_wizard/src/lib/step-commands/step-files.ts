/**
 * File names of the step loop in `.aicontext/`.
 * The rules live in vibe_coding/.claude/skills/general-questioner/SKILL.md, "Used by steps 1 to 3".
 *
 *   S<step><nn><subStep>-<step-description>-<output-name>.json
 *
 * `<nn>` is a counter that grows by one for every file of the step, so a plain sort is the order of events.
 */
import type { StepNumber, SubStep, WizardStep } from "./wizard-step";

export type { StepNumber, SubStep, WizardStep };

/** The PRD text pasted in ui-wizard. Input of step 1. */
export const REQUIREMENT_FILE = "S0-requirement.md";

export const STEPS = {
  1: { skill: "step-1-extract-prd", description: "req-refinement", resultName: "prd" },
  2: { skill: "step-2-architecturize", description: "architecture", resultName: "design" },
  3: { skill: "step-3-refined-technical-guideline", description: "tech-guideline", resultName: "implementation" },
} as const satisfies Record<StepNumber, { skill: string; description: string; resultName: string }>;

export function leadingZero(value: number, digits = 2): string {
  return String(value).padStart(digits, "0");
}

export function stepFileName(step: StepNumber, counter: number, subStep: SubStep): string {
  const { description, resultName } = STEPS[step];
  const output = subStep === "A" ? "wizard-questions" : subStep === "B" ? "wizard-submissions" : resultName;
  return `S${step}${leadingZero(counter)}${subStep}-${description}-${output}.json`;
}

export function wizardStepFileName(next: WizardStep): string {
  return stepFileName(next.step, next.counter, next.subStep);
}

export type StepFile = WizardStep & { name: string };

const STEP_FILE = /^S([123])(\d{2})([ABC])-[a-z-]+\.json$/;

/** Reads a file name of the loop; null for any other file. A path is cut down to its last segment. */
export function parseStepFileName(fileName: string): StepFile | null {
  const name = fileName.split(/[\\/]/).pop() ?? "";
  const match = STEP_FILE.exec(name);
  if (!match) return null;
  return { name, step: Number(match[1]) as StepNumber, counter: Number(match[2]), subStep: match[3] as SubStep };
}

/** The files of one step, oldest first. */
export function filesOfStep(step: StepNumber, fileNames: string[]): StepFile[] {
  return fileNames
    .map(parseStepFileName)
    .filter((file): file is StepFile => file !== null && file.step === step)
    .sort((a, b) => a.counter - b.counter);
}

/** The latest file of a given kind in a step (for example the latest B), or undefined. */
export function latestFile(step: StepNumber, subStep: SubStep, fileNames: string[]): StepFile | undefined {
  return filesOfStep(step, fileNames).findLast((file) => file.subStep === subStep);
}

/** The files to delete before redoing a step: its own and those of all later steps, which were built from it. */
export function filesToDeleteForRedo(step: StepNumber, fileNames: string[]): string[] {
  return fileNames.filter((name) => (parseStepFileName(name)?.step ?? 0) >= step);
}

/** How many answer files (B) the step has: the number of rounds the user has answered. */
export function countAnswers(step: StepNumber, fileNames: string[]): number {
  return filesOfStep(step, fileNames).filter((file) => file.subStep === "B").length;
}
