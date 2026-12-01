import type { FieldProps } from "../types";
import { NumberInput } from "./NumberInput";

export function NumberField({ field, onChange }: FieldProps<"number">) {
  const { min, max, step, unit } = field;

  return (
    <NumberInput
      label={field.label}
      value={field.value}
      onChange={(value) => onChange({ key: field.key, type: "number", value })}
      {...{ min, max, step, unit }}
    />
  );
}
