"use client";

import { stepTitle, type StepStatus } from "@/lib/step-commands/workspace-status";
import { runStep } from "../actions";
import QuestionForm from "./question-form";
import { Stage, useAction, type StageContext } from "./stage";

const MARKS = { done: "complete", todo: "warning", stale: "warning", invalid: "warning", blocked: "locked" } as const;

type Props = { status: StepStatus; context: StageContext };

/** Steps 1 to 3: run the agent, answer its questions, run it again until it concludes. */
export default function AgentStepStage({ status, context }: Props) {
  const { step, state, detail, action, next, file } = status;
  const { pending, error, run } = useAction(context.onResult);

  return (
    <Stage title={stepTitle(step)} mark={MARKS[state]}>
      <p>{detail}</p>
      {next === "run" && (
        <button type="button" onClick={() => run(() => runStep(context.rootDirectory, step))} disabled={pending || context.isBusy}>
          {action}
        </button>
      )}
      {/* The key starts the form over when a newer questions file appears. */}
      {next === "answer" && !context.isBusy && <QuestionForm key={file} step={step} context={context} />}
      {error && <p role="alert">{error}</p>}
    </Stage>
  );
}
