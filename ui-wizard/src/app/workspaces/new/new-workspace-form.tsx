"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type SubmitEvent } from "react";
import { FolderDialog } from "@/components/folder-dialog";
import { useWorkspaces } from "@/lib/workspaces";
import styles from "./new-workspace.module.css";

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
      <section className={styles.step}>
        <h2 className={styles.stepTitle}>
          <span className={styles.number}>1</span>
          Choose the folder
        </h2>
        <p className={styles.hint}>The project folder where the skills are installed and the outputs are written.</p>
        <FolderDialog value={rootDirectory} onChange={setRootDirectory} triggerClassName={styles.pick} />
        {rootDirectory && (
          <p className={styles.chosen} title={rootDirectory}>
            <span aria-hidden>📁</span>
            <span className={styles.path}>{rootDirectory}</span>
          </p>
        )}
      </section>

      <form onSubmit={handleSubmit} className={styles.step}>
        <label className={styles.field}>
          <span className={styles.stepTitle}>
            <span className={styles.number}>2</span>
            Workspace name
          </span>
          <span className={styles.hint}>An alias for that folder.</span>
          <input type="text" value={name} onChange={(event) => setName(event.target.value)} required />
        </label>
        {isTaken && <p role="alert" className={styles.error}>A workspace with this name already exists.</p>}
        {isReserved && <p role="alert" className={styles.error}>This name is reserved. Choose another one.</p>}
        <div className={styles.actions}>
          <Link href="/" className={styles.cancel}>
            Cancel
          </Link>
          <button type="submit" className={styles.save} disabled={!isComplete}>
            Save
          </button>
        </div>
      </form>
    </>
  );
}
