"use client";

import { useEffect, useState } from "react";
import { Wizard, type Submissions } from "@/components/wizard";
import type { StepNumber } from "@/lib/step-commands/step-files";
import { getQuestions, saveAnswers } from "../actions";
import { useAction, type StageContext } from "./stage";

/** The waiting questions of a step, as a wizard. Finishing it saves the answers. */
export default function QuestionForm({ step, context }: { step: StepNumber; context: StageContext }) {
  const [loaded, setLoaded] = useState<{ submissions: Submissions } | { error: string } | null>(null);
  const [finished, setFinished] = useState<Submissions | null>(null);
  const { pending, error, run } = useAction(context.onResult);

  useEffect(() => {
    let isCurrent = true;
    getQuestions(context.rootDirectory, step)
      .catch(() => ({ error: "Could not reach the server." }))
      .then((next) => isCurrent && setLoaded(next));
    return () => {
      isCurrent = false;
    };
  }, [context.rootDirectory, step]);

  if (!loaded) return <p>Loading the questions...</p>;
  if ("error" in loaded) return <p role="alert">{loaded.error}</p>;

  const save = (answers: Submissions) => run(() => saveAnswers(context.rootDirectory, step, answers));

  function complete(answers: Submissions) {
    setFinished(answers); // kept, so that a failed save loses nothing
    save(answers);
  }

  return (
    <>
      <Wizard submissions={loaded.submissions} onComplete={complete} />
      {pending && <p>Saving your answers...</p>}
      {error && (
        <>
          <p role="alert">{error}</p>
          <button type="button" onClick={() => finished && save(finished)}>
            Try saving again
          </button>
        </>
      )}
    </>
  );
}
