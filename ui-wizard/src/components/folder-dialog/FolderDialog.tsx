"use client";

import { useRef, useState, type SubmitEvent } from "react";
import type { DirStructure } from "@/lib/dir-structure";
import { getDirStructure } from "./actions";
import styles from "./folder-dialog.module.css";
import { FolderTree } from "./FolderTree";

type Props = {
  /** The chosen folder, or null when none is chosen yet. */
  value: string | null;
  onChange: (fullPath: string) => void;
};

/** The tree with one folder replaced by its newly loaded version. */
function replaceDir(tree: DirStructure, loaded: DirStructure): DirStructure {
  if (tree.fullPath === loaded.fullPath) return loaded;
  return { ...tree, children: tree.children.map((child) => replaceDir(child, loaded)) };
}

/** A button that opens a dialog for choosing a folder on the server's machine. */
export function FolderDialog({ value, onChange }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [typed, setTyped] = useState("");
  const [tree, setTree] = useState<DirStructure | null>(null);
  const [openPaths, setOpenPaths] = useState(new Set<string>());
  const [selected, setSelected] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function fetchDir(dirPath?: string): Promise<DirStructure | null> {
    setError(null);
    try {
      const result = await getDirStructure(dirPath);
      if ("dir" in result) return result.dir;
      setError(result.error);
    } catch {
      setError("Could not reach the server.");
    }
    return null;
  }

  /** Makes this folder the top of the tree. */
  async function showRoot(dirPath?: string) {
    const dir = await fetchDir(dirPath);
    if (!dir) return;
    setTree(dir);
    setTyped(dir.fullPath);
    setSelected(dir.fullPath);
    setOpenPaths(new Set([dir.fullPath]));
  }

  function open() {
    setTree(null);
    setSelected("");
    dialog.current?.showModal();
    showRoot(value ?? undefined);
  }

  async function toggle(dir: DirStructure) {
    const next = new Set(openPaths);
    if (next.has(dir.fullPath)) next.delete(dir.fullPath);
    else next.add(dir.fullPath);
    setOpenPaths(next);

    if (dir.isLoaded) return;
    const loaded = await fetchDir(dir.fullPath);
    if (loaded) setTree((current) => current && replaceDir(current, loaded));
  }

  function goToTyped(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    showRoot(typed);
  }

  function choose() {
    onChange(selected);
    dialog.current?.close();
  }

  return (
    <>
      <button type="button" onClick={open}>
        {value ? "Change folder..." : "Choose folder..."}
      </button>

      <dialog ref={dialog} className={styles.dialog} aria-label="Choose a folder">
        <form onSubmit={goToTyped} className={styles.pathRow}>
          <input type="text" aria-label="Full path" placeholder="Paste a full path" value={typed} onChange={(event) => setTyped(event.target.value)} />
          <button type="submit">Go</button>
        </form>

        {error && <p role="alert">{error}</p>}

        <ul className={styles.tree}>
          {tree && <FolderTree dir={tree} openPaths={openPaths} selected={selected} onToggle={toggle} onSelect={setSelected} />}
        </ul>

        <p className={styles.selected}>{selected}</p>
        <div className={styles.actions}>
          <button type="button" onClick={() => dialog.current?.close()}>
            Cancel
          </button>
          <button type="button" onClick={choose} disabled={!selected}>
            Select
          </button>
        </div>
      </dialog>
    </>
  );
}
