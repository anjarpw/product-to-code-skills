"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { IdDetailProvider } from "@/components/id-detail";
import { useWorkspaces } from "@/lib/workspaces";
import { getDetail } from "./actions";
import FileSidebar from "./file-sidebar";
import FileTab from "./file-tab";
import { OpenPageLink } from "./open-page-link";
import { OpenTabContext } from "./open-tab";
import TabBar from "./tab-bar";
import { useWorkspaceStatus } from "./use-workspace-status";
import WorkspaceProgress from "./workspace-progress";
import styles from "./workspace.module.css";

/** The open file tabs; `active` is null while the current actions are shown. */
function useFileTabs() {
  const [{ files, active }, setTabs] = useState<{ files: string[]; active: string | null }>({ files: [], active: null });

  const open = (filePath: string) =>
    setTabs((tabs) => ({
      files: tabs.files.includes(filePath) ? tabs.files : [...tabs.files, filePath],
      active: filePath,
    }));

  const select = (filePath: string | null) => setTabs((tabs) => ({ ...tabs, active: filePath }));

  const close = (filePath: string) =>
    setTabs((tabs) => {
      const index = tabs.files.indexOf(filePath);
      const rest = tabs.files.filter((file) => file !== filePath);
      // Closing the shown tab goes to its left neighbour.
      const next = tabs.active === filePath ? (rest[index - 1] ?? null) : tabs.active;
      return { files: rest, active: next };
    });

  return { files, active, open, select, close };
}

export default function WorkspaceView({ name }: { name: string }) {
  const { workspaces, isLoaded } = useWorkspaces();
  const workspace = workspaces.find((candidate) => candidate.name === name);
  // One poll feeds both the sidebar and the main panel.
  const [result, setResult] = useWorkspaceStatus(workspace?.rootDirectory);
  const tabs = useFileTabs();
  const rootDirectory = workspace?.rootDirectory ?? "";
  const loadDetail = useCallback((id: string) => getDetail(rootDirectory, id), [rootDirectory]);

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <Link href="/">← All workspaces</Link>
        <h1>{name}</h1>
        {workspace && <code>{workspace.rootDirectory}</code>}
      </header>

      <div className={styles.body}>
        <aside className={styles.sidebar}>
          {result && "status" in result && <FileSidebar status={result.status} active={tabs.active} onOpen={tabs.open} />}
        </aside>

        <main className={styles.main}>
          {workspace ? (
            // IDs in the current actions and in the file tabs open their detail.
            <IdDetailProvider load={loadDetail}>
              <OpenTabContext.Provider value={tabs.open}>
              <TabBar files={tabs.files} active={tabs.active} onSelect={tabs.select} onClose={tabs.close} />
              {/* Hidden rather than removed, so that half-filled answers survive a look at a file. */}
              <div className={styles.content} hidden={tabs.active !== null}>
                <div className={styles.pageLinkRow}>
                  <OpenPageLink href={`/workspaces/${encodeURIComponent(name)}`} />
                </div>
                <WorkspaceProgress rootDirectory={workspace.rootDirectory} result={result} onResult={setResult} />
              </div>
              {tabs.active !== null && (
                <div className={styles.fileView}>
                  <FileTab key={tabs.active} rootDirectory={workspace.rootDirectory} filePath={tabs.active} />
                </div>
              )}
              </OpenTabContext.Provider>
            </IdDetailProvider>
          ) : (
            isLoaded && (
              <p role="alert" className={styles.content}>
                There is no workspace with this name.
              </p>
            )
          )}
        </main>
      </div>
    </div>
  );
}
