"use client";

import { useState } from "react";
import { configuration, type RunChoice, type RunConfig } from "@/lib/configuration";
import styles from "../workspace.module.css";

/**
 * The model and effort for the next run. They start at the recommendation of the run's configuration;
 * `key` names the run, so that a different run (another substep) starts at its own recommendation again.
 */
export function useRunChoice(run: RunConfig, key: string) {
  const [picked, setPicked] = useState<{ key: string } & RunChoice>({ key });
  const current = picked.key === key ? picked : { key };
  const choice: Required<RunChoice> = {
    model: current.model ?? run.model ?? "",
    effort: current.effort ?? run.effort ?? "",
    web: current.web ?? run.web ?? false,
    mcp: current.mcp ?? run.mcp ?? false,
  };
  return { choice, change: (next: RunChoice) => setPicked({ ...current, ...next, key }) };
}

type Props = {
  run: RunConfig;
  choice: Required<RunChoice>;
  onChange: (next: RunChoice) => void;
  disabled?: boolean;
};

type Level = { value: string; label: string; hint?: string };

/** One lever: its levels in order, the chosen one filled in and the recommended one starred. */
function Lever({ name, levels, value, recommended, onChange, disabled }: {
  name: string;
  levels: Level[];
  value: string;
  recommended: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className={styles.lever}>
      <span className={styles.leverName} id={`lever-${name}`}>
        {name}
      </span>
      <div className={styles.levels} role="radiogroup" aria-labelledby={`lever-${name}`}>
        {levels.map(({ value: level, label, hint }) => {
          const isRecommended = level === recommended;
          return (
            <button
              key={level}
              type="button"
              role="radio"
              aria-checked={level === value}
              disabled={disabled}
              title={[hint, isRecommended && "Recommended"].filter(Boolean).join(" · ")}
              onClick={() => onChange(level)}
            >
              {label}
              {isRecommended && (
                <span className={styles.star} aria-label="recommended">
                  ★
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** The model, effort and (where the run offers it) web levers for the next run; the starred level is the run's recommendation. */
export function RunOptions({ run, choice, onChange, disabled }: Props) {
  return (
    <div className={styles.runOptions}>
      <Lever name="Model" levels={configuration.choices.models} value={choice.model} recommended={run.model ?? ""} onChange={(model) => onChange({ model })} disabled={disabled} />
      <Lever name="Effort" levels={configuration.choices.efforts} value={choice.effort} recommended={run.effort ?? ""} onChange={(effort) => onChange({ effort })} disabled={disabled} />
      {run.web != null && (
        <Lever
          name="Web"
          levels={[{ value: "off", label: "Off" }, { value: "on", label: "On", hint: "WebSearch and WebFetch: slower and more tokens" }]}
          value={choice.web ? "on" : "off"}
          recommended={run.web ? "on" : "off"}
          onChange={(level) => onChange({ web: level === "on" })}
          disabled={disabled}
        />
      )}
      {run.mcp != null && (
        <Lever
          name="MCP"
          levels={[{ value: "off", label: "Off" }, { value: "on", label: "On", hint: "cleancode MCP server at 127.0.0.1:3333: must be running; more tokens" }]}
          value={choice.mcp ? "on" : "off"}
          recommended={run.mcp ? "on" : "off"}
          onChange={(level) => onChange({ mcp: level === "on" })}
          disabled={disabled}
        />
      )}
      <span className={styles.leverNote}>★ recommended</span>
    </div>
  );
}
