"use client";

import { LinkedText } from "@/components/linked-text";
import { useState, type SubmitEvent } from "react";
import { fieldError, finishSubmission, withAnswer } from "./answers";
import type { Answer, Submissions } from "./types";
import styles from "./wizard.module.css";
import { WizardStep } from "./WizardStep";

export type WizardProps = {
  /** Read once, on mount. Give the Wizard a new `key` to load another set. */
  submissions: Submissions;
  /** Called with all submissions, answers filled in, when the user finishes the last one. */
  onComplete?: (submissions: Submissions) => void;
};

/** Shows the submissions as forms, one at a time. */
export function Wizard({ submissions, onComplete }: WizardProps) {
  const [drafts, setDrafts] = useState(submissions);
  const [index, setIndex] = useState(0);
  const [showErrors, setShowErrors] = useState(false);
  const [done, setDone] = useState(false);

  if (drafts.length === 0) return <p>No questions.</p>;
  if (done) return <p role="status">All questions are done.</p>;

  const submission = drafts[index];
  const isLast = index === drafts.length - 1;

  function setAnswer(fieldKey: string, answer: Answer) {
    setDrafts((previous) =>
      previous.map((draft, i) => {
        if (i !== index) return draft;
        const field = withAnswer(draft.answers[fieldKey], answer);
        return { ...draft, answers: { ...draft.answers, [fieldKey]: field } };
      }),
    );
  }

  function goTo(next: number) {
    setShowErrors(false);
    setIndex(next);
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (Object.values(submission.answers).some((field) => fieldError(field))) return setShowErrors(true);
    if (!isLast) return goTo(index + 1);
    setDone(true);
    onComplete?.(drafts.map(finishSubmission));
  }

  return (
    <form onSubmit={handleSubmit} className={styles.wizard}>
      <p>
        {index + 1} of {drafts.length}
      </p>
      <h2>
        <LinkedText text={submission.prompt} />
      </h2>

      {Object.entries(submission.answers).map(([fieldKey, field]) => {
        const error = showErrors ? fieldError(field) : null;
        return (
          <fieldset key={`${index}/${fieldKey}`} className={styles.field}>
            <legend>
              <LinkedText text={field.label} />
              {field.required && " *"}
            </legend>
            <WizardStep field={field} onChange={(answer) => setAnswer(fieldKey, answer)} />
            {error && (
              <p role="alert" className={styles.error}>
                {error}
              </p>
            )}
          </fieldset>
        );
      })}

      <div className={styles.row}>
        <button type="button" onClick={() => goTo(index - 1)} disabled={index === 0}>
          Back
        </button>
        <button type="submit">{isLast ? "Finish" : "Next"}</button>
      </div>
    </form>
  );
}
