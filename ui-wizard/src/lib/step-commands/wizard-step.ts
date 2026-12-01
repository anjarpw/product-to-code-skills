/**
 * The shared model of the step loop. A WizardStep names one file in `.aicontext/`:
 *
 *   { step: 1, subStep: "A", counter: 3 }  ->  S103A-req-refinement-wizard-questions.json
 *
 *   A  the agent writes questions
 *   B  ui-wizard saves the user's answers
 *   C  the agent concludes: it writes the output (C), or, if something is still open, more questions (A)
 *
 * Two places use it:
 *  - `nextAction` returns the WizardStep that comes next.
 *  - The agent ends every run by replying with the WizardStep of the file it wrote, as one line of JSON.
 */
export type StepNumber = 1 | 2 | 3;
export type SubStep = "A" | "B" | "C";

export type WizardStep = {
  step: StepNumber;
  subStep: SubStep;
  /** Two-digit counter in the file name, shared by all files of the step. Grows by one per file. */
  counter: number;
};

export function isWizardStep(value: unknown): value is WizardStep {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    (v.step === 1 || v.step === 2 || v.step === 3) &&
    (v.subStep === "A" || v.subStep === "B" || v.subStep === "C") &&
    Number.isInteger(v.counter) &&
    (v.counter as number) >= 1
  );
}

/** Sentence for the prompt: tells the agent the exact reply format, with the values to expect. */
export function replyInstruction(options: WizardStep[]): string {
  const shown = options.map((o) => JSON.stringify({ step: o.step, subStep: o.subStep, counter: o.counter }));
  return [
    `Reply with only this JSON on one line, naming the file you wrote: ${shown.join(" or ")}.`,
    `If you cannot write the file, reply with {"error":"<reason>"} and write nothing.`,
  ].join(" ");
}
