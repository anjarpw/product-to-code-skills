"use client";

import { createContext, useContext } from "react";

/** A tab that shows a skill's SKILL.md has this prefix before the skill's name instead of a file path. */
export const SKILL_TAB = "skill:";

export const skillTab = (skill: string) => `${SKILL_TAB}${skill}`;
export const isSkillTab = (key: string) => key.startsWith(SKILL_TAB);
export const skillOf = (key: string) => key.slice(SKILL_TAB.length);

/** Opens a tab by its key: a path in `.aicontext/`, or a skill. Null outside the workspace page. */
export const OpenTabContext = createContext<((key: string) => void) | null>(null);

export const useOpenTab = () => useContext(OpenTabContext);
