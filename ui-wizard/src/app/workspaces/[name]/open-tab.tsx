"use client";

import { createContext, useContext } from "react";

/**
 * A tab key is a path in `.aicontext/`, or, with this prefix, a path under `.claude/` such as
 * `claude:skills/step-1-req-refinement/SKILL.md`.
 */
export const CLAUDE_TAB = "claude:";

export const claudeTab = (claudePath: string) => `${CLAUDE_TAB}${claudePath}`;
export const isClaudeTab = (key: string) => key.startsWith(CLAUDE_TAB);
/** The path under `.claude/` that a claude tab shows. */
export const claudePathOf = (key: string) => key.slice(CLAUDE_TAB.length);

export const skillTab = (skill: string) => claudeTab(`skills/${skill}/SKILL.md`);

/** The skill a path under `.claude/` is the SKILL.md of, or null. */
export const skillOfPath = (claudePath: string) => /^skills\/([^/]+)\/SKILL\.md$/.exec(claudePath)?.[1] ?? null;

/** Opens a tab by its key. Null outside the workspace page. */
export const OpenTabContext = createContext<((key: string) => void) | null>(null);

export const useOpenTab = () => useContext(OpenTabContext);
