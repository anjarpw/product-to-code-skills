"use client";

import { useState, type SubmitEvent } from "react";
import { DialogBox } from "@/components/dialog-box";
import {
  ancestorPaths,
  childrenByParent,
  mergeDirs,
  parentPath,
  type DirMap,
} from "@/lib/dir-map";
import { explore } from "./actions";
import styles from "./folder-dialog.module.css";
import { folderName, PathInput, withSeparator } from "./PathInput";

const LEVEL = 2;
/** How many folders above the current one the hierarchy shows. */
const SHOWN_ANCESTORS = 4;

type Props = {
  /** The chosen folder, or null when none is chosen yet. */
  value: string | null;
  onChange: (fullPath: string) => void;
  /** Class for the button that opens the dialog. */
  triggerClassName?: string;
};

/** A button that opens a dialog for choosing a folder on the server's machine. */
export function FolderDialog({ value, onChange, triggerClassName }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [dirs, setDirs] = useState<DirMap>({});
  /** The folder whose content is listed, and the one that Select chooses. */
  const [current, setCurrent] = useState("");
  const [error, setError] = useState<string | null>(null);

  const parent = current ? parentPath(current) : null;
  const folders = childrenByParent(dirs).get(current) ?? [];
  const ancestors = current ? ancestorPaths(current) : [];

  async function load(dirPath: string, excludes: string[] = []) {
    setError(null);
    try {
      const result = await explore(dirPath, LEVEL, excludes);
      if ("dirs" in result) {
        setDirs((known) => mergeDirs(known, result.dirs));
        return result.fullPath;
      }
      setError(result.error);
    } catch {
      setError("Could not reach the server.");
    }
    return null;
  }

  function show(fullPath: string) {
    setCurrent(fullPath);
    setTyped(withSeparator(fullPath));
  }

  /** Starts over at this folder, reading it again. An empty path means the server's current folder. */
  async function startAt(dirPath: string) {
    setDirs({});
    setCurrent("");
    const fullPath = await load(dirPath);
    if (fullPath) show(fullPath);
  }

  /** Lists this folder, reading it first when it is not loaded yet. */
  async function goTo(fullPath: string, excludes: string[] = []) {
    if (dirs[fullPath]?.isLoaded || (await load(fullPath, excludes)))
      show(fullPath);
  }

  function open() {
    setIsOpen(true);
    startAt(value ?? "");
  }

  function goToTyped(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const wanted = typed.trim();
    if (!wanted) return;
    // A bare name means a folder inside the current one.
    const inside = folders.find(
      (fullPath) => folderName(fullPath).toLowerCase() === wanted.toLowerCase(),
    );
    if (inside) goTo(inside);
    else startAt(wanted);
  }

  function choose() {
    onChange(current);
    setIsOpen(false);
  }

  return (
    <>
      <button type="button" className={triggerClassName} onClick={open}>
        {value ? "Change folder..." : "Choose folder..."}
      </button>

      <DialogBox
        title="Choose a folder"
        isClosed={!isOpen}
        onClose={() => setIsOpen(false)}
        style={{ width: "min(1000px, 94vw)" }}
      >
        <div className={styles.dialog}>
          <form onSubmit={goToTyped} className={styles.pathRow}>
            <button
              type="button"
              onClick={() => parent && goTo(parent, [current])}
              disabled={!parent}
              title="Go to the parent folder"
            >
              ← Back
            </button>
            <PathInput
              value={typed}
              onChange={setTyped}
              current={current}
              folders={folders}
              onOpen={goTo}
            />
            <button type="submit">Go</button>
          </form>

          {error && <p role="alert">{error}</p>}

          {current && (
            <nav aria-label="Folder hierarchy">
              <ol className={styles.hierarchy}>
                {ancestors.length > SHOWN_ANCESTORS && <li>…</li>}
                {ancestors.slice(-SHOWN_ANCESTORS).map((fullPath) => (
                  <li key={fullPath}>
                    <button
                      type="button"
                      className={styles.folder}
                      title={fullPath}
                      onClick={() => goTo(fullPath, [current])}
                    >
                      {folderName(fullPath)}
                    </button>
                  </li>
                ))}
                <li
                  aria-current="location"
                  className={styles.here}
                  title={current}
                >
                  {folderName(current)}
                </li>
              </ol>
            </nav>
          )}

          <ul className={styles.list}>
            {folders.map((fullPath) => (
              <li key={fullPath}>
                <button
                  type="button"
                  className={styles.folder}
                  title={fullPath}
                  onClick={() => goTo(fullPath)}
                >
                  📁 {folderName(fullPath)}
                </button>
              </li>
            ))}
            {current && folders.length === 0 && <li>No folders inside.</li>}
          </ul>

          <div className={styles.actions}>
            <button type="button" onClick={choose} disabled={!current}>
              Select
            </button>
          </div>
        </div>
      </DialogBox>
    </>
  );
}
