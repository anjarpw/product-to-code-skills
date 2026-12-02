"use client";

import { useState, type ReactNode } from "react";
import colors from "../code-view/code-view.module.css";
import styles from "./json-tree.module.css";

type Props = {
  value: unknown;
  /** How the text of a string value is shown, for example with its IDs as links. */
  renderText?: (text: string) => ReactNode;
  /** How many levels are open at first. */
  openDepth?: number;
};

const isContainer = (value: unknown): value is object => typeof value === "object" && value !== null;
const sizeOf = (value: object) => (Array.isArray(value) ? value.length : Object.keys(value).length);

/**
 * JSON in color where every object and array opens and closes on its own. "Expand all" and "Collapse all"
 * set them all at once. It is shown as the JSON would be written, one line per property or item.
 */
export function JsonTree({ value, renderText = (text) => text, openDepth = 2 }: Props) {
  // A new `generation` starts every node over with the new depth.
  const [{ depth, generation }, setOpen] = useState({ depth: openDepth, generation: 0 });
  const setAll = (next: number) => setOpen((open) => ({ depth: next, generation: open.generation + 1 }));

  return (
    <div className={styles.tree}>
      <div className={styles.controls}>
        <button type="button" onClick={() => setAll(Infinity)}>
          Expand all
        </button>
        <button type="button" onClick={() => setAll(1)}>
          Collapse all
        </button>
      </div>
      <Node key={generation} value={value} level={0} openDepth={depth} renderText={renderText} isLast />
    </div>
  );
}

function Primitive({ value, renderText }: { value: unknown; renderText: (text: string) => ReactNode }) {
  if (typeof value === "string") return <span className={colors.string}>{renderText(JSON.stringify(value))}</span>;
  if (typeof value === "number") return <span className={colors.number}>{String(value)}</span>;
  return <span className={colors.keyword}>{String(value)}</span>;
}

type NodeProps = {
  /** The property name, when this value is a property of an object. */
  name?: string;
  value: unknown;
  level: number;
  openDepth: number;
  renderText: (text: string) => ReactNode;
  isLast: boolean;
};

function Node({ name, value, level, openDepth, renderText, isLast }: NodeProps) {
  const [isOpen, setIsOpen] = useState(level < openDepth);
  const comma = isLast ? "" : ",";
  const label = name !== undefined && (
    <>
      <span className={colors.key}>{JSON.stringify(name)}</span>
      {": "}
    </>
  );

  if (!isContainer(value)) {
    return (
      <div className={styles.line}>
        {label}
        <Primitive value={value} renderText={renderText} />
        {comma}
      </div>
    );
  }

  const isArray = Array.isArray(value);
  const [open, close] = isArray ? ["[", "]"] : ["{", "}"];
  const size = sizeOf(value);

  if (size === 0) {
    return (
      <div className={styles.line}>
        {label}
        {open}
        {close}
        {comma}
      </div>
    );
  }

  const entries: [string | undefined, unknown][] = isArray
    ? (value as unknown[]).map((item) => [undefined, item])
    : Object.entries(value);

  return (
    <div>
      <div className={styles.line}>
        <button type="button" className={styles.toggle} aria-expanded={isOpen} aria-label={isOpen ? "Collapse" : "Expand"} onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? "▾" : "▸"}
        </button>
        {label}
        {open}
        {!isOpen && (
          <>
            <button type="button" className={styles.summary} onClick={() => setIsOpen(true)}>
              {size} {isArray ? (size === 1 ? "item" : "items") : size === 1 ? "key" : "keys"}
            </button>
            {close}
            {comma}
          </>
        )}
      </div>
      {isOpen && (
        <>
          <div className={styles.children}>
            {entries.map(([childName, child], index) => (
              <Node key={index} name={childName} value={child} level={level + 1} openDepth={openDepth} renderText={renderText} isLast={index === entries.length - 1} />
            ))}
          </div>
          <div className={styles.line}>
            {close}
            {comma}
          </div>
        </>
      )}
    </div>
  );
}
