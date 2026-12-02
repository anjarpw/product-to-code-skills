"use client";

import { useEffect, useState } from "react";
import { DialogBox } from "@/components/dialog-box";
import { getFile } from "./actions";
import styles from "./workspace.module.css";

/** What `<file>.meta.json` holds: the run that made or last changed the file. Every field may be absent. */
type RunMeta = {
  label?: string;
  state?: string;
  message?: string;
  startedAt?: string;
  endedAt?: string;
  durationSeconds?: number;
  model?: string;
  requestedModel?: string | null;
  effort?: string | null;
  mcpServers?: { name: string; status: string }[];
  tools?: string[];
  totalTokens?: number;
  tokens?: {
    input: number;
    output: number;
    cacheRead: number;
    cacheWrite: number;
    total: number;
    isFinal: boolean;
  };
  costUsd?: number;
  toolCalls?: number;
  turns?: number;
  command?: string[];
  query?: string;
  logs?: { at: string; event?: unknown; text?: string; stderr?: string }[];
};

const META_SUFFIX = ".meta.json";
const number = (value: number) => value.toLocaleString("en-US");
const time = (iso?: string) =>
  iso ? new Date(iso).toLocaleString() : "unknown";
const duration = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** A short description of one log line. */
function describeLog(entry: NonNullable<RunMeta["logs"]>[number]): string {
  if (entry.stderr !== undefined) return `stderr: ${entry.stderr.trim()}`;
  if (entry.text !== undefined) return entry.text;
  const event = entry.event as {
    type?: string;
    subtype?: string;
    message?: { content?: { type?: string; name?: string; text?: string }[] };
  };
  const kind = [event?.type, event?.subtype].filter(Boolean).join(" / ");
  const blocks = event?.message?.content ?? [];
  const parts = Array.isArray(blocks)
    ? blocks
        .map((block) =>
          block.type === "tool_use"
            ? `tool ${block.name}`
            : block.type === "text"
              ? `text: ${String(block.text ?? "").slice(0, 120)}`
              : block.type,
        )
        .filter(Boolean)
    : [];
  return parts.length ? `${kind}: ${parts.join(", ")}` : kind || "event";
}

/**
 * A button that opens the log of the run that wrote a file of `.aicontext`, from its `<file>.meta.json`.
 * Shows nothing when the file has no log (written by hand, or before logs were kept).
 */
export function RunLogButton({
  rootDirectory,
  filePath,
}: {
  rootDirectory: string;
  filePath: string;
}) {
  const [meta, setMeta] = useState<RunMeta | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setMeta(null);
    if (filePath.endsWith(META_SUFFIX)) return;
    let isCurrent = true;
    getFile(rootDirectory, filePath + META_SUFFIX)
      .then((result) => {
        if (!isCurrent || "error" in result) return;
        const value: unknown = JSON.parse(result.text.replace(/^﻿/, ""));
        if (
          typeof value === "object" &&
          value !== null &&
          !Array.isArray(value)
        )
          setMeta(value as RunMeta);
      })
      .catch(() => {});
    return () => {
      isCurrent = false;
    };
  }, [rootDirectory, filePath]);

  if (!meta) return null;
  const { tokens } = meta;
  const servers = meta.mcpServers ?? [];

  return (
    <>
      <button
        type="button"
        className={styles.runLogButton}
        onClick={() => setIsOpen(true)}
        title="How this file was made: the Claude run that wrote it"
      >
        Run log
      </button>
      <DialogBox
        title="Run log"
        isClosed={!isOpen}
        onClose={() => setIsOpen(false)}
      >
        <div className={styles.jobBody}>
          <p className={styles.jobLabel}>{meta.label ?? filePath}</p>
          <dl className={styles.runFacts}>
            <dt>State</dt>
            <dd>{meta.state ?? "unknown"}</dd>
            {meta.message && (
              <>
                <dt>Message</dt>
                <dd>{meta.message}</dd>
              </>
            )}
            <dt>Started</dt>
            <dd>{time(meta.startedAt)}</dd>
            <dt>Ended</dt>
            <dd>{time(meta.endedAt)}</dd>
            {meta.durationSeconds !== undefined && (
              <>
                <dt>Duration</dt>
                <dd>{duration(meta.durationSeconds)}</dd>
              </>
            )}
            <dt>Model</dt>
            <dd>
              {meta.model ?? "unknown"}
              {meta.requestedModel && (
                <span className={styles.factNote}>
                  {" "}
                  (requested {meta.requestedModel})
                </span>
              )}
            </dd>
            <dt>Effort</dt>
            <dd>{meta.effort ?? "CLI default"}</dd>
            <dt>Tokens</dt>
            <dd>
              {number(tokens?.total ?? meta.totalTokens ?? 0)}
              {tokens && (
                <span className={styles.factNote}>
                  {" "}
                  (input {number(tokens.input)} · cache read{" "}
                  {number(tokens.cacheRead)} · cache write{" "}
                  {number(tokens.cacheWrite)} · output {number(tokens.output)})
                </span>
              )}
            </dd>
            {meta.costUsd !== undefined && (
              <>
                <dt>Cost</dt>
                <dd>${meta.costUsd.toFixed(4)}</dd>
              </>
            )}
            <dt>Activity</dt>
            <dd>
              {meta.toolCalls ?? 0} tool calls, {meta.turns ?? 0} turns
            </dd>
            <dt>MCP</dt>
            <dd>
              {servers.length
                ? servers
                    .map((server) => `${server.name} (${server.status})`)
                    .join(", ")
                : "none"}
            </dd>
          </dl>
          {!!meta.tools?.length && (
            <details className={styles.runTools}>
              <summary>{meta.tools.length} tools</summary>
              <ul>
                {meta.tools.map((tool) => (
                  <li key={tool}>{tool}</li>
                ))}
              </ul>
            </details>
          )}
          {(meta.command || meta.query) && (
            <details className={styles.runTools}>
              <summary>Command and prompt</summary>
              {meta.command && (
                <pre className={styles.runLogPre}>{meta.command.join(" ")}</pre>
              )}
              {meta.query && (
                <pre className={styles.runLogPre}>{meta.query}</pre>
              )}
            </details>
          )}
          {!!meta.logs?.length && (
            <details className={styles.runTools}>
              <summary>{meta.logs.length} log lines</summary>
              <ol className={styles.runLogLines}>
                {meta.logs.map((entry, index) => (
                  <li key={index}>
                    <time>{new Date(entry.at).toLocaleTimeString()}</time>{" "}
                    {describeLog(entry)}
                  </li>
                ))}
              </ol>
            </details>
          )}
        </div>
      </DialogBox>
    </>
  );
}
