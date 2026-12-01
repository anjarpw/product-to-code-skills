/**
 * The state machine of steps 1 to 3. It reads the file names in `.aicontext/` and returns the WizardStep
 * that comes next. Nothing is stored: the counter is the highest counter of the step plus one.
 *
 *   no file        -> { A }  the agent writes the first questions
 *   latest is A    -> { B }  ui-wizard plays the wizard and saves the answers as this file
 *   latest is B    -> { C }  the agent concludes (writes C), or falls back to more questions (writes A)
 *   latest is C    -> the next step starts; after step 3, step 4 is chosen by the user
 */
import { REQUIREMENT_FILE, filesOfStep } from "./step-files";
import type { WizardStep } from "./wizard-step";

export type NextAction =
  /** `actor` says who writes the file: the agent for A and C, ui-wizard for B. */
  | (WizardStep & { actor: "agent" | "user" })
  | { actor: "none"; reason: "need-requirement" | "ready-for-step-4" };

export function nextAction(fileNames: string[]): NextAction {
  for (const step of [1, 2, 3] as const) {
    const files = filesOfStep(step, fileNames);
    const latest = files.at(-1);
    const counter = (latest?.counter ?? 0) + 1;

    if (!latest) {
      if (step === 1 && !fileNames.includes(REQUIREMENT_FILE)) return { actor: "none", reason: "need-requirement" };
      return { step, subStep: "A", counter, actor: "agent" };
    }
    if (latest.subStep === "A") return { step, subStep: "B", counter, actor: "user" };
    if (latest.subStep === "B") return { step, subStep: "C", counter, actor: "agent" };
    // latest is C: this step is done
  }
  return { actor: "none", reason: "ready-for-step-4" };
}
