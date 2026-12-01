"use client";

import { useState, type ReactNode } from "react";
import { LinkedText } from "@/components/linked-text";
import styles from "./json-view.module.css";

/** Opens the modal as soon as it appears. Defined outside, so it runs only then. */
function showModal(dialog: HTMLDialogElement | null) {
  if (dialog && !dialog.open) dialog.showModal();
}

/** A button that shows its content in a popup. The content is built only while it is open. */
export function DetailButton({ title, label = "Detail", children }: { title: string; label?: string; children: () => ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button type="button" className={styles.button} aria-label={`${label}: ${title}`} onClick={() => setIsOpen(true)}>
        {label}
      </button>
      {isOpen && (
        <dialog
          ref={showModal}
          className={styles.dialog}
          aria-label={title}
          // React passes a nested popup's close event up: only react to our own.
          onClose={(event) => event.target === event.currentTarget && setIsOpen(false)}
        >
          <div className={styles.dialogHeader}>
            <strong>
              <LinkedText text={title} />
            </strong>
            <button type="button" className={styles.button} onClick={() => setIsOpen(false)}>
              Close
            </button>
          </div>
          {children()}
        </dialog>
      )}
    </>
  );
}
