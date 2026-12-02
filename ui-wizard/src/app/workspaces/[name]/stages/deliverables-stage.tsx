"use client";

import { deliverableConfig, stepConfig } from "@/lib/configuration";
import type { Deliverable, WorkspaceStatus } from "@/lib/step-commands/workspace-status";
import { generateDeliverable } from "../actions";
import { StatusIcon } from "../status-icon";
import { RunOptions, useRunChoice } from "./run-options";
import { ActionGoal } from "./action-goal";
import { Stage, useAction, type StageContext } from "./stage";
import styles from "../workspace.module.css";

const KINDS = { done: "complete", missing: "missing", "not-needed": "optional" } as const;

type RowProps = { item: Deliverable; context: StageContext; pending: boolean; start: (key: Deliverable["key"], choice: { model: string; effort: string }) => void };

/** One deliverable, with the model and effort of its own run when it can still be generated. */
function DeliverableRow({ item: { key, label, state }, context, pending, start }: RowProps) {
  const run = deliverableConfig(key);
  const { choice, change } = useRunChoice(run, key);

  return (
    <li>
      <strong className={styles.deliverableName}>
        <StatusIcon kind={KINDS[state]} /> {label}
        {state === "not-needed" && " (not needed for this design)"}{" "}
        <span className={styles.tag} data-tone={run.requiredForStep5 ? "orange" : "gray"}>
          {run.requiredForStep5 ? "Required for step 5" : "Optional"}
        </span>
      </strong>
      {/* What this action does, and the skill it starts from: each deliverable has its own. */}
      <ActionGoal action={run} />
      {state === "missing" && (
        <div className={styles.rowActions}>
          <RunOptions run={run} choice={choice} onChange={change} disabled={pending || context.isBusy} />
          <button type="button" onClick={() => start(key, choice)} disabled={pending || context.isBusy}>
            Generate
          </button>
        </div>
      )}
    </li>
  );
}

/** Step 4: a checklist of documents, generated one at a time in any order. */
export default function DeliverablesStage({ step4, context }: { step4: WorkspaceStatus["step4"]; context: StageContext }) {
  const { pending, error, run } = useAction(context.onResult);
  const { deliverables } = step4;

  return (
    <Stage title="Step 4: deliverables" mark={step4.isRequiredDone ? "complete" : "warning"}>
      <p>{stepConfig(4).intro}</p>
      <ul className={styles.deliverables}>
        {deliverables.map((item) => (
          <DeliverableRow key={item.key} item={item} context={context} pending={pending} start={(key, choice) => run(() => generateDeliverable(context.rootDirectory, key, choice))} />
        ))}
      </ul>
      {error && <p role="alert">{error}</p>}
    </Stage>
  );
}
