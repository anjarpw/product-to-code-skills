"use client";

import { useState, type SubmitEvent } from "react";
import { getRequirement, saveRequirement } from "../actions";
import { Stage, useAction, type StageContext } from "./stage";

type Props = { hasFile: boolean; context: StageContext };

/** Step 0: paste the requirement and save it. */
export default function RequirementStage({ hasFile, context }: Props) {
  // Null: the editor is closed.
  const [text, setText] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const { pending, error, run } = useAction(context.onResult);
  const isOpen = text !== null || !hasFile;

  async function edit() {
    setLoadError(null);
    const result = await getRequirement(context.rootDirectory).catch(() => ({ error: "Could not reach the server." }));
    if ("error" in result) setLoadError(result.error);
    else setText(result.text);
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (await run(() => saveRequirement(context.rootDirectory, text ?? ""))) setText(null);
  }

  return (
    <Stage title="Step 0: requirement" mark="warning">
      <p>
        Describe the product you want to build: who uses it, what they need to do, and any rules or constraints. A rough
        draft is fine: step 1 asks you about whatever is missing or unclear. Do not include passwords or keys.
      </p>
      <p>It is saved as .aicontext/S0-requirement.md and is the input of step 1.</p>
      {isOpen ? (
        <form onSubmit={handleSubmit}>
          <textarea
            aria-label="Requirement"
            rows={20}
            placeholder="Paste your product requirement here"
            value={text ?? ""}
            onChange={(event) => setText(event.target.value)}
          />
          <button type="submit" disabled={pending || context.isBusy || !text?.trim()}>
            {pending ? "Saving..." : "Save"}
          </button>
          {text !== null && hasFile && (
            <button type="button" onClick={() => setText(null)}>
              Cancel
            </button>
          )}
        </form>
      ) : (
        <>
          <p>Saved. Changing it makes the later steps out of date.</p>
          <button type="button" onClick={edit} disabled={context.isBusy}>
            Edit
          </button>
        </>
      )}
      {(error || loadError) && <p role="alert">{error || loadError}</p>}
    </Stage>
  );
}
