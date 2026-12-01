import { fileGroups, type GroupState } from "@/lib/step-commands/file-groups";
import type { WorkspaceStatus } from "@/lib/step-commands/workspace-status";
import styles from "./workspace.module.css";

const MARKS: Record<GroupState, { symbol: string; label: string }> = {
  complete: { symbol: "✅", label: "Complete" },
  warning: { symbol: "⚠️", label: "Something is missing" },
  locked: { symbol: "🔒", label: "Locked: complete the earlier steps first" },
};

/** The files of `.aicontext`, grouped by stage. */
export default function FileSidebar({ status }: { status: WorkspaceStatus }) {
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
            {files.map(({ name, isMissing }) => (
              <li key={name} className={isMissing ? styles.missing : undefined} title={name}>
                {name}
                {isMissing && " (missing)"}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </nav>
  );
}
