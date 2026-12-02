"use client";

import { useEffect, useState, type ReactNode } from "react";
import { JsonView } from "@/components/json-view";
import { LinkedText } from "@/components/linked-text";
import { Markdown } from "@/components/markdown/Markdown";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { getFile, getSkill } from "./actions";
import { isSkillTab, skillOf } from "./open-tab";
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
function FileHeader({ label, children }: { label: string; children?: ReactNode }) {
  return (
    <>
      <div className={styles.fileHeader}>
        <p className={styles.filePath}>{label}</p>
        {children}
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
function JsonContent({ filePath, json }: { filePath: string; json: unknown }) {
  const [mode, setMode] = useLocalStorage("ui-wizard-json-mode");
  const isPlain = mode === "plain";

  return (
    <>
      <FileHeader label={`.aicontext/${filePath}`}>
        <Switch label="How to show the JSON" plainLabel="Plain JSON" isPlain={isPlain} onChange={(plain) => setMode(plain ? "plain" : "view")} />
      </FileHeader>
      {isPlain ? (
        <pre className={styles.fileContent}>
          <LinkedText text={JSON.stringify(json, null, 2)} />
        </pre>
      ) : (
        <JsonView json={json} />
      )}
    </>
  );
}

/** A Markdown file, formatted for reading or as plain text. */
function MarkdownContent({ label, text, pageHref }: { label: string; text: string; pageHref?: string }) {
  const [isPlain, setIsPlain] = useState(false);

  return (
    <>
      <FileHeader label={label}>
        <div className={styles.headerActions}>
          {pageHref && (
            <a href={pageHref} target="_blank" rel="noreferrer" className={styles.openPage}>
              Open in a new page ↗
            </a>
          )}
          <Switch label="How to show the Markdown" plainLabel="Plain text" isPlain={isPlain} onChange={setIsPlain} />
        </div>
      </FileHeader>
      {isPlain ? (
        <pre className={styles.fileContent}>
          <LinkedText text={text} />
        </pre>
      ) : (
        <Markdown text={text} />
      )}
    </>
  );
}

/** The content of one file of `.aicontext/`, read each time the tab is shown. */
export default function FileTab({ rootDirectory, filePath }: { rootDirectory: string; filePath: string }) {
  const [file, setFile] = useState<{ text: string } | { error: string } | null>(null);

  useEffect(() => {
    let isCurrent = true;
    (isSkillTab(filePath) ? getSkill(skillOf(filePath)) : getFile(rootDirectory, filePath))
      .catch(() => ({ error: "Could not reach the server." }))
      .then((next) => isCurrent && setFile(next));
    return () => {
      isCurrent = false;
    };
  }, [rootDirectory, filePath]);

  if (!file) return <p>Opening...</p>;
  if ("error" in file) return <p role="alert">{file.error}</p>;

  if (isSkillTab(filePath)) {
    const skill = skillOf(filePath);
    return <MarkdownContent label={`.claude/skills/${skill}/SKILL.md`} text={file.text} pageHref={`/skills/${skill}`} />;
  }

  const json = parseJson(filePath, file.text);
  if (json !== undefined) return <JsonContent filePath={filePath} json={json} />;
  if (filePath.toLowerCase().endsWith(".md")) return <MarkdownContent label={`.aicontext/${filePath}`} text={file.text} />;

  return (
    <>
      <FileHeader label={`.aicontext/${filePath}`} />
      <pre className={styles.fileContent}>
        <LinkedText text={file.text} />
      </pre>
    </>
  );
}
