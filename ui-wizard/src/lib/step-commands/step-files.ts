/**
 * File names of the step loop in `.aicontext/`. Each step keeps its files in a folder of its own;
 * the requirement of step 0 stays at the top of `.aicontext/`.
 * The rules live in agents/.claude/skills/general-questioner/SKILL.md, "Used by steps 1 to 3".
 *
 *   step-<step>-<step-description>/S<step><nn><subStep>-<step-description>-<output-name>.json
 *
 * A step file's name is that path, relative to `.aicontext/`, with `/` separators.
 *
 * `<nn>` is a counter that grows by one for every file of the step, so a plain sort is the order of events.
 */
import type { StepNumber, SubStep, WizardStep } from "./wizard-step";

export type { StepNumber, SubStep, WizardStep };

/** The PRD text pasted in ui-wizard. Input of step 1. */
export const REQUIREMENT_FILE = "S0-requirement.md";

export const STEPS = {
  1: { skill: "step-1-req-refinement", description: "req-refinement", resultName: "prd" },
  2: { skill: "step-2-architecture", description: "architecture", resultName: "design" },
  3: { skill: "step-3-implementation-detail", description: "implementation-detail", resultName: "guideline" },
} as const satisfies Record<StepNumber, { skill: string; description: string; resultName: string }>;

export function leadingZero(value: number, digits = 2): string {
  return String(value).padStart(digits, "0");
}

/** The folder of a step's files inside `.aicontext/`, such as `step-1-req-refinement`. */
export const stepFolder = (step: StepNumber) => `step-${step}-${STEPS[step].description}`;

export const STEP_FOLDERS = ([1, 2, 3] as const).map(stepFolder);

/** The path of a step file inside `.aicontext/`, such as `step-1-req-refinement/S101A-req-refinement-wizard-questions.json`. */
export function stepFileName(step: StepNumber, counter: number, subStep: SubStep): string {
  const { description, resultName } = STEPS[step];
  const output = subStep === "A" ? "wizard-questions" : subStep === "B" ? "wizard-submissions" : resultName;
  return `${stepFolder(step)}/S${step}${leadingZero(counter)}${subStep}-${description}-${output}.json`;
}

export function wizardStepFileName(next: WizardStep): string {
  return stepFileName(next.step, next.counter, next.subStep);
}

export type StepFile = WizardStep & { name: string };

const STEP_FILE = /^(step-[123]-[a-z-]+)\/S([123])(\d{2})([ABC])-[a-z-]+\.json$/;

/**
 * Reads the path of a step file inside `.aicontext/`; null for any other file, also for a step file outside its
 * step's folder (such as one left at the top of `.aicontext/` by an older version).
 */
export function parseStepFileName(fileName: string): StepFile | null {
  const name = fileName.replaceAll("\\", "/");
  const match = STEP_FILE.exec(name);
  if (!match) return null;
  const step = Number(match[2]) as StepNumber;
  if (match[1] !== stepFolder(step)) return null;
  return { name, step, counter: Number(match[3]), subStep: match[4] as SubStep };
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
