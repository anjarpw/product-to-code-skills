/**
 * Which files of `.aicontext/` a run may read. From other steps, only their latest result (C):
 *
 *   step 1: the requirement          step 3: S1xxC, S2xxC
 *   step 2: S1xxC                    steps 4 and 5: the results the run names (`needs` in configuration.json)
 *
 * Steps 1 to 3 also read their own questions and answers.
 */
import { REQUIREMENT_FILE, latestFile, parseStepFileName, type StepNumber } from "./step-files";

export type RunInputs = {
  /** Files from outside the running step that it works from. */
  inputs: string[];
  /** Files it must not read. */
  excluded: string[];
};

export function runInputs(step: StepNumber | 4 | 5, files: string[], needs?: StepNumber[]): RunInputs {
  const earlier = needs ?? ([1, 2, 3] as const).filter((candidate) => candidate < step);
  const results = earlier.map((candidate) => {
    const result = latestFile(candidate, "C", files);
    if (!result) throw new Error(`Step ${candidate} has no result yet.`);
    return result.name;
  });
  const inputs = step === 1 ? files.filter((name) => name === REQUIREMENT_FILE) : results;

  const excluded = files.filter((name) => {
    if (inputs.includes(name)) return false;
    if (name === REQUIREMENT_FILE) return true;
    const file = parseStepFileName(name);
    return !!file && file.step !== step;
  });

  return { inputs, excluded };
}
