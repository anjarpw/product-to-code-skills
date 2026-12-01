// Folders as a flat map keyed by full path. The hierarchy comes from the paths themselves.
// Used by the browser and the server, so no Node modules here.

/** `isLoaded`: the folders directly inside have been read, and are in the map. */
export type DirMap = Record<string, { isLoaded: boolean }>;

/** The folder above this full path, or null at the top of a drive, share or file system. */
export function parentPath(fullPath: string): string | null {
  const isPosix = fullPath.startsWith("/");
  const separator = isPosix ? "/" : "\\";
  const top = isPosix ? /^\/$/ : /^([A-Za-z]:\\|\\\\[^\\]+\\[^\\]+\\?)$/;
  if (top.test(fullPath)) return null;

  const cut = fullPath.lastIndexOf(separator);
  if (cut < 0) return null;
  const parent = fullPath.slice(0, cut);
  // A top folder keeps its trailing separator: "/", "C:\", "\\server\share\".
  const withSeparator = parent + separator;
  return parent === "" || top.test(withSeparator) ? withSeparator : parent;
}

/** All folders above this one, the topmost first and the parent last. */
export function ancestorPaths(fullPath: string): string[] {
  const parent = parentPath(fullPath);
  return parent === null ? [] : [...ancestorPaths(parent), parent];
}

/** Adds newly read folders. A folder that was loaded before stays loaded. */
export function mergeDirs(known: DirMap, found: DirMap): DirMap {
  const merged = { ...known };
  for (const [fullPath, { isLoaded }] of Object.entries(found)) {
    merged[fullPath] = { isLoaded: isLoaded || !!known[fullPath]?.isLoaded };
  }
  return merged;
}

/** Parent path to the paths directly inside it, sorted. */
export function childrenByParent(dirs: DirMap): Map<string, string[]> {
  const index = new Map<string, string[]>();
  for (const fullPath of Object.keys(dirs).sort((a, b) => a.localeCompare(b))) {
    const parent = parentPath(fullPath);
    if (parent === null) continue;
    const siblings = index.get(parent);
    if (siblings) siblings.push(fullPath);
    else index.set(parent, [fullPath]);
  }
  return index;
}
