import { LinkedText } from "@/components/linked-text";
import { DEFAULT_TOTAL } from "../answers";
import type { FieldProps } from "../types";
import styles from "../wizard.module.css";
import { AddItem } from "./AddItem";
import { RemoveItem } from "./RemoveItem";

export function ProportionField({ field, onChange }: FieldProps<"proportion">) {
  const shares = field.shares ?? {};
  const total = field.total ?? DEFAULT_TOTAL;
  const isTotalFixed = field.isTotalFixed ?? true;
  const sum = Number(Object.values(shares).reduce((a, b) => a + b, 0).toFixed(10));
  // An item the user added has no entry in `items`: its label is its key in `shares`.
  const addedKeys = Object.keys(shares).filter((key) => !Object.hasOwn(field.items, key));
  const rows = [
    ...Object.values(field.items).map(({ key, label }) => ({ key, label, isAdded: false })),
    ...addedKeys.map((key) => ({ key, label: key, isAdded: true })),
  ];
  const answer = (next: Record<string, number>) => onChange({ key: field.key, type: "proportion", shares: next });

  function setShare(key: string, text: string, isAdded: boolean) {
    const next = { ...shares };
    if (text !== "") next[key] = Number(text);
    else if (isAdded) next[key] = 0; // Keeps the added row on screen.
    else delete next[key];
    answer(next);
  }

  function addItem(label: string) {
    if (Object.hasOwn(shares, label) || Object.hasOwn(field.items, label)) return;
    answer({ ...shares, [label]: 0 });
  }

  function removeItem(key: string) {
    const next = { ...shares };
    delete next[key];
    answer(next);
  }

  return (
    <>
      {rows.map(({ key, label, isAdded }) => (
        <div key={key} className={styles.row}>
          <label className={styles.share}>
            <span>
              <LinkedText text={label} />
            </span>
            <input
              type="number"
              min={0}
              max={isTotalFixed ? total : undefined}
              step="any"
              value={shares[key] ?? ""}
              onChange={(event) => setShare(key, event.target.value, isAdded)}
            />
          </label>
          {/* The empty slot keeps the inputs of all rows aligned. */}
          <span className={styles.removeSlot}>{isAdded && <RemoveItem label={label} onRemove={() => removeItem(key)} />}</span>
        </div>
      ))}
      {field.allowAdd && <AddItem onAdd={addItem} />}
      <p aria-live="polite">
        Total: {sum}
        {isTotalFixed && ` / ${total}`}
      </p>
    </>
  );
}
