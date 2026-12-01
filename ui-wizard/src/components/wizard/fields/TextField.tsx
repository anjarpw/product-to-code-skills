import type { FieldProps } from "../types";

export function TextField({ field, onChange }: FieldProps<"text">) {
  const props = {
    "aria-label": field.label,
    value: field.value ?? "",
    onChange: (event: { target: { value: string } }) =>
      onChange({ key: field.key, type: "text", value: event.target.value }),
  };

  return field.multiline ? <textarea rows={4} {...props} /> : <input type="text" {...props} />;
}
