/** The definitions of each workspace, kept in memory and read again when its files change. */
import "server-only";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { isItemId } from "./id-notation";
import { aicontextFileNames } from "./read-workspace";
import { definingFiles, extractDefinitions, type Definition, type DefinitionIndex } from "./step-commands/definitions";

type Cached = { signature: string; index: DefinitionIndex };

// One index per workspace: the same ID means different things in different workspaces.
const cache = new Map<string, Cached>();

async function indexOf(rootDirectory: string): Promise<DefinitionIndex> {
  const key = path.resolve(/*turbopackIgnore: true*/ rootDirectory);
  const dir = path.join(/*turbopackIgnore: true*/ key, ".aicontext");
  const pathOf = (name: string) => path.join(/*turbopackIgnore: true*/ dir, name);

  const names = definingFiles(await aicontextFileNames(dir)).map((file) => file.name);
  // Names, times and sizes are enough to notice a change without reading the files.
  const infos = await Promise.all(names.map((name) => stat(/*turbopackIgnore: true*/ pathOf(name))));
  const signature = names.map((name, i) => `${name}:${infos[i].mtimeMs}:${infos[i].size}`).join("|");

  const cached = cache.get(key);
  if (cached?.signature === signature) return cached.index;

  const files = await Promise.all(
    names.map(async (name) => ({ name, text: await readFile(/*turbopackIgnore: true*/ pathOf(name), "utf8") })),
  );
  const index = extractDefinitions(files);
  cache.set(key, { signature, index });
  return index;
}

/** The definition of an ID such as `ENT-001` in this workspace, or null when there is none. */
export async function findDefinition(rootDirectory: string, id: string): Promise<Definition | null> {
  if (!isItemId(id)) return null;
  return (await indexOf(rootDirectory)).get(id) ?? null;
}
