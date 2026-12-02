/**
 * Step 5 as ui-wizard runs it. Phase A writes `task-breakdown-plan.json` (the epic and the stories); phase B
 * writes the task files of one story into its folder; phase C writes `index.md` and the Jira CSV.
 * The shape of the plan: agents/.claude/skills/step-5-dev-plan/plan.types.ts.
 *
 * Pure rules: reading and writing the disk is done elsewhere.
 */

/** The plan, inside `.aicontext/step-5-dev-plan/`. */
export const PLAN_FILE = "task-breakdown-plan.json";
/** The context of one story, written by ui-wizard into the story's folder before phase B. */
export const STORY_CONTEXT_FILE = "story-context.json";

export type PlannedStory = {
  id: string;
  name: string;
  kind: "setup" | "feature" | "release";
  story: string;
  requirements: string[];
  use_cases: string[];
  also_covered_by: string[];
};

export type StoryStatus = {
  id: string;
  name: string;
  kind: PlannedStory["kind"];
  /** The story's folder inside `step-5-dev-plan/`: the one found on disk, or the one to create. */
  folder: string;
  /** The task files (.md) in its folder, as paths inside `step-5-dev-plan/`. */
  taskFiles: string[];
};

type Json = Record<string, unknown>;
const isObject = (value: unknown): value is Json => typeof value === "object" && value !== null && !Array.isArray(value);
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const strings = (value: unknown): string[] => list(value).filter((item): item is string => typeof item === "string");

/** The stories of the plan, or null when the text is not a plan. */
export function parsePlan(text: string | undefined): PlannedStory[] | null {
  if (!text) return null;
  let plan: unknown;
  try {
    plan = JSON.parse(text.replace(/^﻿/, ""));
  } catch {
    return null;
  }
  if (!isObject(plan) || !Array.isArray(plan.stories)) return null;
  return plan.stories.filter(isObject).flatMap((story) => {
    if (typeof story.id !== "string" || typeof story.name !== "string") return [];
    const kind = story.kind === "setup" || story.kind === "release" ? story.kind : "feature";
    return [
      {
        id: story.id,
        name: story.name,
        kind,
        story: typeof story.story === "string" ? story.story : "",
        requirements: strings(story.requirements),
        use_cases: strings(story.use_cases),
        also_covered_by: strings(story.also_covered_by),
      },
    ];
  });
}

/** `STORY-4` is number 4. */
const numberOf = (id: string) => Number(/(\d+)$/.exec(id)?.[1] ?? 0);

/** The folder a story's files go in: its code with two digits and its name, such as `STORY-04-record-stock-in`. */
export function storyFolder(story: Pick<PlannedStory, "id" | "name">): string {
  const slug = story.name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/, "");
  const code = `STORY-${String(numberOf(story.id)).padStart(2, "0")}`;
  return slug ? `${code}-${slug}` : code;
}

/**
 * Each story with its folder and task files. The folder is found by its code alone (`STORY-04` or `STORY-04-...`),
 * so a story whose name was written a little differently is still found.
 */
export function storyStatuses(stories: PlannedStory[], devPlanFiles: string[]): StoryStatus[] {
  const folders = [...new Set(devPlanFiles.filter((name) => name.includes("/")).map((name) => name.split("/")[0]))];
  return stories.map((story) => {
    const code = storyFolder(story).split("-").slice(0, 2).join("-");
    const folder = folders.find((name) => name === code || name.startsWith(`${code}-`)) ?? storyFolder(story);
    const taskFiles = devPlanFiles.filter((name) => name.startsWith(`${folder}/`) && name.toLowerCase().endsWith(".md")).sort();
    return { id: story.id, name: story.name, kind: story.kind, folder, taskFiles };
  });
}

// ---------------------------------------------------------------------------------------------------------------
// The context of one story
// ---------------------------------------------------------------------------------------------------------------

type Results = { prd: unknown; design: unknown; guideline: unknown };

const byIds = (items: unknown, ids: Set<string>, key = "id") => list(items).filter((item) => isObject(item) && ids.has(String(item[key])));
const pick = (item: unknown, keys: string[]) => (isObject(item) ? Object.fromEntries(keys.filter((key) => key in item).map((key) => [key, item[key]])) : {});

