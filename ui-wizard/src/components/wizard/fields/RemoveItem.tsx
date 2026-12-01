import styles from "../wizard.module.css";

/** Removes an item the user added. Items that came with the question stay. */
export function RemoveItem({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <button type="button" className={styles.remove} aria-label={`Remove ${label}`} title="Remove" onClick={onRemove}>
      ×
    </button>
  );
}
