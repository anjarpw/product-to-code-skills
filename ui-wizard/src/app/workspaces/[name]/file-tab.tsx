"use client";

import { useEffect, useState, type ReactNode } from "react";
import { CodeView } from "@/components/code-view/CodeView";
import { JsonTree } from "@/components/json-tree/JsonTree";
import { JsonView } from "@/components/json-view";
import { LinkedText } from "@/components/linked-text";
import { Markdown } from "@/components/markdown/Markdown";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { getClaudeFile, getFile } from "./actions";
import { claudePathOf, claudeTab, isClaudeTab, useOpenTab } from "./open-tab";
import { OpenPageLink } from "./open-page-link";
import { RunLogButton } from "./run-log";
import styles from "./workspace.module.css";

/** The parsed value, or undefined when the file is not JSON that can be read. */
function parseJson(filePath: string, text: string): unknown {
  if (!filePath.toLowerCase().endsWith(".json")) return undefined;
  try {
    return JSON.parse(text.replace(/^﻿/, ""));
  } catch {
    return undefined;
  }
}

/** The file's path, then what changes how it is shown (a switcher, if any), then a separator line. */
function FileHeader({ label, pageHref, children }: { label: string; pageHref?: string; children?: ReactNode }) {
  return (
    <>
      <div className={styles.fileHeader}>
        <p className={styles.filePath}>{label}</p>
        <div className={styles.headerActions}>
          {children}
          {pageHref && <OpenPageLink href={pageHref} />}
        </div>
      </div>
      <hr className={styles.separator} />
    </>
  );
}

/** A two-way switch between the formatted view and the plain text. */
function Switch({ label, plainLabel, isPlain, onChange }: { label: string; plainLabel: string; isPlain: boolean; onChange: (isPlain: boolean) => void }) {
  return (
    <div className={styles.switch} role="group" aria-label={label}>
      <button type="button" aria-pressed={!isPlain} onClick={() => onChange(false)}>
        View
      </button>
      <button type="button" aria-pressed={isPlain} onClick={() => onChange(true)}>
        {plainLabel}
      </button>
    </div>
  );
}

/** A JSON file, formatted for reading or as plain JSON. The choice is remembered for all files. */
function JsonContent({ label, json, pageHref, extra }: { label: string; json: unknown; pageHref?: string; extra?: ReactNode }) {
  const [mode, setMode] = useLocalStorage("ui-wizard-json-mode");
  const isPlain = mode === "plain";

  return (
    <>
      <FileHeader label={label} pageHref={pageHref}>
        <Switch label="How to show the JSON" plainLabel="Plain JSON" isPlain={isPlain} onChange={(plain) => setMode(plain ? "plain" : "view")} />
        {extra}
      </FileHeader>
      {isPlain ? (
        <JsonTree value={json} renderText={(value) => <LinkedText text={value} />} />
      ) : (
        <JsonView json={json} />
      )}
    </>
  );
}

/** A Markdown file, formatted for reading or as plain text. */
function MarkdownContent({
  label,
  text,
  pageHref,
  baseDir,
  extra,
}: {
  label: string;
  text: string;
  pageHref?: string;
  /** More actions for the header, such as the run log button. */
  extra?: ReactNode;
  /** The file's folder under `.claude`, so that its relative links can be followed. */
  baseDir?: string;
}) {
  const [isPlain, setIsPlain] = useState(false);
  const openTab = useOpenTab();

  return (
    <>
      <FileHeader label={label} pageHref={pageHref}>
        <Switch label="How to show the Markdown" plainLabel="Plain text" isPlain={isPlain} onChange={setIsPlain} />
        {extra}
      </FileHeader>
      {isPlain ? (
        <pre className={styles.fileContent}>
          <LinkedText text={text} />
        </pre>
      ) : (
        <Markdown text={text} baseDir={baseDir} onOpenPath={openTab ? (target) => openTab(claudeTab(target)) : undefined} />
      )}
    </>
  );
}

/** The content of one file of `.aicontext/`, read each time the tab is shown. */
export default function FileTab({
  rootDirectory,
  filePath,
  showPageLink = true,
}: {
  rootDirectory: string;
  filePath: string;
  /** False on the page of its own, where the link would lead to itself. */
  showPageLink?: boolean;
}) {
  const [file, setFile] = useState<{ text: string } | { error: string } | null>(null);

  useEffect(() => {
    let isCurrent = true;
    (isClaudeTab(filePath) ? getClaudeFile(claudePathOf(filePath)) : getFile(rootDirectory, filePath))
      .catch(() => ({ error: "Could not reach the server." }))
      .then((next) => isCurrent && setFile(next));
    return () => {
      isCurrent = false;
    };
  }, [rootDirectory, filePath]);

  if (!file) return <p>Opening...</p>;
  if ("error" in file) return <p role="alert">{file.error}</p>;

  // A file of `.claude`: its links are relative to its own folder, and its page is at /agent-claude/<path>.
  if (isClaudeTab(filePath)) {
    const claudePath = claudePathOf(filePath);
    const label = `.claude/${claudePath}`;
    const pageHref = showPageLink ? `/agent-claude/${claudePath.split("/").map(encodeURIComponent).join("/")}` : undefined;
    const claudeJson = parseJson(claudePath, file.text);
    if (claudeJson !== undefined) return <JsonContent label={label} json={claudeJson} pageHref={pageHref} />;
    if (claudePath.toLowerCase().endsWith(".md")) {
      const baseDir = claudePath.split("/").slice(0, -1).join("/");
      return <MarkdownContent label={label} text={file.text} baseDir={baseDir} pageHref={pageHref} />;
    }
    return (
      <>
        <FileHeader label={label} pageHref={pageHref} />
        {/\.tsx?$/i.test(claudePath) ? <CodeView text={file.text} /> : <pre className={styles.fileContent}>{file.text}</pre>}
      </>
    );
  }

  // A file of `.aicontext`: its page is at /aicontext/<path>?root=<the workspace folder>.
  const label = `.aicontext/${filePath}`;
  const pageHref = showPageLink ? `/aicontext/${filePath.split("/").map(encodeURIComponent).join("/")}?root=${encodeURIComponent(rootDirectory)}` : undefined;
  const runLog = <RunLogButton rootDirectory={rootDirectory} filePath={filePath} />;
  const json = parseJson(filePath, file.text);
  if (json !== undefined) return <JsonContent label={label} json={json} pageHref={pageHref} extra={runLog} />;
  if (filePath.toLowerCase().endsWith(".md")) return <MarkdownContent label={label} text={file.text} pageHref={pageHref} extra={runLog} />;

  return (
    <>
      <FileHeader label={label} pageHref={pageHref}>
        {runLog}
      </FileHeader>
      <pre className={styles.fileContent}>
        <LinkedText text={file.text} />
      </pre>
    </>
  );
}
