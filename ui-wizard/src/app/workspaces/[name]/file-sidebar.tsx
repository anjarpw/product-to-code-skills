import { currentStepOf, fileGroups, type GroupId } from "@/lib/step-commands/file-groups";
import type { WorkspaceStatus } from "@/lib/step-commands/workspace-status";
import { StatusIcon } from "./status-icon";
import styles from "./workspace.module.css";

type Props = {
  status: WorkspaceStatus;
  /** The path of the file shown in the main panel. */
  active: string | null;
  onOpen: (filePath: string) => void;
  /** The step the user clicked, or null when the page follows the current step. */
  viewedStep: GroupId | null;
  /** Shows a step in the main panel. */
  onSelectStep: (id: GroupId) => void;
};

/** The files of `.aicontext`, grouped by step. Clicking a file opens it; clicking a step heading tells about that step. */
export default function FileSidebar({ status, active, onOpen, viewedStep, onSelectStep }: Props) {
  const shown = viewedStep ?? currentStepOf(status);
  return (
    <nav aria-label="Workspace files">
      {fileGroups(status).map(({ id, title, state, files }) => (
        <section key={id} className={state === "locked" ? styles.locked : styles.group}>
          <h2>
            {id === "other" ? (
              title
            ) : (
              <button type="button" className={styles.stepLink} aria-current={active === null && shown === id ? "step" : undefined} onClick={() => onSelectStep(id)}>
                {title}
              </button>
            )}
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
