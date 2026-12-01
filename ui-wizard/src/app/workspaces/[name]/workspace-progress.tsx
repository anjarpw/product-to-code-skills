"use client";

import { fileGroups } from "@/lib/step-commands/file-groups";
import { REQUIREMENT_FILE } from "@/lib/step-commands/step-files";
import type { StatusResult, WorkspaceStatus } from "@/lib/step-commands/workspace-status";
import AgentStepStage from "./stages/agent-step-stage";
import DeliverablesStage from "./stages/deliverables-stage";
import DevPlanStage from "./stages/dev-plan-stage";
import RequirementStage from "./stages/requirement-stage";
import SetupStage from "./stages/setup-stage";
import type { StageContext } from "./stages/stage";

type Props = {
  rootDirectory: string;
  /** The latest status; null until the first answer. */
  result: StatusResult | null;
  onResult: (result: StatusResult) => void;
};

/** The one stage to work on: the first that is not complete, or the last when all are. */
function CurrentStage({ status, context }: { status: WorkspaceStatus; context: StageContext }) {
  // The same stages and states as the sidebar.
  const current = fileGroups(status).find((group) => group.state && group.state !== "complete")?.title;

  if (current === "Setup") return <SetupStage missing={status.missingSetup} context={context} />;
  if (current === "Step 0") {
    return <RequirementStage hasFile={status.files.some((file) => file.name === REQUIREMENT_FILE)} context={context} />;
  }
  const step = status.steps.find((candidate) => current === `Step ${candidate.step}`);
  if (step) return <AgentStepStage key={step.step} status={step} context={context} />;
  if (current === "Step 4") return <DeliverablesStage step4={status.step4} context={context} />;
  return <DevPlanStage step5={status.step5} context={context} />;
}

export default function WorkspaceProgress({ rootDirectory, result, onResult }: Props) {
  if (!result) return <p>Checking...</p>;
  if ("error" in result) return <p role="alert">{result.error}</p>;

  const { status, job } = result;
  const context: StageContext = { rootDirectory, onResult, isBusy: job?.state === "running" };

  return (
    <>
      {job?.state === "running" && <p role="status">⏳ Claude is working on: {job.label}. This can take several minutes.</p>}
      {job?.state === "failed" && (
        <p role="alert">
          {job.label} failed: {job.message}
        </p>
      )}

      <CurrentStage status={status} context={context} />
    </>
  );
}
