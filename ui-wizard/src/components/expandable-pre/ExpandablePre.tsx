"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./expandable-pre.module.css";

/**
 * A `<pre>` that shows its first lines only, with a button laid over its lower edge to expand it.
 * A short text has no button. The text can be long: nothing is cut, only hidden until it is expanded.
 */
export function ExpandablePre({ children, collapsedHeight = 320 }: { children: ReactNode; collapsedHeight?: number }) {
  const pre = useRef<HTMLPreElement>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLong, setIsLong] = useState(false);

  useEffect(() => {
    const element = pre.current;
    if (!element) return;
    // Measured when the size changes, and once when observing starts.
    const observer = new ResizeObserver(() => setIsLong(element.scrollHeight > collapsedHeight + 1));
    observer.observe(element);
    return () => observer.disconnect();
  }, [children, collapsedHeight]);

  const isCollapsed = isLong && !isExpanded;

  return (
    <div className={styles.wrapper}>
      <pre ref={pre} className={styles.pre} style={isCollapsed ? { maxHeight: collapsedHeight } : undefined}>
        {children}
      </pre>
      {isCollapsed && (
        <div className={styles.overlay}>
          <button type="button" onClick={() => setIsExpanded(true)}>
            Expand
          </button>
        </div>
      )}
      {isLong && isExpanded && (
        <button type="button" className={styles.collapse} onClick={() => setIsExpanded(false)}>
          Collapse
        </button>
      )}
    </div>
  );
}
