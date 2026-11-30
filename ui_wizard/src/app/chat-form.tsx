"use client";

import { useActionState, useState } from "react";
import { sendMessage as sendMessageToCmd } from "./actions";
import styles from "./page.module.css";

type ChatState = { message: string; output: string };

type ChatPayload = { message: string; isContinue: boolean };

const initialState: ChatState = { message: "", output: "" };

// useActionState always passes the previous state first; it is not needed here.
// A null payload resets the conversation.
async function handleSubmit(_previous: ChatState, chatPayload: ChatPayload | null): Promise<ChatState> {
  if (!chatPayload) return initialState;

  const output = await sendMessageToCmd(chatPayload.message);
  // The message is returned so the form reset restores it instead of clearing it.
  return { message: chatPayload.message, output };
}

export default function ChatForm() {
  const [state, formAction, pending] = useActionState<ChatState, ChatPayload | null>(handleSubmit, initialState);

  const [isContinue, setIsContinue] = useState(false)
  const submitAction = (formData: FormData) => {

        
    formAction({
      message: String(formData.get("message") ?? ""),
      isContinue: isContinue,
    });
  };

  return (
    <>
      <form action={submitAction} className={styles.form}>
        <label className={styles.field}>
          Chat
          <textarea
            name="message"
            rows={4}
            placeholder="Type a command, e.g. dir"
            required
            defaultValue={state.message}
          />
        </label>

        <button type="submit" disabled={pending}>
          {pending ? "Submitting..." : "Submit"}
        </button>

        <button onClick={() => setIsContinue(false)} formNoValidate disabled={pending}>
          Reset conversation
        </button>
      </form>

      <pre className={styles.output} aria-live="polite">
        {state.output}
      </pre>
    </>
  );
}
