"use client";

import { useEffect, useState } from "react";
import { stepTitle } from "@/lib/step-commands/workspace-status";
import styles from "../../page.module.css";
import { getWorkspaceStatus, setUpWorkspace, type StatusResult } from "./actions";

const unreachable = (): StatusResult => ({ error: "Could not reach the server." });

const MARKS = { done: "✅", todo: "▶️", stale: "⚠️", invalid: "⚠️", blocked: "🔒", missing: "⬜", "not-needed": "➖" };

/** The chronological check of one workspace. */
export default function WorkspaceProgress({ rootDirectory }: { rootDirectory: string }) {
  const [result, setResult] = useState<StatusResult | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    getWorkspaceStatus(rootDirectory)
      .catch(unreachable)
      .then((next) => isCurrent && setResult(next));
    return () => {
      isCurrent = false;
    };
  }, [rootDirectory]);

  async function run(action: (dir: string) => Promise<StatusResult>) {
    setPending(true);
    setResult(await action(rootDirectory).catch(unreachable));
    setPending(false);
  }

  const refresh = (
    <button type="button" onClick={() => run(getWorkspaceStatus)} disabled={pending}>
      Check again
    </button>
  );

  if (!result) return <p>Checking...</p>;
  if ("error" in result) {
    return (
      <>
        <p role="alert">{result.error}</p>
        {refresh}
      </>
    );
  }

  const { missingSetup, steps, step4, step5 } = result.status;

  // Nothing else can be judged before the folders exist.
  if (missingSetup.length > 0) {
    return (
      <section className={styles.checklist}>
        <h2>Setup</h2>
        <p>Missing: {missingSetup.join(", ")}</p>
        <button type="button" onClick={() => run(setUpWorkspace)} disabled={pending}>
          {pending ? "Creating..." : "Create them"}
        </button>
        {refresh}
      </section>
    );
  }

  return (
    <section className={styles.checklist}>
      <p>{MARKS.done} Setup: .claude and .aicontext are there.</p>

      <ol>
        {steps.map(({ step, state, detail, action }) => (
          <li key={step}>
            {MARKS[state]} <strong>{stepTitle(step)}</strong>
            <p>{detail}</p>
            {action && <p>Next: {action}</p>}
          </li>
        ))}
      </ol>

      <h2>
        {step4.isUnlocked ? "" : `${MARKS.blocked} `}Step 4: deliverables
      </h2>
      {!step4.isUnlocked && <p>Complete steps 1 to 3 first.</p>}
      <ul>
        {step4.deliverables.map(({ key, label, state }) => (
          <li key={key}>
            {MARKS[state]} {label}
            {state === "not-needed" && " (not needed for this design)"}
            {state === "done" && !step4.isUnlocked && " (file exists, may be out of date)"}
          </li>
        ))}
      </ul>

      <h2>
        {step5.isUnlocked ? (step5.isDone ? `${MARKS.done} ` : `${MARKS.todo} `) : `${MARKS.blocked} `}Step 5: development plan
      </h2>
      <p>
        {!step5.isUnlocked
          ? "Complete steps 1 to 3 and every needed deliverable first."
          : step5.isDone
            ? "The plan has been generated."
            : "Next: generate the development plan."}
      </p>

      {refresh}
    </section>
  );
}
