/** The files of a workspace grouped by stage, each group locked, incomplete or complete. */
import { REQUIREMENT_FILE, parseStepFileName } from "./step-files";
import type { WorkspaceStatus } from "./workspace-status";

/** `locked`: an earlier group is not complete. `warning`: something is still missing here. */
export type GroupState = "locked" | "warning" | "complete";

export type FileGroup = {
  title: string;
  /** Absent for files that belong to no stage. */
  state?: GroupState;
  files: { name: string; isMissing?: boolean }[];
};

const state = (isUnlocked: boolean, isComplete: boolean): GroupState =>
  !isUnlocked ? "locked" : isComplete ? "complete" : "warning";

export function fileGroups(status: WorkspaceStatus): FileGroup[] {
  const { missingSetup, files, steps, step4, step5 } = status;
  const named = (names: string[]) => [...names].sort().map((name) => ({ name }));

  const isSetUp = missingSetup.length === 0;
  const hasRequirement = files.includes(REQUIREMENT_FILE);
  // A step 1 run from a terminal reads its PRD elsewhere, so a finished step 1 also settles step 0.
  const isStep0Done = hasRequirement || steps[0].state === "done";

  const groups: FileGroup[] = [
    {
      title: "Setup",
      state: isSetUp ? "complete" : "warning",
      files: [
        { name: "/.claude", isMissing: missingSetup.some((item) => item.startsWith(".claude")) },
        { name: "/.aicontext", isMissing: missingSetup.includes(".aicontext") },
      ],
    },
    {
      title: "Step 0",
      state: state(isSetUp, isStep0Done),
      files: hasRequirement ? [{ name: REQUIREMENT_FILE }] : [{ name: REQUIREMENT_FILE, isMissing: true }],
    },
    ...steps.map(({ step, state: stepState }) => ({
      title: `Step ${step}`,
      state: state(isSetUp && isStep0Done && stepState !== "blocked", stepState === "done"),
      files: named(files.filter((name) => parseStepFileName(name)?.step === step)),
    })),
    {
      title: "Step 4",
      state: state(step4.isUnlocked, step4.deliverables.every((deliverable) => deliverable.state !== "missing")),
      files: named(step4.files),
    },
    { title: "Step 5", state: state(step5.isUnlocked, step5.isDone), files: named(step5.files) },
  ];

  const others = files.filter((name) => name !== REQUIREMENT_FILE && !parseStepFileName(name));
  if (others.length > 0) groups.push({ title: "Other files", files: named(others) });
  return groups;
}
