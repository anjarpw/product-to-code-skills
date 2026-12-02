/** The files of a workspace grouped by stage, each group locked, incomplete or complete. */
import { REQUIREMENT_FILE, parseStepFileName } from "./step-files";
import { namesOf, type AicontextFile, type WorkspaceStatus } from "./workspace-status";

/** `locked`: an earlier group is not complete. `warning`: something is still missing here. */
export type GroupState = "locked" | "warning" | "complete";

/** The kinds of file that can be opened, for now. */
export const isViewable = (filePath: string) => /.(md|json)$/i.test(filePath);

/** Which stage a group stands for. Code matches on this; the title is only for display. */
export type GroupId = "setup" | "step-0" | "step-1" | "step-2" | "step-3" | "step-4" | "step-5" | "other";

export type FileGroup = {
  id: GroupId;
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
  /** `isShort`: show only the file name, for the step folders whose group already says which folder it is. */
  const listed = (found: AicontextFile[], folder = "", isShort = false) =>
    [...found]
      .sort((a, b) => (a.name < b.name ? -1 : 1))
      .map(({ name, updatedAt }) => ({ name: isShort ? (name.split("/").pop() ?? name) : name, updatedAt, path: isViewable(name) ? folder + name : undefined }));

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
      id: "setup",
      title: "Setup",
      state: isSetUp ? "complete" : "warning",
      files: [
        { name: "/.claude", isMissing: missingSetup.some((item) => item.startsWith(".claude")) },
        { name: "/.aicontext", isMissing: missingSetup.includes(".aicontext") },
      ],
    },
    {
      id: "step-0",
      title: "Step 0: Ideation",
      state: state(isSetUp, isStep0Done),
      files: hasRequirement ? listed(requirement) : [{ name: REQUIREMENT_FILE, isMissing: true }],
    },
    ...steps.map(({ step, state: stepState }) => ({
      id: `step-${step}` as GroupId,
      title: `Step ${step}:\n${stepDescription[step]}`,
      state: state(isSetUp && isStep0Done && stepState !== "blocked", stepState === "done"),
      files: listed(files.filter((file) => parseStepFileName(file.name)?.step === step), "", true),
    })),
    {
      id: "step-4",
      title: "Step 4:\nsupporting documents",
      state: state(step4.isUnlocked, step4.isRequiredDone),
      files: listed(step4.files, "step-4-deliverables/"),
    },
    { id: "step-5", title: "Step 5:\nTask Planning", state: state(step5.isUnlocked, step5.isDone), files: listed(step5.files, "step-5-dev-plan/") },
  ];

  const others = namesOf(files).filter((name) => name !== REQUIREMENT_FILE && !parseStepFileName(name));
  if (others.length > 0) groups.push({ id: "other", title: "Other files", files: listed(files.filter((file) => others.includes(file.name))) });
  return groups;
}

/** The step to work on: the first that is not complete, or the last when all are. */
export const currentStepOf = (status: WorkspaceStatus): GroupId =>
  fileGroups(status).find((group) => group.state && group.state !== "complete")?.id ?? "step-5";
