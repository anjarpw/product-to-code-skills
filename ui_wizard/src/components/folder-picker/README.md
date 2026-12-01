# local-fs: pick a local folder in a Next.js page

Copy the three files into your project (here: `src/components/folder-picker/`; `index.ts` re-exports everything). No packages needed. Works in Chrome and Edge only.

## 1. Folder picker with the hook (like a file upload, for a folder)

```tsx
'use client';
import { useState } from 'react';
import { useLocalFolder } from '@/components/folder-picker/useLocalFolder';

export default function Page() {
  const { supported, folder, pick, read, error } = useLocalFolder('my-project');
  const [text, setText] = useState('');

  if (supported === false) return <p>Use Chrome or Edge.</p>;
  return (
    <>
      <button onClick={pick}>{folder ? folder.name : 'Choose folder…'}</button>
      <button disabled={!folder} onClick={async () => setText(await read('docs/prd.md'))}>Read docs/prd.md</button>
      {error && <p>{error}</p>}
      <pre>{text}</pre>
    </>
  );
}
```

`read(path)` returns the file as a string. Paths are relative to the picked folder and cannot go outside it (`..` is rejected). `list({ depth: 2 })` returns the folder tree.

## 2. Ready-made button

```tsx
<FolderPicker storageKey="my-project" onChange={(folder) => setFolder(folder)} />
```
`folder.handle` is the folder; pass it to `readText(folder.handle, 'a/b.md')`, `readJson`, `listDir`, `fileExists`.

## 3. Single file, exactly like an upload

```ts
import { pickTextFile } from '@/components/folder-picker/local-fs';
const file = await pickTextFile();   // { name, text } or null if cancelled
```
Call it from a click handler.

## Things to know
- Must run in the browser: use it only in `'use client'` files, inside clicks or effects. Never at the top level of a server component.
- Picker calls need a user click. Remembered folders (with `storageKey`) come back on the next visit, but the browser may ask for one click ("Allow access again") before reading.
- Works on `localhost` or HTTPS only.
- The page gets a handle, not a path like `C:\...`. It cannot tell a server or the Claude CLI where the folder is. If a process needs the real path, ask the user to type it, or use a server route.
- Read-only by default (`mode: 'read'`). Writing needs `pickDirectory({ mode: 'readwrite' })`.
