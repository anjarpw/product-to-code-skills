"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { StatusResult } from "@/lib/step-commands/workspace-status";
import { unreachable } from "../use-workspace-status";
import { StatusIcon, type StatusKind } from "../status-icon";
import styles from "../workspace.module.css";

/** What every stage needs to act on the workspace. */
export type StageContext = {
  rootDirectory: string;
  /** True while Claude runs: nothing else may be started. */
  isBusy: boolean;
  onResult: (result: StatusResult) => void;
};

/** The sentence a stage shows under its heading, set by whoever shows the stage. */
export const NarrationContext = createContext<string | undefined>(undefined);

/** One stage of the pipeline. */
export function Stage({ title, mark, children }: { title: string; mark: StatusKind; children: ReactNode }) {
  const narration = useContext(NarrationContext);
  return (
    <section className={styles.stage}>
      <h2>
        <StatusIcon kind={mark} /> {title}
      </h2>
      {narration && <p className={styles.narration}>{narration}</p>}
      {children}
    </section>
  );
}

/** Runs a server action, keeps its error on screen, and passes a new status up. */
export function useAction(onResult: StageContext["onResult"]) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<StatusResult>): Promise<boolean> {
    setPending(true);
    setError(null);
    const result = await action().catch(unreachable);
    setPending(false);
    // Kept apart from the status, or the next poll would remove the message at once.
    if ("error" in result) setError(result.error);
    else onResult(result);
    return !("error" in result);
  }

  return { pending, error, run };
}
