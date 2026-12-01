import { ChecklistField } from "./fields/ChecklistField";
import { ChoiceField } from "./fields/ChoiceField";
import { NumberField } from "./fields/NumberField";
import { ProportionField } from "./fields/ProportionField";
import { RangeField } from "./fields/RangeField";
import { ScaleField } from "./fields/ScaleField";
import { TextField } from "./fields/TextField";
import type { Answer, Field } from "./types";

export type WizardStepProps<TField extends Field, TAnswer extends Answer> = {
  /** Carries its current answer, if it has one. */
  field: TField;
  onChange: (answer: TAnswer) => void;
};

/** One field of a form: picks the component of the field's type. */
export function WizardStep<TField extends Field = Field, TAnswer extends Answer = Answer>({
  field,
  onChange,
}: WizardStepProps<TField, TAnswer>) {
  // TypeScript cannot narrow a generic by `switch`. Each component only emits the answer of its own type.
  const current: Field = field;
  const emit = onChange as (answer: Answer) => void;

  switch (current.type) {
    case "choice":
      return <ChoiceField field={current} onChange={emit} />;
    case "scale":
      return <ScaleField field={current} onChange={emit} />;
    case "text":
      return <TextField field={current} onChange={emit} />;
    case "checklist":
      return <ChecklistField field={current} onChange={emit} />;
    case "proportion":
      return <ProportionField field={current} onChange={emit} />;
    case "number":
      return <NumberField field={current} onChange={emit} />;
    case "range":
      return <RangeField field={current} onChange={emit} />;
    default: {
      // Compile error here when a new field type has no component. At runtime: data from a file may be wrong.
      const unsupported: never = current;
      return <p role="alert">Unsupported field type: {(unsupported as { type: string }).type}</p>;
    }
  }
}
