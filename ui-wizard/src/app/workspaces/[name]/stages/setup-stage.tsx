"use client";

import { setUpWorkspace } from "../actions";
import { substepConfig } from "@/lib/configuration";
import { ActionGoal } from "./action-goal";
import { Stage, useAction, type StageContext } from "./stage";

export default function SetupStage({ missing, context }: { missing: string[]; context: StageContext }) {
  const { pending, error, run } = useAction(context.onResult);

  return (
    <Stage title="Setup" mark="warning">
      <ActionGoal action={substepConfig("setup", "setup")} />
      <p>Missing: {missing.join(", ")}</p>
      <button type="button" onClick={() => run(() => setUpWorkspace(context.rootDirectory))} disabled={pending}>
        {pending ? "Creating..." : "Create the folders"}
      </button>
      {error && <p role="alert">{error}</p>}
    </Stage>
  );
}
