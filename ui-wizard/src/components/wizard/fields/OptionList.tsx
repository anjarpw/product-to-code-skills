import { LinkedText } from "@/components/linked-text";
import type { ReactNode } from "react";
import type { Option } from "../types";
import styles from "../wizard.module.css";

type Props = {
  options: Record<string, Option>;
  renderControl: (option: Option, parent?: Option) => ReactNode;
  /** The option these are the children of. */
  parent?: Option;
};

/** Options and their children, nested. The caller decides what control each one gets. */
export function OptionList({ options, renderControl, parent }: Props) {
  return (
    <ul className={styles.options}>
      {Object.values(options).map((option) => (
        <li key={option.key}>
          <label className={styles.option}>
            {renderControl(option, parent)}
            <span>
              <LinkedText text={option.label} />
            </span>
          </label>
          {option.children && <OptionList options={option.children} parent={option} renderControl={renderControl} />}
        </li>
      ))}
    </ul>
  );
}
