import { fileGroups } from "@/lib/step-commands/file-groups";
import type { WorkspaceStatus } from "@/lib/step-commands/workspace-status";
import { StatusIcon } from "./status-icon";
import styles from "./workspace.module.css";

type Props = {
  status: WorkspaceStatus;
  /** The path of the file shown in the main panel. */
  active: string | null;
  onOpen: (filePath: string) => void;
};

/** The files of `.aicontext`, grouped by stage. Clicking one opens it. */
export default function FileSidebar({ status, active, onOpen }: Props) {
  return (
    <nav aria-label="Workspace files">
      {fileGroups(status).map(({ id, title, state, files }) => (
        <section key={id} className={state === "locked" ? styles.locked : styles.group}>
          <h2>
            {title}
            {state && <StatusIcon kind={state} />}
          </h2>
          <ul>
            {files.map(({ name, path, isMissing, updatedAt }) => (
              <li key={name} className={isMissing ? styles.missing : undefined} title={updatedAt ? `${name}\nUpdated ${new Date(updatedAt).toLocaleString()}` : name}>
                {path ? (
                  <button type="button" className={styles.fileLink} aria-current={active === path} onClick={() => onOpen(path)}>
                    {name}
                  </button>
                ) : (
                  name
                )}
                {isMissing && " (missing)"}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  );
}
