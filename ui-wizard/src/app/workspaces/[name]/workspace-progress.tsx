"use client";

import { useEffect, useRef } from "react";
import { currentStepOf, fileGroups, type GroupId } from "@/lib/step-commands/file-groups";
import { REQUIREMENT_FILE } from "@/lib/step-commands/step-files";
import type { StatusResult, WorkspaceStatus } from "@/lib/step-commands/workspace-status";
import { stopRun } from "./actions";
import { RunFacts, RunningJob } from "./running-job";
import AgentStepStage from "./stages/agent-step-stage";
import DeliverablesStage from "./stages/deliverables-stage";
import DevPlanStage from "./stages/dev-plan-stage";
import RequirementStage from "./stages/requirement-stage";
import { CompleteStage, configOf, LockedStage, stageTitle } from "./stages/result-stages";
import SetupStage from "./stages/setup-stage";
import { NarrationContext, type StageContext } from "./stages/stage";
import styles from "./workspace.module.css";

type Props = {
  rootDirectory: string;
  /** The latest status; null until the first answer. */
  result: StatusResult | null;
  onResult: (result: StatusResult) => void;
  /** The step the user clicked in the sidebar, or null to follow the current one. */
  viewedStep: GroupId | null;
  onViewStep: (id: GroupId | null) => void;
};

type StageProps = { id: GroupId; status: WorkspaceStatus; context: StageContext; onView: (id: GroupId | null) => void };

/** What can be done in a step now. */
function actionStage({ id, status, context, onView }: StageProps) {
  if (id === "setup") return <SetupStage missing={status.missingSetup} context={context} />;
  if (id === "step-0") {
    return <RequirementStage hasFile={status.files.some((file) => file.name === REQUIREMENT_FILE)} context={context} />;
  }
  const step = status.steps.find((candidate) => id === `step-${candidate.step}`);
  if (step) return <AgentStepStage key={step.step} status={step} context={context} />;
  if (id === "step-4") return <DeliverablesStage step4={status.step4} context={context} />;

  // Step 5 does not wait for the optional documents (such as the prototype): they can be made from step 4.
  const hasOptionalLeft = status.step4.deliverables.some((deliverable) => deliverable.state === "missing");
  return (
    <>
      <DevPlanStage step5={status.step5} context={context} />
      {hasOptionalLeft && (
        <button type="button" className={styles.revisit} onClick={() => onView("step-4")}>
          ← Revisit step 4: some optional documents are not made yet
        </button>
      )}
    </>
  );
}

/**
 * One step, told according to its state (the same states as the sidebar):
 * locked says why and where to go, in progress shows what to do now, complete congratulates and links to the result.
 * Step 4 shows its checklist when complete, so that more documents can still be made.
 */
function StepStage({ id, status, context, onView }: StageProps) {
  const state = fileGroups(status).find((group) => group.id === id)?.state;

  if (state === "locked") return <LockedStage id={id} current={currentStepOf(status)} onGoToCurrent={() => onView(null)} />;
  if (state === "complete" && id !== "step-4") return <CompleteStage id={id} status={status} />;

  const narration = state === "warning" ? configOf(id).narration?.inProgress : undefined;
  return <NarrationContext.Provider value={narration}>{actionStage({ id, status, context, onView })}</NarrationContext.Provider>;
}

function Stages({ status, context, viewedStep, onViewStep }: { status: WorkspaceStatus; context: StageContext } & Pick<Props, "viewedStep" | "onViewStep">) {
  const current = currentStepOf(status);

  // When the work moves on to another step, the page follows it.
  const previous = useRef(current);
  useEffect(() => {
    if (previous.current === current) return;
    previous.current = current;
    onViewStep(null);
  }, [current, onViewStep]);

  const shown = viewedStep ?? current;
  return (
    <>
      {shown !== current && (
        <button type="button" className={styles.revisit} onClick={() => onViewStep(null)}>
          ← Back to {stageTitle(current)}
        </button>
      )}
      <StepStage id={shown} status={status} context={context} onView={onViewStep} />
    </>
  );
}

export default function WorkspaceProgress({ rootDirectory, result, onResult, viewedStep, onViewStep }: Props) {
  if (!result) return <p>Checking...</p>;
  if ("error" in result) return <p role="alert">{result.error}</p>;

  const { status, job } = result;
  const context: StageContext = { rootDirectory, onResult, isBusy: job?.state === "running" };

  return (
    <>
      {job?.state === "running" && (
        <RunningJob
          job={job}
          onStop={async () => {
            const next = await stopRun(rootDirectory).catch(() => null);
            if (next && !("error" in next)) onResult(next);
          }}
        />
      )}
      {job?.state === "failed" && (
        <p role="alert">
          {job.label} failed: {job.message}
        </p>
      )}
      {job?.state === "stopped" && (
        <p role="status">
          {job.label} was stopped. {job.message}
        </p>
      )}
      {/* What the last run used, as Claude reported it. */}
      {job && job.state !== "running" && (
        <details className={styles.lastRun}>
          <summary>
            Last run: {job.label}, {job.tokens ? `${job.tokens.total.toLocaleString("en-US")} tokens` : "no tokens reported"}
          </summary>
          <RunFacts job={job} />
        </details>
      )}

      <Stages status={status} context={context} viewedStep={viewedStep} onViewStep={onViewStep} />
    </>
  );
}
