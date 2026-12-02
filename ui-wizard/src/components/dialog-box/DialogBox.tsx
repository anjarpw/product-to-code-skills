"use client";

import {
  useEffect,
  useId,
  useRef,
  type CSSProperties,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import styles from "./dialog-box.module.css";

type Props = {
  /** Shown in the title bar. */
  title: ReactNode;
  /** True hides the box; its content is then not rendered at all. */
  isClosed: boolean;
  /** Called by the X button and by Escape. The parent closes the box by setting `isClosed`. */
  onClose: () => void;
  /** For the box itself, such as its width. */
  style?: CSSProperties;
  children: ReactNode;
};

/** A modal box with a title bar, like a desktop window, and an X at the top right. */
export function DialogBox({
  title,
  isClosed,
  onClose,
  style,
  children,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;
    if (!element || isClosed) return;
    if (!element.open) element.showModal();
    return () => element.close();
  }, [isClosed]);

  // Escape: let the parent decide. React passes a nested box's event up, so only react to our own.
  function cancel(event: SyntheticEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return;
    event.preventDefault();
    onClose();
  }

  if (isClosed) return null;

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      style={style}
      aria-labelledby={titleId}
      onCancel={cancel}
    >
      <div className={styles.titleBar}>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        <button
          type="button"
          className={styles.close}
          onClick={onClose}
          aria-label="Close"
          title="Close"
        >
          ✕
        </button>
      </div>
      <div className={styles.body}>{children}</div>
    </dialog>
  );
}
