"use client";

import { useState, type FormEvent } from "react";
import { sendMessage } from "./actions";
import styles from "./page.module.css";


type ProcessWrapper = <TIn extends any[], TOut>(fn: (...input: TIn) => Promise<TOut>, ...input: TIn) => Promise<TOut | undefined>

const  useAsyncProcessWithPending = (): [ProcessWrapper, boolean] => {
  const [pending, setPending] = useState(false);

  
  const wrapper: ProcessWrapper = async <TIn extends any[], TOut>(fn: (...i: TIn) => Promise<TOut>, ...input: TIn) => {
    setPending(true);
    let out: TOut | undefined = undefined
    try {
        out = await fn(...input)
    } finally {
      setPending(false);
    }
    return out
  }
  return [wrapper, pending]
}

export default function TextForm() {
  const [text, setText] = useState("");
  const [output, setOutput] = useState("");

  const [process, pending] = useAsyncProcessWithPending()

  
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); // Stay on the page and keep the text.
    const res = await process(sendMessage, text)
    setOutput(res ?? "")
  }

  return (
    <>
      <form onSubmit={handleSubmit} className={styles.form}>
        <label className={styles.field}>
          Text
          <input type="text" value={text} onChange={(event) => setText(event.target.value)} required />
        </label>

        <button type="submit" disabled={pending}>
          {pending ? "Submitting..." : "Submit"}
        </button>
      </form>

      <pre className={styles.output} aria-live="polite">
        {output}
      </pre>
    </>
  );
}
