"use client";

import { useEffect, useState } from "react";
import { JsonView } from "@/components/json-view";
import { LinkedText } from "@/components/linked-text";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { getFile } from "./actions";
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

/** A JSON file, formatted for reading or as plain JSON. The choice is remembered for all files. */
function JsonContent({ json }: { json: unknown }) {
  const [mode, setMode] = useLocalStorage("ui-wizard-json-mode");
  const isPlain = mode === "plain";

  return (
    <>
      <div className={styles.switch} role="group" aria-label="How to show the JSON">
        <button type="button" aria-pressed={!isPlain} onClick={() => setMode("view")}>
          View
        </button>
        <button type="button" aria-pressed={isPlain} onClick={() => setMode("plain")}>
          Plain JSON
        </button>
      </div>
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

/** The content of one file of `.aicontext/`, read each time the tab is shown. */
export default function FileTab({ rootDirectory, filePath }: { rootDirectory: string; filePath: string }) {
  const [file, setFile] = useState<{ text: string } | { error: string } | null>(null);

  useEffect(() => {
    let isCurrent = true;
    getFile(rootDirectory, filePath)
      .catch(() => ({ error: "Could not reach the server." }))
      .then((next) => isCurrent && setFile(next));
    return () => {
      isCurrent = false;
    };
  }, [rootDirectory, filePath]);

  if (!file) return <p>Opening...</p>;
  if ("error" in file) return <p role="alert">{file.error}</p>;

  const json = parseJson(filePath, file.text);
  return (
    <>
      <p>.aicontext/{filePath}</p>
      {json === undefined ? (
        <pre className={styles.fileContent}>
          <LinkedText text={file.text} />
        </pre>
      ) : (
        <JsonContent json={json} />
      )}
    </>
  );
}
