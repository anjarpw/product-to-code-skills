"use client";

import type { WorkspaceStatus } from "@/lib/step-commands/workspace-status";
import { generateDeliverable } from "../actions";
import { StatusIcon } from "../status-icon";
import { StepGoal } from "./step-goal";
import { Stage, useAction, type StageContext } from "./stage";
import styles from "../workspace.module.css";

const KINDS = { done: "complete", missing: "missing", "not-needed": "optional" } as const;

/** Step 4: a checklist of documents, generated one at a time in any order. */
export default function DeliverablesStage({ step4, context }: { step4: WorkspaceStatus["step4"]; context: StageContext }) {
  const { pending, error, run } = useAction(context.onResult);
  const { deliverables } = step4;

  return (
    <Stage title="Step 4: deliverables" mark="warning">
      <StepGoal step={4} />
      <ul className={styles.deliverables}>
        {deliverables.map(({ key, label, state }) => (
          <li key={key}>
            <span>
              <StatusIcon kind={KINDS[state]} /> {label}
              {state === "not-needed" && " (not needed for this design)"}
            </span>
            {state === "missing" && (
              <button type="button" onClick={() => run(() => generateDeliverable(context.rootDirectory, key))} disabled={pending || context.isBusy}>
                Generate
              </button>
            )}
          </li>
        ))}
      </ul>
      {error && <p role="alert">{error}</p>}
    </Stage>
  );
}
