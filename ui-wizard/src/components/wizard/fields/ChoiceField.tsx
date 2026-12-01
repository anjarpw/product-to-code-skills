import { useId } from "react";
import { OTHER_VALUE } from "../answers";
import type { FieldProps } from "../types";
import styles from "../wizard.module.css";
import { OptionList } from "./OptionList";

export function ChoiceField({ field, onChange }: FieldProps<"choice">) {
  const name = useId();
  const answer = (value: string, other?: string) => onChange({ key: field.key, type: "choice", value, other });

  return (
    <>
      <OptionList
        options={field.options}
        renderControl={(option) => (
          <input type="radio" name={name} checked={field.value === option.key} onChange={() => answer(option.key)} />
        )}
      />
      {field.allowOther && (
        <div className={styles.row}>
          <label className={styles.option}>
            <input
              type="radio"
              name={name}
              checked={field.value === OTHER_VALUE}
              onChange={() => answer(OTHER_VALUE, field.other)}
            />
            Other
          </label>
          <input
            type="text"
            aria-label="Other answer"
            value={field.other ?? ""}
            onChange={(event) => answer(OTHER_VALUE, event.target.value)}
          />
        </div>
      )}
    </>
  );
}
