"use client";

import { useEffect, useState } from "react";
import { stepTitle } from "@/lib/step-commands/workspace-status";
import styles from "../../page.module.css";
import { getWorkspaceStatus, setUpWorkspace, type StatusResult } from "./actions";

const unreachable = (): StatusResult => ({ error: "Could not reach the server." });

const MARKS = { done: "✅", todo: "▶️", stale: "⚠️", invalid: "⚠️", blocked: "🔒", missing: "⬜", "not-needed": "➖" };

const POLL_MS = 5000;

/** Asks the server for the status now, and again every few seconds while the page is shown. */
function useWorkspaceStatus(rootDirectory: string) {
  const [result, setResult] = useState<StatusResult | null>(null);

  useEffect(() => {
    let isCurrent = true;
    let timer: ReturnType<typeof setTimeout> | undefined;

    // The next request is planned after this one ends, so slow checks never pile up.
    async function poll() {
      const next = await getWorkspaceStatus(rootDirectory).catch(unreachable);
      if (!isCurrent) return;
      setResult(next);
      timer = setTimeout(poll, POLL_MS);
    }

    poll();
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [rootDirectory]);

  return [result, setResult] as const;
}

/** The chronological check of one workspace. */
export default function WorkspaceProgress({ rootDirectory }: { rootDirectory: string }) {
  const [result, setResult] = useWorkspaceStatus(rootDirectory);
  const [pending, setPending] = useState(false);
  const [setupError, setSetupError] = useState<string | null>(null);

  async function setUp() {
    setPending(true);
    setSetupError(null);
    const next = await setUpWorkspace(rootDirectory).catch(unreachable);
    // Kept apart from `result`, or the next poll would remove the message at once.
    if ("error" in next) setSetupError(next.error);
    else setResult(next);
    setPending(false);
  }

  if (!result) return <p>Checking...</p>;
  if ("error" in result) return <p role="alert">{result.error}</p>;

  const { missingSetup, steps, step4, step5 } = result.status;

  // Nothing else can be judged before the folders exist.
  if (missingSetup.length > 0) {
    return (
      <section className={styles.checklist}>
        <h2>Setup</h2>
        <p>Missing: {missingSetup.join(", ")}</p>
        <button type="button" onClick={setUp} disabled={pending}>
          {pending ? "Creating..." : "Create them"}
        </button>
        {setupError && <p role="alert">{setupError}</p>}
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
    </section>
  );
}
