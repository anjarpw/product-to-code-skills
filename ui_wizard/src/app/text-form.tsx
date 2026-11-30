"use client";

import { useState, type FormEvent } from "react";
import { useAsyncProcessWithPending } from "@/hooks/use-async-process-with-pending";
import { sendCommand } from "./actions";
import styles from "./page.module.css";

export default function TextForm() {
  const [message, setMessage] = useState("");
  const [isContinue, setIsContinue] = useState(false);
  const [output, setOutput] = useState("");


  const [process, pending, cancel] = useAsyncProcessWithPending()

  
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    setOutput("")
    event.preventDefault(); // Stay on the page and keep the text.
    const res = await process(async() => {
      const continueParam = isContinue ? "--continue" : ""
      const command = `claude -p ${continueParam} "${message}"`
      return sendCommand(command)
    })
    setOutput(res ?? "Cancelled.")
    setIsContinue(res != undefined)
  }

  return (
    <>
      <form onSubmit={handleSubmit} className={styles.form}>
        <label className={styles.field}>
          Text
          <input type="text" value={message} onChange={(event) => setMessage(event.target.value)} required />
        </label>

        <button type="submit" disabled={pending}>
          {pending ? "Submitting..." : "Submit"}
        </button>

        <button type="button" onClick={() => setIsContinue(false)} disabled={!pending}>
          Reset
        </button>
      </form>

      <pre className={styles.output} aria-live="polite">
        {output}
      </pre>
    </>
  );
}
