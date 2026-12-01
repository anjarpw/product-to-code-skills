import { connection } from "next/server";
import styles from "../page.module.css";
import TextForm from "./text-form";

// SSR: allow this route to block on the request instead of prerendering it.
export const instant = false;

/** Sends a prompt to the Claude CLI and shows the raw reply. */
export default async function DebugPage() {
  await connection();

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <h1>Debug</h1>
        <TextForm />
      </div>
    </main>
  );
}
