"use client";

import type { WorkspaceStatus } from "@/lib/step-commands/workspace-status";
import { generateDevPlan } from "../actions";
import { StepGoal } from "./step-goal";
import { Stage, useAction, type StageContext } from "./stage";

export default function DevPlanStage({ step5, context }: { step5: WorkspaceStatus["step5"]; context: StageContext }) {
  const { pending, error, run } = useAction(context.onResult);
  const { isDone } = step5;

  return (
    <Stage title="Step 5: development plan" mark={isDone ? "complete" : "warning"}>
      <StepGoal step={5} />
      {isDone ? (
        <p>The plan has been generated.</p>
      ) : (
        <button type="button" onClick={() => run(() => generateDevPlan(context.rootDirectory))} disabled={pending || context.isBusy}>
          Generate the plan
        </button>
      )}
      {error && <p role="alert">{error}</p>}
    </Stage>
  );
}
