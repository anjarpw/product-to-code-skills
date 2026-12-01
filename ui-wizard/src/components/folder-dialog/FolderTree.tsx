import type { DirStructure } from "@/lib/dir-structure";
import styles from "./folder-dialog.module.css";

type Props = {
  dir: DirStructure;
  openPaths: Set<string>;
  selected: string;
  onToggle: (dir: DirStructure) => void;
  onSelect: (fullPath: string) => void;
};

/** The last part of a path, with either kind of separator. */
function folderName(fullPath: string): string {
  return fullPath.split(/[\\/]/).filter(Boolean).pop() ?? fullPath;
}

export function FolderTree({ dir, ...rest }: Props) {
  const { openPaths, selected, onToggle, onSelect } = rest;
  const isOpen = openPaths.has(dir.fullPath);
  const canOpen = !dir.isLoaded || dir.children.length > 0;

  return (
    <li>
      <div className={styles.node}>
        {canOpen ? (
          <button type="button" className={styles.arrow} aria-expanded={isOpen} aria-label={`Open ${folderName(dir.fullPath)}`} onClick={() => onToggle(dir)}>
            {isOpen ? "▾" : "▸"}
          </button>
        ) : (
          <span className={styles.arrow} />
        )}
        <button type="button" className={styles.name} aria-pressed={selected === dir.fullPath} onClick={() => onSelect(dir.fullPath)}>
          {folderName(dir.fullPath)}
        </button>
      </div>
      {isOpen && dir.children.length > 0 && (
        <ul className={styles.children}>
          {dir.children.map((child) => (
            <FolderTree key={child.fullPath} dir={child} {...rest} />
          ))}
        </ul>
      )}
    </li>
  );
}
