"use client";

import { substepConfig } from "@/lib/configuration";
import type { WorkspaceStatus } from "@/lib/step-commands/workspace-status";
import { generateDevPlan, generateDevPlanIndex, generateStoryTasks } from "../actions";
import { useOpenTab } from "../open-tab";
import { StatusIcon } from "../status-icon";
import styles from "../workspace.module.css";
import { ActionGoal } from "./action-goal";
import { RunOptions, useRunChoice } from "./run-options";
import { Stage, useAction, type StageContext } from "./stage";

const DEV_PLAN = "step-5-dev-plan";

/**
 * Step 5 in three actions: plan the stories (A), write each story's tasks into its folder (B),
 * then write the index and the Jira CSV (C). After A, the stories are a checklist: a story is done when its
 * folder holds task files.
 */
export default function DevPlanStage({ step5, context }: { step5: WorkspaceStatus["step5"]; context: StageContext }) {
  const { pending, error, run } = useAction(context.onResult);
  const openTab = useOpenTab();
  const planRun = substepConfig(5, "A");
  const storyRun = substepConfig(5, "B");
  const indexRun = substepConfig(5, "C");
  const plan = useRunChoice(planRun, "5A");
  const story = useRunChoice(storyRun, "5B");
  const index = useRunChoice(indexRun, "5C");
  const isBusy = pending || context.isBusy;

  const { planState, stories, hasIndex } = step5;
  const doneCount = stories.filter((item) => item.taskFiles.length > 0).length;
  const areStoriesDone = stories.length > 0 && doneCount === stories.length;

  if (planState !== "ready") {
    return (
      <Stage title="Step 5: development plan" mark="warning">
        <ActionGoal action={planRun} />
        {planState === "invalid" && <p role="alert">The plan file is there, but it cannot be read as a plan. Run this again.</p>}
        <RunOptions run={planRun} choice={plan.choice} onChange={plan.change} disabled={isBusy} />
        <button type="button" onClick={() => run(() => generateDevPlan(context.rootDirectory, plan.choice))} disabled={isBusy}>
          {planRun.label}
        </button>
        {error && <p role="alert">{error}</p>}
      </Stage>
    );
  }

  return (
    <Stage title="Step 5: development plan" mark={step5.isDone ? "complete" : "warning"}>
      <ActionGoal action={storyRun} />
      <p className={styles.statusDetail}>
        {doneCount} of {stories.length} stories have their tasks.
      </p>
      {!areStoriesDone && <RunOptions run={storyRun} choice={story.choice} onChange={story.change} disabled={isBusy} />}

      <ul className={styles.storyList}>
        {stories.map((item) => {
          const isDone = item.taskFiles.length > 0;
          return (
            <li key={item.id}>
              <div className={styles.storyHead}>
                <StatusIcon kind={isDone ? "complete" : "missing"} />
                <span className={styles.storyCode}>{item.id}</span>
                <span className={styles.storyName}>{item.name}</span>
                {!isDone && (
                  <button type="button" onClick={() => run(() => generateStoryTasks(context.rootDirectory, item.id, story.choice))} disabled={isBusy}>
                    Write tasks
                  </button>
                )}
              </div>
              <div className={styles.storyFiles}>
                <code>{item.folder}/</code>
                {item.taskFiles.map((file) =>
                  openTab ? (
                    <button key={file} type="button" className={styles.resultLink} onClick={() => openTab(`${DEV_PLAN}/${file}`)}>
                      {file.split("/").pop()}
                    </button>
                  ) : (
                    <span key={file}>{file.split("/").pop()}</span>
                  ),
                )}
                {!isDone && <span className={styles.statusDetail}>no task files yet</span>}
              </div>
            </li>
          );
        })}
      </ul>

      {areStoriesDone && !hasIndex && (
        <>
          <ActionGoal action={indexRun} />
          <RunOptions run={indexRun} choice={index.choice} onChange={index.change} disabled={isBusy} />
          <button type="button" onClick={() => run(() => generateDevPlanIndex(context.rootDirectory, index.choice))} disabled={isBusy}>
            {indexRun.label}
          </button>
        </>
      )}
      {hasIndex && <p>The index and the Jira CSV are written.</p>}
      {error && <p role="alert">{error}</p>}
    </Stage>
  );
}
