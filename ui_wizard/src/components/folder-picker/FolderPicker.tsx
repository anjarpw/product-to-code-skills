'use client';
import { useEffect } from 'react';
import { useLocalFolder, type LocalFolder } from './useLocalFolder';

interface Props {
  /** Called when a folder is picked or restored, and with null when it is forgotten. */
  onChange: (folder: LocalFolder | null) => void;
  /** Remembers the folder between visits under this name. */
  storageKey?: string;
  label?: string;
}

/** A button that works like a file upload, but for a whole folder. Keep this in a client component. */
export function FolderPicker({ onChange, storageKey = 'default-folder', label = 'Choose folder…' }: Props) {
  const { supported, folder, pending, error, pick, reconnect, forget } = useLocalFolder(storageKey);

  useEffect(() => onChange(folder), [folder]); // eslint-disable-line react-hooks/exhaustive-deps

  if (supported === null) return null; // not known until the browser has loaded
  if (!supported) return <p role="alert">This browser cannot open local folders. Use Chrome or Edge.</p>;

  return (
    <div>
      {folder ? (
        <>
          <strong>{folder.name}</strong>{' '}
          <button type="button" onClick={pick}>Change…</button>{' '}
          <button type="button" onClick={forget}>Forget</button>
        </>
      ) : pending ? (
        <>
          <span>{pending.name}</span>{' '}
          <button type="button" onClick={reconnect}>Allow access again</button>{' '}
          <button type="button" onClick={pick}>Choose another…</button>
        </>
      ) : (
        <button type="button" onClick={pick}>{label}</button>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
