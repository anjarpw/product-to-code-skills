// The question and answer shapes are shared with GENERAL_QUESTIONER; this only re-exports them.
import type { Answer, Field } from "../../../../agents/.claude/skills/general-questioner/question.types";

export type * from "../../../../agents/.claude/skills/general-questioner/question.types";

export type FieldType = Field["type"];
export type FieldOf<T extends FieldType> = Extract<Field, { type: T }>;
export type AnswerOf<T extends FieldType> = Extract<Answer, { type: T }>;

/** Props of the component of one field type. `field` carries its current answer, if it has one. */
export type FieldProps<T extends FieldType> = {
  field: FieldOf<T> & Partial<AnswerOf<T>>;
  onChange: (answer: AnswerOf<T>) => void;
};
