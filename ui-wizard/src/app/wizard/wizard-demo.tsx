"use client";

import { useState } from "react";
import { Wizard, type Submissions } from "@/components/wizard";
import styles from "../page.module.css";
import { sampleSubmissions } from "./sample-submissions";

/** How to use the Wizard: give it submissions, receive them back answered. */
export default function WizardDemo() {
  const [result, setResult] = useState<Submissions | null>(null);
  const [run, setRun] = useState(0);

  function restart() {
    setResult(null);
    setRun(run + 1); // A new key makes the Wizard start over.
  }

  return (
    <>
      <Wizard key={run} submissions={sampleSubmissions} onComplete={setResult} />

      {result && (
        <>
          <button type="button" onClick={restart}>
            Start again
          </button>
          <pre className={styles.output}>{JSON.stringify(result, null, 2)}</pre>
        </>
      )}
    </>
  );
}
