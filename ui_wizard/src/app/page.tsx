import { connection } from "next/server";
import TextForm from "./text-form";
import styles from "./page.module.css";

// SSR: allow this route to block on the request instead of prerendering it.
export const instant = false;

export default async function Home() {
  await connection();

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <h1>Chat</h1>
        <TextForm />
      </div>
    </main>
  );
}
