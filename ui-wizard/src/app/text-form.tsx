"use client";

import { useState, type FormEvent } from "react";
import { useAsyncProcessWithPending } from "@/hooks/use-async-process-with-pending";
import { sendCommandPrompt } from "./actions";
import styles from "./page.module.css";
import { composeClaudeCommandArgs, SettingValue } from "@/lib/claude-command-prompt";
import { FolderDialog } from "@/components/folder-dialog";
import { useLocalStorage } from "@/hooks/use-local-storage";

export default function TextForm() {
  const [message, setMessage] = useState("");
  const [isContinue, setIsContinue] = useState(false);
  const [agentResponse, setAgentResponse] = useState<any>(null);
  const [folderPath, setFolderPath] = useLocalStorage("ui-wizard-project-path");


  const [process, pending, cancel] = useAsyncProcessWithPending()

  
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    setAgentResponse("")
    event.preventDefault(); // Stay on the page and keep the text.
    const res = await process(async() => {
      const setting: Record<string, SettingValue> = {
        continue: isContinue,
        'output-format': 'json',
        //bare: true,
      };

      const args = composeClaudeCommandArgs(setting, message)
      return sendCommandPrompt("claude", args)
    })
    if(!!res){
      setIsContinue(true)
      const  data = JSON.parse(res)
      setAgentResponse(data)
    }
  }

  return (
    <>
      <div>
        <FolderDialog value={folderPath} onChange={setFolderPath} />
        {folderPath && <p>Folder: {folderPath}</p>}
      </div>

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
        {agentResponse && JSON.stringify(agentResponse, null, 5)}
      </pre>
    </>
  );
}


