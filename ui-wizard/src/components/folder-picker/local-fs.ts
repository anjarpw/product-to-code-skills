// Browser-only helpers for the File System Access API (Chrome, Edge and other Chromium browsers).
// No dependencies. Import these only from client code ('use client' components, effects, event handlers).

interface PickerWindow {
  showDirectoryPicker?: (options?: { mode?: 'read' | 'readwrite'; id?: string }) => Promise<FileSystemDirectoryHandle>;
  showOpenFilePicker?: (options?: {
    multiple?: boolean;
    types?: { description?: string; accept: Record<string, string[]> }[];
  }) => Promise<FileSystemFileHandle[]>;
}

type Mode = 'read' | 'readwrite';
interface PermissionHandle {
  queryPermission?: (d: { mode: Mode }) => Promise<PermissionState>;
  requestPermission?: (d: { mode: Mode }) => Promise<PermissionState>;
}

export const MAX_TEXT_BYTES = 2 * 1024 * 1024;

export class LocalFsError extends Error {}

/** False on the server, and in Firefox and Safari. Call it in an effect, not while rendering. */
export function isFsAccessSupported(): boolean {
  return typeof window !== 'undefined' && typeof (window as PickerWindow).showDirectoryPicker === 'function';
}

const cancelled = (e: unknown) => e instanceof DOMException && e.name === 'AbortError';

/** Let the user pick a folder. Returns null if they cancel. Must run from a click or key press. */
export async function pickDirectory(options: { mode?: Mode; id?: string } = {}): Promise<FileSystemDirectoryHandle | null> {
  const w = window as PickerWindow;
  if (!w.showDirectoryPicker) throw new LocalFsError('This browser cannot open folders. Use Chrome or Edge.');
  try {
    return await w.showDirectoryPicker({ mode: options.mode ?? 'read', id: options.id });
  } catch (e) {
    if (cancelled(e)) return null;
    throw e;
  }
}

/** Like a file upload, but returns the text. Returns null if the user cancels. */
export async function pickTextFile(
  accept: Record<string, string[]> = { 'text/*': ['.md', '.txt', '.json', '.yaml', '.yml'] },
): Promise<{ name: string; text: string } | null> {
  const w = window as PickerWindow;
  if (!w.showOpenFilePicker) throw new LocalFsError('This browser cannot open files this way. Use Chrome or Edge.');
  try {
    const [handle] = await w.showOpenFilePicker({ multiple: false, types: [{ accept }] });
    if (!handle) return null;
    return { name: handle.name, text: await readHandleText(handle) };
  } catch (e) {
    if (cancelled(e)) return null;
    throw e;
  }
}

async function readHandleText(handle: FileSystemFileHandle, maxBytes = MAX_TEXT_BYTES): Promise<string> {
  const file = await handle.getFile();
  if (file.size > maxBytes) throw new LocalFsError(`${file.name} is larger than ${Math.round(maxBytes / 1024)} KB`);
  return file.text();
}

function segments(relPath: string): string[] {
  const parts = relPath.split(/[\\/]/).filter((s) => s !== '');
  if (parts.length === 0 || parts.some((s) => s === '.' || s === '..')) throw new LocalFsError(`Not a valid path inside the folder: ${relPath}`);
  return parts;
}

/** Read a text file by path inside the picked folder, for example 'docs/prd.md'. Cannot leave the folder. */
export async function readText(dir: FileSystemDirectoryHandle, relPath: string, maxBytes = MAX_TEXT_BYTES): Promise<string> {
  const parts = segments(relPath);
  let current = dir;
  for (const name of parts.slice(0, -1)) current = await current.getDirectoryHandle(name);
  return readHandleText(await current.getFileHandle(parts[parts.length - 1]!), maxBytes);
}

export async function readJson<T = unknown>(dir: FileSystemDirectoryHandle, relPath: string): Promise<T> {
  return JSON.parse(await readText(dir, relPath)) as T;
}

/** True when the path exists as a file. */
export async function fileExists(dir: FileSystemDirectoryHandle, relPath: string): Promise<boolean> {
  try {
    const parts = segments(relPath);
    let current = dir;
    for (const name of parts.slice(0, -1)) current = await current.getDirectoryHandle(name);
    await current.getFileHandle(parts[parts.length - 1]!);
    return true;
  } catch {
    return false;
  }
}

export interface FsEntry {
  name: string;
  /** Path relative to the folder you listed, with forward slashes. */
  path: string;
  kind: 'file' | 'directory';
  children?: FsEntry[];
}

/** Folders first, then files, sorted by name. `depth` 0 lists one level only. */
export async function listDir(
  dir: FileSystemDirectoryHandle,
  { depth = 0, skip = ['node_modules', '.git'] }: { depth?: number; skip?: string[] } = {},
  prefix = '',
): Promise<FsEntry[]> {
  const out: FsEntry[] = [];
  // entries() is missing from some TypeScript DOM libs, so reach it through a cast.
  const entries = (dir as unknown as { entries(): AsyncIterable<[string, FileSystemHandle]> }).entries();
  for await (const [name, handle] of entries) {
    if (skip.includes(name)) continue;
    const path = prefix ? `${prefix}/${name}` : name;
    if (handle.kind === 'directory') {
      const children = depth > 0 ? await listDir(handle as FileSystemDirectoryHandle, { depth: depth - 1, skip }, path) : undefined;
      out.push({ name, path, kind: 'directory', children });
    } else {
      out.push({ name, path, kind: 'file' });
    }
  }
  return out.sort((a, b) => (a.kind === b.kind ? a.name.localeCompare(b.name, undefined, { numeric: true }) : a.kind === 'directory' ? -1 : 1));
}

// ---- remember the folder between visits (handles can be stored in IndexedDB) ----

const DB = 'local-fs';
const STORE = 'handles';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function withStore<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const req = run(db.transaction(STORE, mode).objectStore(STORE));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  } finally {
    db.close();
  }
}

export const saveHandle = (key: string, h: FileSystemDirectoryHandle) => withStore('readwrite', (s) => s.put(h, key)).then(() => undefined);
export const loadHandle = (key: string) => withStore<FileSystemDirectoryHandle | undefined>('readonly', (s) => s.get(key));
export const forgetHandle = (key: string) => withStore('readwrite', (s) => s.delete(key)).then(() => undefined);

/** 'granted' needs no prompt. 'prompt' means call requestAccess() from a click. */
export async function queryAccess(h: FileSystemDirectoryHandle, mode: Mode = 'read'): Promise<PermissionState> {
  return (await (h as unknown as PermissionHandle).queryPermission?.({ mode })) ?? 'prompt';
}

/** Ask the user to allow access again. Must run from a click or key press. */
export async function requestAccess(h: FileSystemDirectoryHandle, mode: Mode = 'read'): Promise<boolean> {
  return (await (h as unknown as PermissionHandle).requestPermission?.({ mode })) === 'granted';
}
