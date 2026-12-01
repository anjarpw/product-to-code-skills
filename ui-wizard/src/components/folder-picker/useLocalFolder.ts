'use client';
import { useCallback, useEffect, useState } from 'react';
import {
  forgetHandle, isFsAccessSupported, listDir, loadHandle, pickDirectory, queryAccess, readText, requestAccess, saveHandle,
  type FsEntry,
} from './local-fs';

export interface LocalFolder {
  name: string;
  handle: FileSystemDirectoryHandle;
}

/**
 * Pick a local folder and read from it. With `storageKey` the folder is remembered, and on the next
 * visit it comes back at once, or as `pending` when the browser needs one click to allow access again.
 */
export function useLocalFolder(storageKey?: string) {
  const [supported, setSupported] = useState<boolean | null>(null); // null until the browser is known
  const [folder, setFolder] = useState<LocalFolder | null>(null);
  const [pending, setPending] = useState<LocalFolder | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const ok = isFsAccessSupported();
    setSupported(ok);
    if (!ok || !storageKey) return;
    let live = true;
    loadHandle(storageKey)
      .then(async (h) => {
        if (!h || !live) return;
        const entry = { name: h.name, handle: h };
        if ((await queryAccess(h)) === 'granted') setFolder(entry);
        else setPending(entry);
      })
      .catch(() => undefined); // a failed restore just means the user picks again
    return () => {
      live = false;
    };
  }, [storageKey]);

  const fail = (e: unknown) => setError(e instanceof Error ? e.message : String(e));

  /** Call from a click handler. */
  const pick = useCallback(async () => {
    setError(null);
    try {
      const handle = await pickDirectory({ mode: 'read', id: storageKey });
      if (!handle) return null;
      const entry = { name: handle.name, handle };
      setFolder(entry);
      setPending(null);
      if (storageKey) await saveHandle(storageKey, handle).catch(() => undefined);
      return entry;
    } catch (e) {
      fail(e);
      return null;
    }
  }, [storageKey]);

  /** Call from a click handler: re-allow a remembered folder. */
  const reconnect = useCallback(async () => {
    if (!pending) return;
    setError(null);
    try {
      if (await requestAccess(pending.handle)) {
        setFolder(pending);
        setPending(null);
      }
    } catch (e) {
      fail(e);
    }
  }, [pending]);

  const forget = useCallback(async () => {
    setFolder(null);
    setPending(null);
    if (storageKey) await forgetHandle(storageKey).catch(() => undefined);
  }, [storageKey]);

  const read = useCallback(
    async (path: string): Promise<string> => {
      if (!folder) throw new Error('No folder picked yet');
      return readText(folder.handle, path);
    },
    [folder],
  );

  const list = useCallback(
    async (opts?: { depth?: number }): Promise<FsEntry[]> => {
      if (!folder) throw new Error('No folder picked yet');
      return listDir(folder.handle, opts);
    },
    [folder],
  );

  return { supported, folder, pending, error, pick, reconnect, forget, read, list };
}
