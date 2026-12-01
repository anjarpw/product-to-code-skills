"use client";

import { useContext, type KeyboardEvent, type SyntheticEvent } from "react";
import { tokenizeIds } from "@/lib/id-notation";
import { OpenIdContext } from "./context";
import styles from "./linked-text.module.css";

/** Shows a text with every ID in it, such as `REQ-001`, as a link to its detail. */
export function LinkedText({ text }: { text: string }) {
  const openId = useContext(OpenIdContext);
  if (openId === false) return <>{text}</>;

  function open(event: SyntheticEvent, id: string) {
    if (!openId) return;
    // A link may sit in the label of an option or a field: reading it must not also select it.
    event.preventDefault();
    event.stopPropagation();
    openId(id);
  }

  return (
    <>
      {tokenizeIds(text).map((token, index) =>
        token.isId ? (
          // Not a <button>: inside a <label> it would take the place of the label's input. The position is a safe key.
          <a
            key={index}
            className={styles.id}
            role={openId ? "button" : undefined}
            tabIndex={openId ? 0 : undefined}
            onClick={(event) => open(event, token.text)}
            onKeyDown={(event: KeyboardEvent) => (event.key === "Enter" || event.key === " ") && open(event, token.text)}
          >
            {token.text}
          </a>
        ) : (
          token.text
        ),
      )}
    </>
  );
}
