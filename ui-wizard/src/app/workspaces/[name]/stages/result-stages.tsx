"use client";

import { stepConfig } from "@/lib/configuration";
import type { GroupId } from "@/lib/step-commands/file-groups";
import { latestFile, REQUIREMENT_FILE, type StepNumber } from "@/lib/step-commands/step-files";
import type { WorkspaceStatus } from "@/lib/step-commands/workspace-status";
import { useOpenTab } from "../open-tab";
import styles from "../workspace.module.css";
import { Stage } from "./stage";

/** The step a group id stands for in the configuration. */
export const configOf = (id: GroupId) => (id === "setup" ? stepConfig("setup") : stepConfig(Number(id.replace("step-", ""))));

/** "Step 2: Software architecture", or "Setup". */
export const stageTitle = (id: GroupId) => (id === "setup" ? "Setup" : `Step ${id.replace("step-", "")}: ${configOf(id).title}`);

/** The file that shows what a finished step produced, as a path under `.aicontext/`, or null when there is none. */
export function resultFileOf(id: GroupId, status: WorkspaceStatus): string | null {
  const names = status.files.map((file) => file.name);
  if (id === "step-0") return names.includes(REQUIREMENT_FILE) ? REQUIREMENT_FILE : null;
  if (id === "step-1" || id === "step-2" || id === "step-3") return latestFile(Number(id.slice(5)) as StepNumber, "C", names)?.name ?? null;
  if (id === "step-5") return status.step5.hasIndex ? "step-5-dev-plan/index.md" : status.step5.planState === "ready" ? "step-5-dev-plan/task-breakdown-plan.json" : null;
  return null;
}

/** A step that is done: a congratulation, and a link that opens what it produced. */
export function CompleteStage({ id, status }: { id: GroupId; status: WorkspaceStatus }) {
  const openTab = useOpenTab();
  const result = resultFileOf(id, status);

  return (
    <Stage title={stageTitle(id)} mark="complete">
      <p>{configOf(id).narration?.complete ?? "Congratulations! This step is complete."}</p>
      {result && (
        <p>
          {openTab ? (
            <button type="button" className={styles.resultLink} onClick={() => openTab(result)}>
              Open the result: {result.split("/").pop()} →
            </button>
          ) : (
            <code>{result}</code>
          )}
        </p>
      )}
    </Stage>
  );
}

/** A step that cannot start yet: why, and a way back to the step that can. */
export function LockedStage({ id, current, onGoToCurrent }: { id: GroupId; current: GroupId; onGoToCurrent: () => void }) {
  return (
    <Stage title={stageTitle(id)} mark="locked">
      <p>{configOf(id).narration?.locked ?? "Locked: complete the earlier steps first."}</p>
      <button type="button" onClick={onGoToCurrent}>
        Go to {stageTitle(current)}
      </button>
    </Stage>
  );
}
