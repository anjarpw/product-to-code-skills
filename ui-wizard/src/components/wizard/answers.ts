// Pure rules on answers: merging one into its field, checking it, and building the finished Submission.
import type { Answer, Field, FieldWithAnswer, Option, Submission } from "./types";

/** `choice` value meaning "none of the options, see `other`". */
export const OTHER_VALUE = "other";

export const DEFAULT_TOTAL = 100;

/** A child option counts only when its parent is selected too: drops the values that break this. */
export function withoutOrphans(options: Record<string, Option>, values: string[]): string[] {
  const reachable = new Set<string>();
  function visit(level: Record<string, Option>) {
    for (const option of Object.values(level)) {
      if (!values.includes(option.key)) continue;
      reachable.add(option.key);
      visit(option.children ?? {});
    }
  }
  visit(options);
  return values.filter((value) => reachable.has(value));
}

/** The field alone, without any answer or `skipped` mark. */
function withoutAnswer(field: Field): Field {
  const bare: Record<string, unknown> = { ...field };
  for (const name of ["value", "other", "values", "added", "shares", "low", "high", "skipped"]) delete bare[name];
  return bare as unknown as Field;
}

/** The field with this answer, replacing the one it had. */
export function withAnswer(field: Field, answer: Answer): FieldWithAnswer {
  return { ...withoutAnswer(field), ...answer } as FieldWithAnswer;
}

type AnyAnswer = Partial<{
  value: string | number;
  other: string;
  values: string[];
  added: string[];
  shares: Record<string, number>;
  low: number;
  high: number;
}>;

function isAnswered(field: Field): boolean {
  const answer = field as Field & AnyAnswer;
  switch (field.type) {
    case "choice":
      if (answer.value === OTHER_VALUE && field.allowOther) return !!answer.other?.trim();
      return !!answer.value;
    case "scale":
      return typeof answer.value === "number";
    case "text":
      return !!String(answer.value ?? "").trim();
    case "checklist":
      return !!answer.values?.length || !!answer.added?.length;
    case "proportion":
      return Object.values(answer.shares ?? {}).some((share) => share !== 0);
    case "number":
      return Number.isFinite(answer.value);
    case "range":
      return Number.isFinite(answer.low) && Number.isFinite(answer.high);
  }
}

function boundsError({ min, max }: { min?: number; max?: number }, numbers: number[]): string | null {
  if (min !== undefined && numbers.some((n) => n < min)) return `Cannot be below ${min}.`;
  if (max !== undefined && numbers.some((n) => n > max)) return `Cannot be above ${max}.`;
  return null;
}

/** Why the user cannot move on from this field, or null when it is fine. */
export function fieldError(field: Field): string | null {
  const { value, low, high } = field as Field & AnyAnswer;
  // A half-filled range must not be dropped silently as "skipped".
  if (field.type === "range" && Number.isFinite(low) !== Number.isFinite(high)) return "Fill in both ends.";
  if (!isAnswered(field)) return field.required ? "This one is required." : null;
  if (field.type === "proportion") {
    const shares = Object.values((field as Field & AnyAnswer).shares ?? {});
    const total = field.total ?? DEFAULT_TOTAL;
    const sum = shares.reduce((a, b) => a + b, 0);
    if (shares.some((share) => share < 0)) return "Shares cannot be negative.";
    // Tolerance for decimal shares such as 33.3 + 33.3 + 33.4.
    if (field.isTotalFixed !== false && Math.abs(sum - total) > 1e-6) return `Shares must add up to ${total}.`;
  }
  if (field.type === "number") return boundsError(field, [value as number]);
  if (field.type === "range") {
    if (low! > high!) return "The first number cannot be above the second.";
    return boundsError(field, [low!, high!]);
  }
  return null;
}

/** The submission as it is handed back: empty fields marked `skipped`, status derived from that. */
export function finishSubmission(submission: Submission): Submission {
  const entries = Object.entries(submission.answers).map(([key, draft]): [string, FieldWithAnswer] => {
    // Saved data may hold a child without its parent.
    const field =
      draft.type === "checklist" && "values" in draft ? { ...draft, values: withoutOrphans(draft.options, draft.values) } : draft;
    if (!isAnswered(field)) return [key, { ...withoutAnswer(field), skipped: true }];
    const answered: Record<string, unknown> = { ...field };
    delete answered.skipped;
    return [key, answered as unknown as FieldWithAnswer];
  });
  const skipped = entries.filter(([, field]) => "skipped" in field).length;
  return {
    ...submission,
    answers: Object.fromEntries(entries),
    status: skipped === 0 ? "CONCLUDED" : skipped === entries.length ? "UNANSWERED" : "NEED_ELABORATION",
  };
}
