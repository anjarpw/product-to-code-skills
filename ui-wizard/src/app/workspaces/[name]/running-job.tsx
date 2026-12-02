"use client";

import { useEffect, useRef, useState } from "react";
import type { Job } from "@/lib/step-commands/workspace-status";
import styles from "./workspace.module.css";

const minutes = (ms: number) => {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
};

/**
 * What Claude is doing now, in a dialog box that opens as soon as a run starts and goes away when it ends.
 * The run goes on when the dialog is hidden; a small button then brings it back.
 */
export function RunningJob({ job }: { job: Job }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [isHidden, setIsHidden] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  // The timer ticks between the status polls.
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const element = dialog.current;
    if (!element || isHidden) return;
    element.showModal();
    return () => element.close();
  }, [isHidden]);

  const elapsed = job.startedAt ? minutes(now - job.startedAt) : null;

  return (
    <>
      {isHidden && (
        <button type="button" className={styles.showJob} onClick={() => setIsHidden(false)}>
          <span className={styles.spinner} aria-hidden /> {job.label} is running{elapsed && ` (${elapsed})`}: show progress
        </button>
      )}
      <dialog ref={dialog} className={styles.jobDialog} aria-labelledby="job-title" onCancel={() => setIsHidden(true)}>
        <div role="status" className={styles.jobBody}>
          <h2 id="job-title" className={styles.jobTitle}>
            <span className={styles.spinner} aria-hidden /> Claude is working
          </h2>
          <p className={styles.jobLabel}>
            {job.label}
            {elapsed && <span className={styles.jobTimer}>{elapsed}</span>}
          </p>
          <div className={styles.telemetry}>
            <p>{job.activity ?? "Waiting for Claude to start"}</p>
            <p>
              {job.toolCalls ?? 0} tool calls, {job.turns ?? 0} turns
            </p>
            {!!job.recent?.length && (
              <ul className={styles.recent} aria-label="Latest activity">
                {job.recent.slice(0, -1).map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            )}
          </div>
          <p className={styles.jobNote}>This can take several minutes. You can hide this box; the work continues.</p>
          <div className={styles.jobActions}>
            <button type="button" onClick={() => setIsHidden(true)}>
              Hide
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
