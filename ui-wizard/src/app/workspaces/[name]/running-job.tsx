"use client";

import { useEffect, useState } from "react";
import type { Job } from "@/lib/step-commands/workspace-status";
import styles from "./workspace.module.css";

const minutes = (ms: number) => {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
};

/** What Claude is doing now, with a timer that ticks between the status polls. */
export function RunningJob({ job }: { job: Job }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div role="status" className={styles.telemetry}>
      <p>
        ⏳ Claude is working on: {job.label}
        {job.startedAt && <> ({minutes(now - job.startedAt)})</>}
      </p>
      {job.activity && <p>{job.activity}</p>}
      {!!job.toolCalls && (
        <p>
          {job.toolCalls} tool calls, {job.turns} turns
        </p>
      )}
    </div>
  );
}
