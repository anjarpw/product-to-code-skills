"use client";

import { useActionState } from "react";
import { sendMessage } from "./actions";
import styles from "./page.module.css";

export default function ChatForm() {
  const [state, formAction, pending] = useActionState(sendMessage, { output: "" });

  return (
    <>
      <form action={formAction} className={styles.form}>
        <label className={styles.field}>
          Chat
          <textarea name="message" rows={4} placeholder="Type a command, e.g. dir" required />
        </label>

        <button type="submit" disabled={pending}>
          {pending ? "Submitting..." : "Submit"}
        </button>
      </form>

      <pre className={styles.output} aria-live="polite">
        {state.output}
      </pre>
    </>
  );
}
