"use client";

import type { RunConfig } from "@/lib/configuration";
import { skillTab, useOpenTab } from "../open-tab";
import styles from "../workspace.module.css";

/**
 * One paragraph on what an action does, shown before the user starts it, and a link that opens the SKILL.md
 * the action starts from in a tab next to the files. Text and skill come from configuration.json, per action.
 */
export function ActionGoal({ action, text }: { action: Pick<RunConfig, "description" | "skill">; text?: string }) {
  const openTab = useOpenTab();
  const { skill } = action;

  return (
    <p>
      {text ?? action.description}
      {skill && (
        <>
          {" "}
          <a
            href={`/agent-claude/skills/${skill}/SKILL.md`}
            target="_blank"
            rel="noreferrer"
            className={styles.skillLink}
            onClick={(event) => {
              // Without the tab bar (no provider), the link works as a plain link to a new browser tab.
              if (!openTab) return;
              event.preventDefault();
              openTab(skillTab(skill));
            }}
          >
            See the skill (SKILL.md) →
          </a>
        </>
      )}
    </p>
  );
}
