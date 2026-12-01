import styles from "./workspace.module.css";

type Props = {
  /** Paths of the open files. */
  files: string[];
  /** The file shown, or null for the current actions. */
  active: string | null;
  onSelect: (filePath: string | null) => void;
  onClose: (filePath: string) => void;
};

/** The first tab is fixed; the file tabs can be closed. */
export default function TabBar({ files, active, onSelect, onClose }: Props) {
  return (
    <div className={styles.tabs}>
      <span className={active === null ? styles.activeTab : styles.tab}>
        <button type="button" aria-current={active === null} onClick={() => onSelect(null)}>
          📌 Current actions
        </button>
      </span>

      {files.map((filePath) => {
        const name = filePath.split("/").pop();
        return (
          <span key={filePath} className={active === filePath ? styles.activeTab : styles.tab}>
            <button type="button" aria-current={active === filePath} title={filePath} onClick={() => onSelect(filePath)}>
              {name}
            </button>
            <button type="button" aria-label={`Close ${name}`} onClick={() => onClose(filePath)}>
              ×
            </button>
          </span>
        );
      })}
    </div>
  );
}
