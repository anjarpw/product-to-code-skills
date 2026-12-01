"use client";

import { useEffect, useState } from "react";
import { getFile } from "./actions";
import styles from "./workspace.module.css";

/** JSON is indented for reading; anything else is shown as it is. */
function readable(filePath: string, text: string): string {
  if (!filePath.endsWith(".json")) return text;
  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return text;
  }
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
  return (
    <>
      <p>.aicontext/{filePath}</p>
      <pre className={styles.fileContent}>{readable(filePath, file.text)}</pre>
    </>
  );
}
