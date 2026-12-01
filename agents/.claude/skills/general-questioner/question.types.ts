// Shape of questions and their answers. The wizard UI and GENERAL_QUESTIONER share these.

export type FieldType = 'choice' | 'scale' | 'text' | 'checklist' | 'proportion' | 'number' | 'range';

export interface WizardDefinition {
  goal: string;
  /** WHAT: background Claude can assume. */
  knowledge: string;
  /** HOW: tone and limits. */
  style: {
    tone?: string;
    maxQuestions?: number;
    maxFieldsPerQuestion?: number;
    allowedFieldTypes?: FieldType[];
  };
}

/** Lists of options are objects keyed by option key: `options[k].key === k`. */
export interface Option {
  key: string;
  label: string;
  /** Choices under this option, keyed by option key. */
  children?: Record<string, Option>;
}

interface FieldBase {
  key: string;
  label: string;
  required?: boolean;
}

export type Field = FieldBase &
  (
    | { type: 'choice'; options: Record<string, Option>; allowOther?: boolean }
    | { type: 'scale'; from: number; to: number; step: number; fromLabel?: string; toLabel?: string }
    | { type: 'text'; multiline?: boolean }
    | { type: 'checklist'; options: Record<string, Option>; allowAdd?: boolean }
    /** `isTotalFixed` (default true): the shares must add up to `total`. When false, any sum is fine. */
    | { type: 'proportion'; items: Record<string, Option>; allowAdd?: boolean; total?: number; isTotalFixed?: boolean }
    | { type: 'number'; min?: number; max?: number; step?: number; unit?: string }
    /** The answer is an interval within `min` and `max`, such as a budget. */
    | { type: 'range'; min?: number; max?: number; step?: number; unit?: string }
  );

/** A question is one form: one or several fields. */
export interface Question {
  key: string;
  /** The question text. */
  prompt: string;
  /** The things to answer, keyed by field key: `fields[k].key === k` always holds. */
  fields: Record<string, Field>;

  weight: number // how important is this question, 0 to 1 (1 = decides the outcome)
}



export type Answer = {key: string} & (
  | { type: 'choice'; value: string; other?: string }
  | { type: 'scale'; value: number }
  | { type: 'text'; value: string }
  | { type: 'checklist'; values: string[]; added?: string[] }
  | { type: 'proportion'; shares: Record<string, number> }
  | { type: 'number'; value: number }
  | { type: 'range'; low: number; high: number }
)

/** A field together with the answer given to it, or `skipped` when an optional field was left empty. */
export type FieldWithAnswer = Field & (Answer | { skipped: true });

/** One answered question: its key and prompt, and every field with its answer, keyed by field key. */
export type Submission = {
  /** Which form collected this answer: 1 for the first B file, 2 for the second. ui-wizard sets it. */
  round?: number
  /** The same as the key of the question. */
  key: string;
  /** The question text. */
  prompt: string;
  /** `answers[k].key === k` always holds. */
  answers: Record<string, FieldWithAnswer>;

  weight: number // same as the question's weight, 0 to 1

  status: "CONCLUDED" | "NEED_ELABORATION" | "UNANSWERED" | "INVALID"
};

export type Submissions = Submission[];

