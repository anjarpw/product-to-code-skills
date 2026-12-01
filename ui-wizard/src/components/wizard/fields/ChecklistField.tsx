import { LinkedText } from "@/components/linked-text";
import { withoutOrphans } from "../answers";
import type { FieldProps } from "../types";
import styles from "../wizard.module.css";
import { AddItem } from "./AddItem";
import { OptionList } from "./OptionList";
import { RemoveItem } from "./RemoveItem";

export function ChecklistField({ field, onChange }: FieldProps<"checklist">) {
  const values = withoutOrphans(field.options, field.values ?? []);
  const added = field.added ?? [];
  const answer = (nextValues: string[], nextAdded: string[]) =>
    onChange({ key: field.key, type: "checklist", values: nextValues, added: nextAdded });
  function toggle(key: string, checked: boolean) {
    const next = checked ? [...values, key] : values.filter((value) => value !== key);
    answer(withoutOrphans(field.options, next), added); // Unchecking a parent unchecks its children.
  }

  return (
    <>
      <OptionList
        options={field.options}
        renderControl={(option, parent) => (
          <input
            type="checkbox"
            disabled={!!parent && !values.includes(parent.key)}
            checked={values.includes(option.key)}
            onChange={(event) => toggle(option.key, event.target.checked)}
          />
        )}
      />
      {added.map((label) => (
        <div key={label} className={styles.row}>
          <span>
            <LinkedText text={label} />
          </span>
          <RemoveItem label={label} onRemove={() => answer(values, added.filter((item) => item !== label))} />
        </div>
      ))}
      {field.allowAdd && <AddItem onAdd={(label) => !added.includes(label) && answer(values, [...added, label])} />}
    </>
  );
}
