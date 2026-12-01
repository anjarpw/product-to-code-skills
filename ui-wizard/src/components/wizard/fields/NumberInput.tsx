import styles from "../wizard.module.css";

type Props = {
  label: string;
  /** `NaN` or undefined shows an empty input. */
  value: number | undefined;
  /** Gets `NaN` when the input is cleared. */
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
};

export function NumberInput({ label, value, onChange, min, max, step, unit }: Props) {
  return (
    <span className={styles.row}>
      <input
        type="number"
        aria-label={label}
        className={styles.number}
        min={min}
        max={max}
        step={step ?? "any"}
        value={Number.isFinite(value) ? value : ""}
        onChange={(event) => onChange(event.target.value === "" ? NaN : Number(event.target.value))}
      />
      {unit}
    </span>
  );
}
