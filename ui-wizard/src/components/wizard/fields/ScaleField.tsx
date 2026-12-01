import { LinkedText } from "@/components/linked-text";
import { useId } from "react";
import type { FieldProps } from "../types";
import styles from "../wizard.module.css";

/** One radio per step, so that "not answered yet" stays visible. */
export function ScaleField({ field, onChange }: FieldProps<"scale">) {
  const name = useId();
  const count = field.step > 0 ? Math.floor((field.to - field.from) / field.step + 1e-9) + 1 : 0;
  // toFixed removes floating point noise such as 0.30000000000000004.
  const points = Array.from({ length: count }, (_, i) => Number((field.from + i * field.step).toFixed(10)));

  return (
    <div className={styles.scale}>
      {field.fromLabel && (
        <span>
          <LinkedText text={field.fromLabel} />
        </span>
      )}
      {points.map((point) => (
        <label key={point} className={styles.point}>
          <input
            type="radio"
            name={name}
            checked={field.value === point}
            onChange={() => onChange({ key: field.key, type: "scale", value: point })}
          />
          {point}
        </label>
      ))}
      {field.toLabel && (
        <span>
          <LinkedText text={field.toLabel} />
        </span>
      )}
    </div>
  );
}
