/** Turns the agent's questions (an A file) into the empty Submissions the wizard fills in. */
import type { Question, Submissions } from "@/components/wizard/types";

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function isQuestion(value: unknown): value is Question {
  return (
    isObject(value) &&
    typeof value.key === "string" &&
    typeof value.prompt === "string" &&
    isObject(value.fields) &&
    Object.values(value.fields).every((field) => isObject(field) && typeof field.type === "string")
  );
}

/** `round` is 1 for the first form of a step, 2 for the second. Null when the text is not a Question[]. */
export function toSubmissions(text: string, round: number): Submissions | null {
  let questions: unknown;
  try {
    questions = JSON.parse(text.replace(/^﻿/, ""));
  } catch {
    return null;
  }
  if (!Array.isArray(questions) || !questions.every(isQuestion)) return null;

  return questions.map(({ key, prompt, fields, weight }) => ({
    round,
    key,
    prompt,
    weight,
    status: "UNANSWERED",
    answers: Object.fromEntries(
      Object.entries(fields).map(([fieldKey, field]) => [fieldKey, { ...field, skipped: true as const }]),
    ),
  }));
}