/** The DTOs an item mentions by name, and the DTOs those mention, until nothing new is found. */
function dtosUsedBy(items: unknown[], dtos: unknown[]): unknown[] {
  const named = new Map(dtos.filter(isObject).map((dto) => [String(dto.name), dto]));
  const found = new Set<string>();
  let text = JSON.stringify(items);
  for (;;) {
    const fresh = [...named.keys()].filter((name) => !found.has(name) && new RegExp(`\\b${name}\\b`).test(text));
    if (fresh.length === 0) break;
    fresh.forEach((name) => found.add(name));
    text = JSON.stringify(fresh.map((name) => named.get(name)));
  }
  return [...found].map((name) => named.get(name));
}

/** What every story needs from step 3: how code is written and checked here. */
function guidelineFor(guideline: unknown) {
  return pick(guideline, ["apps", "libraries", "service_integrations", "folder_structure", "conventions", "boundary_enforcement", "quality_gates"]);
}

/**
 * The context of one story, taken from the results of steps 1 to 3 by rule, so that phase B needs to read nothing else.
 * Feature stories get the items of their requirements and use cases; Setup gets the whole stack and model;
 * Release readiness gets the quality requirements and the definition of done.
 */
export function buildStoryContext(story: PlannedStory, { prd, design, guideline }: Results, step4Files: string[]) {
  const p = isObject(prd) ? prd : {};
  const d = isObject(design) ? design : {};
  const g = isObject(guideline) ? guideline : {};
  const step4 = {
    api_contract: step4Files.filter((name) => name.startsWith("api/")).map((name) => `.aicontext/step-4-deliverables/${name}`),
    migrations: step4Files.filter((name) => name.startsWith("migrations/")).map((name) => `.aicontext/step-4-deliverables/${name}`),
  };
  const shared = {
    story,
    epic: pick(p.summary, ["problem", "goal"]),
    api_conventions: d.api_conventions ?? null,
    security: d.security ?? [],
    layers: isObject(d.structure) ? d.structure.layers : [],
    testing_strategy: d.testing_strategy ?? [],
    guideline: guidelineFor(g),
    step4,
  };

  if (story.kind === "setup") {
    return {
      ...shared,
      stack: d.stack,
      structure: d.structure,
      services: d.services ?? [],
      scaffold: g.scaffold ?? null,
      environment_variables: g.environment_variables ?? [],
      entities: p.entities ?? [],
      relationships: p.relationships ?? [],
      data_model: d.data_model ?? [],
      dtos: d.dtos ?? [],
      use_cases: list(d.use_cases).map((useCase) => pick(useCase, ["id", "name"])),
      decisions: d.decisions ?? [],
      cross_cutting: d.cross_cutting ?? null,
    };
  }

  if (story.kind === "release") {
    return {
      ...shared,
      non_functional: p.non_functional ?? [],
      definition_of_done: p.definition_of_done ?? [],
      deployment: isObject(d.stack) ? d.stack.deployment : null,
      environment_variables: g.environment_variables ?? [],
      risks: d.risks ?? [],
    };
  }

  const requirementIds = new Set(story.requirements);
  const requirements = byIds(p.requirements, requirementIds);
  const useCaseIds = new Set([...story.use_cases, ...story.also_covered_by]);
  for (const useCase of list(d.use_cases)) {
    if (isObject(useCase) && strings(useCase.requirements).some((id) => requirementIds.has(id))) useCaseIds.add(String(useCase.id));
  }
  const useCases = byIds(d.use_cases, useCaseIds);
  const endpoints = list(d.api).filter((endpoint) => isObject(endpoint) && useCaseIds.has(String(endpoint.use_case)));

  const entityIds = new Set([...requirements, ...useCases].flatMap((item) => (isObject(item) ? strings(item.entities) : [])));
  const actorIds = new Set(requirements.flatMap((item) => (isObject(item) ? strings(item.actors) : [])));
  const decisions = list(d.decisions).filter((decision) => isObject(decision) && strings(decision.drivers).some((id) => requirementIds.has(id)));

  return {
    ...shared,
    requirements,
    actors: byIds(p.actors, actorIds),
    entities: byIds(p.entities, entityIds),
    relationships: list(p.relationships).filter((item) => isObject(item) && entityIds.has(String(item.from)) && entityIds.has(String(item.to))),
    use_cases: useCases,
    /** Which use cases this story implements, and which it only relies on (implemented by another story). */
    implements: story.use_cases,
    also_covered_by: story.also_covered_by,
    endpoints,
    // The error body is named in the API conventions, not in each endpoint.
    dtos: dtosUsedBy([...endpoints, d.api_conventions], list(d.dtos)),
    tables: list(d.data_model).filter((table) => isObject(table) && entityIds.has(String(table.entity))),
    decisions,
  };
}
