/** The files of a workspace grouped by stage, each group locked, incomplete or complete. */
import { REQUIREMENT_FILE, parseStepFileName } from "./step-files";
import { namesOf, type AicontextFile, type WorkspaceStatus } from "./workspace-status";

/** `locked`: an earlier group is not complete. `warning`: something is still missing here. */
export type GroupState = "locked" | "warning" | "complete";

/** The kinds of file that can be opened, for now. */
export const isViewable = (filePath: string) => /.(md|json)$/i.test(filePath);

export type FileGroup = {
  title: string;
  /** Absent for files that belong to no stage. */
  state?: GroupState;
  /** `path` is relative to `.aicontext/`; entries without one cannot be opened. */
  files: { name: string; path?: string; isMissing?: boolean; updatedAt?: string }[];
};

const state = (isUnlocked: boolean, isComplete: boolean): GroupState =>
  !isUnlocked ? "locked" : isComplete ? "complete" : "warning";

export function fileGroups(status: WorkspaceStatus): FileGroup[] {
  const { missingSetup, files, steps, step4, step5 } = status;
  const listed = (found: AicontextFile[], folder = "") =>
    [...found]
      .sort((a, b) => (a.name < b.name ? -1 : 1))
      .map(({ name, updatedAt }) => ({ name, updatedAt, path: isViewable(name) ? folder + name : undefined }));

  const isSetUp = missingSetup.length === 0;
  const requirement = files.filter((file) => file.name === REQUIREMENT_FILE);
  const hasRequirement = requirement.length > 0;
  // A step 1 run from a terminal reads its PRD elsewhere, so a finished step 1 also settles step 0.
  const isStep0Done = hasRequirement || steps[0].state === "done";

  const stepDescription: Record<number, string> = {
    1: "Product Requirement",
    2: "Software Architecture",
    3: "Technical Implementation"
  }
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
      title: "Step 0: Ideation",
      state: state(isSetUp, isStep0Done),
      files: hasRequirement ? listed(requirement) : [{ name: REQUIREMENT_FILE, isMissing: true }],
    },
    ...steps.map(({ step, state: stepState }) => ({
      title: `Step ${step}:\n${stepDescription[step]}`,
      state: state(isSetUp && isStep0Done && stepState !== "blocked", stepState === "done"),
      files: listed(files.filter((file) => parseStepFileName(file.name)?.step === step)),
    })),
    {
      title: "Step 4:\nsupporting documents",
      state: state(step4.isUnlocked, step4.deliverables.every((deliverable) => deliverable.state !== "missing")),
      files: listed(step4.files, "step-4-deliverables/"),
    },
    { title: "Step 5:\nTask Planning", state: state(step5.isUnlocked, step5.isDone), files: listed(step5.files, "step-5-dev-plan/") },
  ];

  const others = namesOf(files).filter((name) => name !== REQUIREMENT_FILE && !parseStepFileName(name));
  if (others.length > 0) groups.push({ title: "Other files", files: listed(files.filter((file) => others.includes(file.name))) });
  return groups;
}
