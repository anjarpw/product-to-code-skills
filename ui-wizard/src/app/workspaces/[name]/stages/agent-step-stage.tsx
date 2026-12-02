"use client";

import { configuration, substepConfig } from "@/lib/configuration";
import { stepTitle, type StepStatus } from "@/lib/step-commands/workspace-status";
import { runStep } from "../actions";
import QuestionForm from "./question-form";
import { RunOptions, useRunChoice } from "./run-options";
import { ActionGoal } from "./action-goal";
import { Stage, useAction, type StageContext } from "./stage";
import styles from "../workspace.module.css";

type Tag = { label: string; tone: "gray" | "blue" | "green" | "orange" | "red" };

/** The status as a tag. A running agent always counts as in progress. */
function tagOf({ state, progress }: StepStatus, isBusy: boolean): Tag {
  if (isBusy) return { label: "In progress", tone: "blue" };
  if (state === "done") return { label: "Done", tone: "green" };
  if (state === "stale") return { label: "Out of date", tone: "orange" };
  if (state === "invalid") return { label: "Invalid", tone: "red" };
  if (state === "blocked") return { label: "Waiting", tone: "gray" };
  return progress === "in-progress" ? { label: "In progress", tone: "blue" } : { label: "Not started", tone: "gray" };
}

const MARKS = { done: "complete", todo: "warning", stale: "warning", invalid: "warning", blocked: "locked" } as const;

type Props = { status: StepStatus; context: StageContext };

/** Steps 1 to 3: run the agent, answer its questions, run it again until it concludes. */
export default function AgentStepStage({ status, context }: Props) {
  const { step, state, detail, next, file } = status;
  const { pending, error, run } = useAction(context.onResult);
  const tag = tagOf(status, context.isBusy);
  // Before the answers the agent asks (substep A); after them it concludes or asks more (substep C).
  const subStep = detail.startsWith("Answers saved") ? "C" : "A";
  const { choice, change } = useRunChoice(substepConfig(step, subStep), `${step}${subStep}`);

  return (
    <Stage title={stepTitle(step)} mark={MARKS[state]}>
      <p className={styles.statusLine}>
        <span className={styles.tag} data-tone={tag.tone}>
          {tag.label}
        </span>
        {status.progress !== "not-started" && <span className={styles.statusDetail}>{detail}</span>}
      </p>
      {next === "run" && (
        <>
          <ActionGoal action={substepConfig(step, subStep)} text={state === "stale" || state === "invalid" ? configuration.messages.redo : undefined} />
          <RunOptions run={substepConfig(step, subStep)} choice={choice} onChange={change} disabled={pending || context.isBusy} />
          <button type="button" onClick={() => run(() => runStep(context.rootDirectory, step, choice))} disabled={pending || context.isBusy}>
            Run Agent
          </button>
        </>
      )}
      {/* The key starts the form over when a newer questions file appears. */}
      {next === "answer" && !context.isBusy && (
        <>
          <ActionGoal action={substepConfig(step, "B")} />
          <QuestionForm key={file} step={step} context={context} />
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </Stage>
  );
}
