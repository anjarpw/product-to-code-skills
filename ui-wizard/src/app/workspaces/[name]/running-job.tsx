"use client";

import { useEffect, useState } from "react";
import { DialogBox } from "@/components/dialog-box";
import type { Job } from "@/lib/step-commands/workspace-status";
import styles from "./workspace.module.css";

const minutes = (ms: number) => {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
};

const number = (value: number) => value.toLocaleString("en-US");

/**
 * What the run used, as the server got it from the `claude` process: the model Claude reports, the effort the
 * server sent on the command line (Claude does not report it back), and the tokens Claude counted.
 */
export function RunFacts({ job }: { job: Job }) {
  const { tokens, requested } = job;
  return (
    <dl className={styles.runFacts}>
      <dt>Model</dt>
      <dd title="As Claude reports it in its own output">
        {job.model ?? "waiting for Claude"}
      </dd>
      <dt>Effort</dt>
      <dd title="As sent to Claude with --effort. Claude's output does not report the effort back.">
        {requested?.effort ?? "CLI default"}{" "}
        <span className={styles.factNote}>(sent)</span>
      </dd>
      <dt>Tokens</dt>
      <dd>
        {tokens ? (
          <>
            {number(tokens.total)}
            {!tokens.isFinal && (
              <span className={styles.factNote}> so far</span>
            )}
            <span className={styles.factNote}>
              {" "}
              (input {number(tokens.input)} · cache read{" "}
              {number(tokens.cacheRead)} · cache write{" "}
              {number(tokens.cacheWrite)} · output {number(tokens.output)})
            </span>
          </>
        ) : (
          "0"
        )}
      </dd>
      {job.costUsd !== undefined && (
        <>
          <dt>Cost</dt>
          <dd>${job.costUsd.toFixed(4)}</dd>
        </>
      )}
    </dl>
  );
}

/**
 * What Claude is doing now, in a dialog box that opens as soon as a run starts and goes away when it ends.
 * The run goes on when the dialog is hidden; a small button then brings it back. Stop ends the run.
 */
export function RunningJob({
  job,
  onStop,
}: {
  job: Job;
  onStop: () => Promise<void>;
}) {
  const [isHidden, setIsHidden] = useState(false);
  const [isStopping, setIsStopping] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  // The timer ticks between the status polls.
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  async function stop() {
    if (
      !window.confirm(
        `Stop "${job.label}"? Claude ends at once. Files it wrote so far are kept.`,
      )
    )
      return;
    setIsStopping(true);
    await onStop();
    setIsStopping(false);
  }

  const elapsed = job.startedAt ? minutes(now - job.startedAt) : null;

  return (
    <>
      {isHidden && (
        <button
          type="button"
          className={styles.showJob}
          onClick={() => setIsHidden(false)}
        >
          <span className={styles.spinner} aria-hidden /> {job.label} is running
          {elapsed && ` (${elapsed})`}: show progress
        </button>
      )}
      <DialogBox
        title={
          <>
            <span className={styles.spinner} aria-hidden /> Claude is working
          </>
        }
        isClosed={isHidden}
        onClose={() => setIsHidden(true)}
        style={{ width: "min(440px, 92vw)" }}
      >
        <div role="status" className={styles.jobBody}>
          <p className={styles.jobLabel}>
            {job.label}
            {elapsed && <span className={styles.jobTimer}>{elapsed}</span>}
          </p>
          <RunFacts job={job} />
          <div className={styles.telemetry}>
            <p>{job.activity ?? "Waiting for Claude to start"}</p>
            <p>
              {job.toolCalls ?? 0} tool calls, {job.turns ?? 0} turns
            </p>
            <RunTools job={job} />
            {!!job.recent?.length && (
              <ul className={styles.recent} aria-label="Latest activity">
                {job.recent.slice(0, -1).map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            )}
          </div>
          <p className={styles.jobNote}>
            This can take several minutes. You can hide this box with ✕; the
            work continues.
          </p>
          <div className={styles.jobActions}>
            <button
              type="button"
              className={styles.stopButton}
              onClick={stop}
              disabled={isStopping}
            >
              {isStopping ? "Stopping..." : "Stop"}
            </button>
          </div>
        </div>
      </DialogBox>
    </>
  );
}

/** The MCP servers and tools the run has, as Claude reports them when it starts. */
function RunTools({ job }: { job: Job }) {
  if (!job.tools && !job.mcpServers) return null;
  const servers = job.mcpServers ?? [];
  return (
    <details className={styles.runTools}>
      <summary>
        {job.tools?.length ?? 0} tools; MCP:{" "}
        {servers.length
          ? servers
              .map((server) => `${server.name} (${server.status})`)
              .join(", ")
          : "none"}
      </summary>
      <ul>
        {(job.tools ?? []).map((tool) => (
          <li key={tool}>{tool}</li>
        ))}
      </ul>
    </details>
  );
}
