"use client";

import { useSyncExternalStore } from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";

export type Workspace = {
  name: string;
  rootDirectory: string;
};

const STORAGE_KEY = "ui-wizard-workspaces";

const neverChanges = () => () => {};

/** Reads the stored map of name to root directory. Anything unreadable counts as no workspaces. */
function parse(stored: string | null): Workspace[] {
  try {
    const map: unknown = JSON.parse(stored ?? "{}");
    if (typeof map !== "object" || map === null) return [];
    return Object.entries(map)
      .filter((entry): entry is [string, string] => typeof entry[1] === "string")
      .map(([name, rootDirectory]) => ({ name, rootDirectory }));
  } catch {
    return [];
  }
}

/** The registered workspaces, kept in localStorage. */
export function useWorkspaces() {
  const [stored, save] = useLocalStorage(STORAGE_KEY);
  const workspaces = parse(stored);
  /** False on the server and during hydration, when localStorage cannot be read yet. */
  const isLoaded = useSyncExternalStore(neverChanges, () => true, () => false);

  function addWorkspace({ name, rootDirectory }: Workspace) {
    const all = [...workspaces, { name, rootDirectory }];
    save(JSON.stringify(Object.fromEntries(all.map((w) => [w.name, w.rootDirectory]))));
  }

  return { workspaces, isLoaded, addWorkspace };
}
