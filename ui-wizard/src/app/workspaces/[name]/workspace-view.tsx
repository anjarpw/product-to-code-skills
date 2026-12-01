"use client";

import Link from "next/link";
import { useWorkspaces } from "@/lib/workspaces";
import FileSidebar from "./file-sidebar";
import { useWorkspaceStatus } from "./use-workspace-status";
import WorkspaceProgress from "./workspace-progress";
import styles from "./workspace.module.css";

export default function WorkspaceView({ name }: { name: string }) {
  const { workspaces, isLoaded } = useWorkspaces();
  const workspace = workspaces.find((candidate) => candidate.name === name);
  // One poll feeds both the sidebar and the progress.
  const [result, setResult] = useWorkspaceStatus(workspace?.rootDirectory);

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        {result && "status" in result && <FileSidebar status={result.status} />}
      </aside>

      <main className={styles.content}>
        <Link href="/">← All workspaces</Link>
        <h1>{name}</h1>
        {workspace ? (
          <>
            <p>
              Root directory: <code>{workspace.rootDirectory}</code>
            </p>
            <WorkspaceProgress rootDirectory={workspace.rootDirectory} result={result} onResult={setResult} />
          </>
        ) : (
          isLoaded && <p role="alert">There is no workspace with this name.</p>
        )}
      </main>
    </div>
  );
}
