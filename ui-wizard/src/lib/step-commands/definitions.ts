/**
 * Where each ID is defined in the generated JSON. Pure: it gets the file texts and returns the index.
 * Only definitions count; an ID that is merely referred to (`REQ-001` inside a use case) is not one.
 */
import { ID_PREFIXES, parseItemId, type IdPrefix, type ItemId } from "../id-notation";
import { parseStepFileName, type StepFile, type StepNumber } from "./step-files";

export type Definition = {
  id: ItemId;
  /** What it is, such as "entity". */
  kind: string;
  step: StepNumber;
  /** The file it was taken from, in `.aicontext/`. */
  file: string;
  /** The item it belongs to: the requirement of an acceptance criterion. */
  parent?: ItemId;
  /** The object as written in the file. */
  value: Record<string, unknown>;
};

export type DefinitionIndex = Map<ItemId, Definition>;

type Source = {
  /** The array in the step's result that holds the items. */
  list: string;
  prefix: IdPrefix;
  /** Items listed inside each of these. */
  nested?: { list: string; prefix: IdPrefix };
};

/** The paths into each step's result (C file). Shapes: the `output.types.ts` of the step's skill. */
const RESULT_SOURCES: Record<StepNumber, Source[]> = {
  1: [
    { list: "actors", prefix: "ACT" },
    { list: "entities", prefix: "ENT" },
    { list: "requirements", prefix: "REQ", nested: { list: "acceptance_criteria", prefix: "ACC" } },
    { list: "non_functional", prefix: "NFR" },
    { list: "definition_of_done", prefix: "DOD" },
  ],
  2: [
    { list: "decisions", prefix: "ADR" },
    { list: "services", prefix: "SVC" },
    { list: "content_model", prefix: "CTY" },
    { list: "use_cases", prefix: "USC" },
    { list: "api", prefix: "API" },
  ],
  3: [{ list: "conventions", prefix: "CONV" }],
};

/** Questions are identified by `key`, in the A files (asked) and B files (answered). */
const QUESTION_PREFIX: Record<StepNumber, IdPrefix> = { 1: "QRQ", 2: "QAR", 3: "QIM" };

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const objectsOf = (value: unknown) => (Array.isArray(value) ? value.filter(isObject) : []);

function parse(text: string): unknown {
  try {
    return JSON.parse(text.replace(/^﻿/, ""));
  } catch {
    return null; // a half-written or broken file defines nothing
  }
}

/** The files that define something: every A and B file, and the latest C file of each step. Oldest first. */
export function definingFiles(fileNames: string[]): StepFile[] {
  const files = fileNames
    .map(parseStepFileName)
    .filter((file): file is StepFile => file !== null)
    .sort((a, b) => a.step - b.step || a.counter - b.counter);

  const latestResults = new Map(files.filter((file) => file.subStep === "C").map((file) => [file.step, file.name]));
  return files.filter((file) => file.subStep !== "C" || latestResults.get(file.step) === file.name);
}

export function extractDefinitions(files: { name: string; text: string }[]): DefinitionIndex {
  const texts = new Map(files.map((file) => [file.name, file.text]));
  const index: DefinitionIndex = new Map();

  function add(item: Record<string, unknown>, idField: "id" | "key", prefix: IdPrefix, file: StepFile, parent?: ItemId) {
    const id = item[idField];
    if (typeof id !== "string" || parseItemId(id)?.prefix !== prefix) return;
    const { step, label } = ID_PREFIXES[prefix];
    index.set(id as ItemId, { id: id as ItemId, kind: label, step, file: file.name, parent, value: item });
  }

  // Oldest first, so a later file replaces an earlier one: an answered question replaces the asked one.
  for (const file of definingFiles([...texts.keys()])) {
    const content = parse(texts.get(file.name)!);

    if (file.subStep !== "C") {
      for (const question of objectsOf(content)) add(question, "key", QUESTION_PREFIX[file.step], file);
      continue;
    }

    if (!isObject(content)) continue;
    for (const { list, prefix, nested } of RESULT_SOURCES[file.step]) {
      for (const item of objectsOf(content[list])) {
        add(item, "id", prefix, file);
        if (!nested) continue;
        for (const child of objectsOf(item[nested.list])) add(child, "id", nested.prefix, file, item.id as ItemId);
      }
    }
  }

  return index;
}
