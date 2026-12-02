"use client";

import { setUpWorkspace } from "../actions";
import { StepGoal } from "./step-goal";
import { Stage, useAction, type StageContext } from "./stage";

export default function SetupStage({ missing, context }: { missing: string[]; context: StageContext }) {
  const { pending, error, run } = useAction(context.onResult);

  return (
    <Stage title="Setup" mark="warning">
      <StepGoal step="setup" />
      <p>Missing: {missing.join(", ")}</p>
      <button type="button" onClick={() => run(() => setUpWorkspace(context.rootDirectory))} disabled={pending}>
        {pending ? "Creating..." : "Create the folders"}
      </button>
      {error && <p role="alert">{error}</p>}
    </Stage>
  );
}
