"use client";

import { useState, type ReactNode } from "react";
import { DialogBox } from "@/components/dialog-box";
import { LinkedText } from "@/components/linked-text";
import styles from "./json-view.module.css";

/** A button that shows its content in a popup. The content is built only while it is open. */
export function DetailButton({
  title,
  label = "Detail",
  children,
}: {
  title: string;
  label?: string;
  children: () => ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className={styles.button}
        aria-label={`${label}: ${title}`}
        onClick={() => setIsOpen(true)}
      >
        {label}
      </button>
      {isOpen && (
        <DialogBox
          title={<LinkedText text={title} />}
          isClosed={false}
          onClose={() => setIsOpen(false)}
          style={{ width: "min(900px, 94vw)" }}
        >
          {children()}
        </DialogBox>
      )}
    </>
  );
}
