import { useState } from "react";
import styles from "../wizard.module.css";

/** Input for an item the user adds to a list. */
export function AddItem({ onAdd }: { onAdd: (label: string) => void }) {
  const [draft, setDraft] = useState("");

  function add() {
    const label = draft.trim();
    if (label) onAdd(label);
    setDraft("");
  }

  return (
    <div className={styles.row}>
      <input
        type="text"
        aria-label="New item"
        placeholder="Add your own"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter") return;
          event.preventDefault(); // Add the item instead of submitting the wizard's form.
          add();
        }}
      />
      <button type="button" onClick={add} disabled={!draft.trim()}>
        Add
      </button>
    </div>
  );
}
