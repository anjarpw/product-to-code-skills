import type { FieldProps } from "../types";
import styles from "../wizard.module.css";
import { NumberInput } from "./NumberInput";

export function RangeField({ field, onChange }: FieldProps<"range">) {
  const { min, max, step, unit } = field;
  // `NaN` marks an end the user has not filled in yet.
  const low = field.low ?? NaN;
  const high = field.high ?? NaN;
  const answer = (nextLow: number, nextHigh: number) =>
    onChange({ key: field.key, type: "range", low: nextLow, high: nextHigh });

  return (
    <div className={styles.range}>
      <NumberInput label={`${field.label}: from`} value={low} onChange={(value) => answer(value, high)} {...{ min, max, step, unit }} />
      to
      <NumberInput label={`${field.label}: to`} value={high} onChange={(value) => answer(low, value)} {...{ min, max, step, unit }} />
    </div>
  );
}
