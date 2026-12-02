"use client";

import { useEffect, useState } from "react";
import type { StatusResult } from "@/lib/step-commands/workspace-status";
import { getWorkspaceStatus } from "./actions";

const POLL_MS = 5000;
/** While Claude runs, so that what it is doing stays close to what it is doing now. */
const RUNNING_POLL_MS = 1500;

export const unreachable = (): StatusResult => ({ error: "Could not reach the server." });

/**
 * Asks the server for the status now, and again every few seconds while the page is shown.
 * Without a root directory it waits.
 */
export function useWorkspaceStatus(rootDirectory: string | undefined) {
  const [result, setResult] = useState<StatusResult | null>(null);

  useEffect(() => {
    if (!rootDirectory) return;
    let isCurrent = true;
    let timer: ReturnType<typeof setTimeout> | undefined;

    // The next request is planned after this one ends, so slow checks never pile up.
    async function poll(dir: string) {
      const next = await getWorkspaceStatus(dir).catch(unreachable);
      if (!isCurrent) return;
      setResult(next);
      const isRunning = "status" in next && next.job?.state === "running";
      timer = setTimeout(poll, isRunning ? RUNNING_POLL_MS : POLL_MS, dir);
    }

    poll(rootDirectory);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [rootDirectory]);

  return [result, setResult] as const;
}
