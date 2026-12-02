"use client";

import { stepConfig } from "@/lib/configuration";
import { skillTab, useOpenTab } from "../open-tab";
import styles from "../workspace.module.css";

export type GoalStep = "setup" | 0 | 1 | 2 | 3 | 4 | 5;

/**
 * One paragraph on the goal of a stage, and a link that opens the skill (SKILL.md) in a tab next to the files.
 * The text and the skill come from configuration.json; step 0 points to step 1, which reads what step 0 saves.
 */
export function StepGoal({ step, text }: { step: GoalStep; text?: string }) {
  const config = stepConfig(step);
  const openTab = useOpenTab();

  return (
    <p>
      {text ?? config.description}
      {config.skillLink && (
        <>
          {" "}
          <a
            href={`/agent-claude/skills/${config.skillLink}/SKILL.md`}
            className={styles.skillLink}
            target="_blank"
            rel="noreferrer"
            onClick={(event) => {
              // Without the tab bar (no provider), the link works as a plain link to a new browser tab.
              if (!openTab) return;
              event.preventDefault();
              openTab(skillTab(config.skillLink!));
            }}
          >
            See the skill (SKILL.md) →
          </a>
        </>
      )}
    </p>
  );
}
