"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type SubmitEvent } from "react";
import { FolderDialog } from "@/components/folder-dialog";
import { useWorkspaces } from "@/lib/workspaces";
import styles from "../../page.module.css";

export default function NewWorkspaceForm() {
  const router = useRouter();
  const { workspaces, addWorkspace } = useWorkspaces();
  const [name, setName] = useState("");
  const [rootDirectory, setRootDirectory] = useState<string | null>(null);

  const isTaken = workspaces.some((workspace) => workspace.name === name.trim());
  // The name becomes part of the page address, where "." and ".." mean something else.
  const isReserved = [".", "..", "new"].includes(name.trim());
  const isComplete = !!name.trim() && !!rootDirectory && !isTaken && !isReserved;

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isComplete) return;
    addWorkspace({ name: name.trim(), rootDirectory });
    setName("");
    setRootDirectory(null);
    router.push("/");
  }

  return (
    <>
      {/* Outside the form: the dialog has a form of its own, and forms cannot be nested. */}
      <div>
        <p>1. Choose the folder</p>
        <FolderDialog value={rootDirectory} onChange={setRootDirectory} />
        {rootDirectory && <p>Root directory: {rootDirectory}</p>}
      </div>

      <form onSubmit={handleSubmit} className={styles.form}>
        <label className={styles.field}>
          2. Workspace name (an alias for that folder)
          <input type="text" value={name} onChange={(event) => setName(event.target.value)} required />
        </label>
        {isTaken && <p role="alert">A workspace with this name already exists.</p>}
        {isReserved && <p role="alert">This name is reserved. Choose another one.</p>}
        <button type="submit" disabled={!isComplete}>
          Save
        </button>
      </form>

      <Link href="/">Cancel</Link>
    </>
  );
}
