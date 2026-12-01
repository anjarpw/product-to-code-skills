import { fileGroups, type GroupState } from "@/lib/step-commands/file-groups";
import type { WorkspaceStatus } from "@/lib/step-commands/workspace-status";
import styles from "./workspace.module.css";

const MARKS: Record<GroupState, { symbol: string; label: string }> = {
  complete: { symbol: "✅", label: "Complete" },
  warning: { symbol: "⚠️", label: "Something is missing" },
  locked: { symbol: "🔒", label: "Locked: complete the earlier steps first" },
};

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
      {fileGroups(status).map(({ title, state, files }) => (
        <section key={title} className={state === "locked" ? styles.locked : styles.group}>
          <h2>
            {title}
            {state && (
              <span role="img" aria-label={MARKS[state].label} title={MARKS[state].label}>
                {MARKS[state].symbol}
              </span>
            )}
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
