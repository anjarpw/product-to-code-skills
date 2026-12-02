"use client";

import type { WorkspaceStatus } from "@/lib/step-commands/workspace-status";
import { substepConfig } from "@/lib/configuration";
import { generateDevPlan } from "../actions";
import { RunOptions, useRunChoice } from "./run-options";
import { ActionGoal } from "./action-goal";
import { Stage, useAction, type StageContext } from "./stage";

export default function DevPlanStage({ step5, context }: { step5: WorkspaceStatus["step5"]; context: StageContext }) {
  const { pending, error, run } = useAction(context.onResult);
  const { isDone } = step5;
  const run5 = substepConfig(5, "run");
  const { choice, change } = useRunChoice(run5, "5");

  return (
    <Stage title="Step 5: development plan" mark={isDone ? "complete" : "warning"}>
      <ActionGoal action={run5} />
      {isDone ? (
        <p>The plan has been generated.</p>
      ) : (
        <>
          <RunOptions run={run5} choice={choice} onChange={change} disabled={pending || context.isBusy} />
          <button type="button" onClick={() => run(() => generateDevPlan(context.rootDirectory, choice))} disabled={pending || context.isBusy}>
            Generate the plan
          </button>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </Stage>
  );
}
