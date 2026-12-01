import { useState, type KeyboardEvent } from "react";
import styles from "./folder-dialog.module.css";

/** The last part of a path, with either kind of separator. */
export function folderName(fullPath: string): string {
  return fullPath.split(/[\\/]/).filter(Boolean).pop() ?? fullPath;
}

/** The path ending in its separator, ready for a folder name to be typed after it. */
export function withSeparator(fullPath: string): string {
  if (/[\\/]$/.test(fullPath)) return fullPath;
  return fullPath + (fullPath.startsWith("/") ? "/" : "\\");
}

type Props = {
  value: string;
  onChange: (value: string) => void;
  /** The folder being listed, and the folders directly inside it. */
  current: string;
  folders: string[];
  /** A suggestion was chosen. */
  onOpen: (fullPath: string) => void;
};

/** A path box that suggests the folders of the current one by name. */
export function PathInput({ value, onChange, current, folders, onOpen }: Props) {
  const [active, setActive] = useState(0);

  // What is typed after the last separator is the name to complete.
  const cut = Math.max(value.lastIndexOf("/"), value.lastIndexOf("\\")) + 1;
  const head = value.slice(0, cut);
  const name = value.slice(cut).toLowerCase();
  const isInCurrent = head === "" || (current !== "" && head === withSeparator(current));
  const matches =
    name && isInCurrent ? folders.filter((fullPath) => folderName(fullPath).toLowerCase().startsWith(name)) : [];

  function type(next: string) {
    setActive(0);
    onChange(next);
  }

  function handleKey(event: KeyboardEvent<HTMLInputElement>) {
    if (matches.length === 0) return;
    if (event.key === "ArrowDown") setActive((active + 1) % matches.length);
    else if (event.key === "ArrowUp") setActive((active - 1 + matches.length) % matches.length);
    else if (event.key === "Enter" || (event.key === "Tab" && !event.shiftKey)) onOpen(matches[active] ?? matches[0]);
    else if (event.key === "Escape") type(head); // Closes the list, not the whole dialog.
    else return;
    event.preventDefault();
  }

  return (
    <div className={styles.pathInput}>
      <input
        type="text"
        aria-label="Full path"
        placeholder="Paste a full path, or type a folder name"
        autoComplete="off"
        spellCheck={false}
        value={value}
        onChange={(event) => type(event.target.value)}
        onKeyDown={handleKey}
      />
      {matches.length > 0 && (
        <ul className={styles.suggestions}>
          {matches.map((fullPath, i) => (
            <li key={fullPath}>
              <button
                type="button"
                tabIndex={-1}
                className={styles.folder}
                aria-current={i === active}
                onMouseDown={(event) => event.preventDefault()} // Keeps the cursor in the box.
                onClick={() => onOpen(fullPath)}
              >
                📁 {folderName(fullPath)}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
