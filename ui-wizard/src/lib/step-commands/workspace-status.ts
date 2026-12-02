/**
 * The chronological check of a workspace: setup, then steps 1 to 3 in order, then the step 4 checklist,
 * then step 5. Pure rules over a snapshot of the folder; reading the disk is done elsewhere.
 */
import { stepConfig } from "../configuration";
import { PLAN_FILE, parsePlan, storyStatuses, type StoryStatus } from "./dev-plan";
import { REQUIREMENT_FILE, STEPS, filesOfStep, type StepNumber } from "./step-files";

/** A file as the server found it. */
export type AicontextFile = {
  /** Relative to the folder it is listed for, with `/` separators. */
  name: string;
  /** Of the file's bytes, as `sha256sum` gives it. */
  sha256: string;
  /** ISO date and time. Absent where the file system does not keep it. */
  createdAt?: string;
  updatedAt: string;
};

export const namesOf = (files: AicontextFile[]) => files.map((file) => file.name);

export type WorkspaceSnapshot = {
  hasSkills: boolean;
  hasAicontext: boolean;
  /** Files directly in `.aicontext/`. */
  files: AicontextFile[];
  /** Content of the requirement and of every C file, by file name. */
  texts: Record<string, string>;
  /** Files under `.aicontext/step-4-deliverables/`. */
  deliverables: AicontextFile[];
  /** Files under `.aicontext/step-5-dev-plan/`. */
  devPlan: AicontextFile[];
};

export type StepState = "done" | "todo" | "stale" | "invalid" | "blocked";

export type StepStatus = {
  step: StepNumber;
  state: StepState;
  detail: string;
  /** For a step that is not done: whether anything has been written for it yet. */
  progress?: "not-started" | "in-progress";
  /** What to do now, in words. Only the first unfinished step has one. */
  action?: string;
  /** What that action is: run the agent, or answer the questions in `file`. */
  next?: "run" | "answer";
  file?: string;
};

export type DeliverableKey = "refined-prd" | "trd" | "api-contract" | "migrations" | "prototype";

export type Deliverable = {
  key: DeliverableKey;
  label: string;
  state: "done" | "missing" | "not-needed";
};

export type WorkspaceStatus = {
  /** What setup still has to create. Empty when the workspace is ready. */
  missingSetup: string[];
  /** Files directly in `.aicontext/`. */
  files: AicontextFile[];
  steps: StepStatus[];
  step4: {
    isUnlocked: boolean;
    deliverables: Deliverable[];
    files: AicontextFile[];
    /** True when every deliverable that step 5 reads is made or not needed. The others are optional. */
    isRequiredDone: boolean;
  };
  step5: {
    isUnlocked: boolean;
    /** Every story has its task files, and the index is written. */
    isDone: boolean;
    files: AicontextFile[];
    /** "missing" before phase A; "invalid" when the plan file cannot be read as a plan. */
    planState: "missing" | "invalid" | "ready";
    /** The stories of the plan with their folders and task files; [] until the plan is ready. */
    stories: StoryStatus[];
    /** `index.md` and the Jira CSV are written (phase C). */
    hasIndex: boolean;
  };
};

/** A Claude run started from ui-wizard. */
export type Job = {
  label: string;
  /** "stopped": the user stopped it before it finished. */
  state: "running" | "done" | "failed" | "stopped";
  message?: string;
  /** Set while running, from the agent's event stream. */
  startedAt?: number;
  /** The model Claude reports it runs, from its own output. */
  model?: string;
  /** The model and effort the server passed on the `claude` command line; null when left to the CLI. Claude does not report effort back. */
  requested?: { model: string | null; effort: string | null };
  /** Tokens used since the run started; exact (`isFinal`) once Claude's closing event has come. */
  tokens?: { input: number; output: number; cacheRead: number; cacheWrite: number; total: number; isFinal: boolean };
  /** From Claude's closing event. */
  costUsd?: number;
  activity?: string;
  /** The latest distinct activities, oldest first. */
  recent?: string[];
  toolCalls?: number;
  turns?: number;
  /** The tools the run may use, as Claude reports them when it starts. */
  tools?: string[];
  /** Each MCP server of the run and whether it connected ("connected", "failed", ...). */
  mcpServers?: { name: string; status: string }[];
};

/** What the server tells the browser about a workspace. */
export type StatusResult = { status: WorkspaceStatus; job: Job | null } | { error: string };

type Json = {
  source?: { path?: unknown; sha256?: unknown };
  input?: { sha256?: unknown };
  stack?: { databases?: unknown };
  api?: unknown;
  use_cases?: unknown;
};

function parseJson(text: string | undefined): Json | null {
  try {
    const value: unknown = JSON.parse((text ?? "").replace(/^﻿/, ""));
    return typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Json) : null;
  } catch {
    return null;
  }
}

const latestResult = (step: StepNumber, files: AicontextFile[]) =>
  filesOfStep(step, namesOf(files)).findLast((file) => file.subStep === "C")?.name;

const hashOf = (name: string, files: AicontextFile[]) => files.find((file) => file.name === name)?.sha256;

/** The SHA-256 a result recorded, or null when it has none (the agent may be unable to compute it). */
const recordedHash = (value: unknown) =>
  typeof value === "string" && /^[0-9a-f]{64}$/i.test(value) ? value.toLowerCase() : null;

/** Nothing to compare with: the step counts as done, and says what cannot be told. */
const unverified = (name: string) =>
  ({ state: "done", detail: `${name} (no hash recorded, so a changed input cannot be detected)` }) as const;

/** Checks a step whose newest file is its result (C): readable, and built from the current input. */
function checkResult(step: StepNumber, name: string, snapshot: WorkspaceSnapshot): Pick<StepStatus, "state" | "detail" | "action" | "next"> {
  const result = parseJson(snapshot.texts[name]);
  const redo = { action: `Run step ${step} again`, next: "run" as const };
  if (!result) return { state: "invalid", detail: `${name} is not valid JSON.`, ...redo };

  if (step === 1) {
    // A PRD given to the skill in a terminal may live elsewhere: only the one ui-wizard saves is compared.
    const isOurs = String(result.source?.path ?? "").endsWith(REQUIREMENT_FILE);
    const recorded = recordedHash(result.source?.sha256);
    if (isOurs && !recorded) return unverified(name);
    if (isOurs && hashOf(REQUIREMENT_FILE, snapshot.files) !== recorded) {
      return { state: "stale", detail: `The requirement changed after ${name} was written.`, ...redo };
    }
    return { state: "done", detail: name };
  }

  const inputName = latestResult((step - 1) as StepNumber, snapshot.files)!;
  const recorded = recordedHash(result.input?.sha256);
  if (!recorded) return unverified(name);
  if (hashOf(inputName, snapshot.files) !== recorded) {
    return { state: "stale", detail: `${name} was not built from the current ${inputName}.`, ...redo };
  }
  return { state: "done", detail: name };
}

function checkStep(step: StepNumber, snapshot: WorkspaceSnapshot): StepStatus {
  const latest = filesOfStep(step, namesOf(snapshot.files)).at(-1);

  if (!latest) {
    const needsRequirement = step === 1 && !namesOf(snapshot.files).includes(REQUIREMENT_FILE);
    return {
      step,
      state: "todo",
      detail: "Not started.",
      progress: "not-started",
      action: needsRequirement ? `Add the requirement (${REQUIREMENT_FILE})` : "Run the agent to write the first questions",
      next: needsRequirement ? undefined : "run",
    };
  }
  if (latest.subStep === "A") {
    return { step, state: "todo", detail: `Questions waiting: ${latest.name}`, progress: "in-progress", action: "Answer the questions", next: "answer", file: latest.name };
  }
  if (latest.subStep === "B") {
    return { step, state: "todo", detail: `Answers saved: ${latest.name}`, progress: "in-progress", action: "Run the agent to conclude or ask more", next: "run" };
  }
  return { step, ...checkResult(step, latest.name, snapshot) };
}

function checkSteps(snapshot: WorkspaceSnapshot): StepStatus[] {
  let isPreviousDone = true;
  return ([1, 2, 3] as const).map((step) => {
    if (!isPreviousDone) {
      const hasFiles = filesOfStep(step, namesOf(snapshot.files)).length > 0;
      const detail = hasFiles ? "Has files, but an earlier step is not complete." : "Waiting for the earlier step.";
      return { step, state: "blocked", detail };
    }
    const status = checkStep(step, snapshot);
    isPreviousDone = status.state === "done";
    return status;
  });
}

/** The step 4 deliverables that step 5 reads, from configuration.json (`requiredForStep5`). */
const STEP_5_NEEDS = Object.entries(stepConfig(4).deliverables ?? {})
  .filter(([, deliverable]) => deliverable.requiredForStep5)
  .map(([key]) => key as DeliverableKey);

const SQL_DATABASE = /postgres|mysql|maria|sqlite|sql ?server|mssql|oracle/i;
const nonEmpty = (value: unknown) => Array.isArray(value) && value.length > 0;

function checkDeliverables(snapshot: WorkspaceSnapshot): Deliverable[] {
  const designName = latestResult(2, snapshot.files);
  const design = designName ? parseJson(snapshot.texts[designName]) : null;
  const databases = design?.stack?.databases;

  const has = (pattern: RegExp) => snapshot.deliverables.some((file) => pattern.test(file.name));
  // Until a design exists, nothing can be ruled out.
  const state = (isNeeded: boolean, pattern: RegExp): Deliverable["state"] =>
    has(pattern) ? "done" : design && !isNeeded ? "not-needed" : "missing";

  return [
    { key: "refined-prd", label: "Refined PRD", state: state(true, /^prd-refined\.md$/) },
    { key: "trd", label: "Technical requirement document", state: state(true, /^trd\.md$/) },
    {
      key: "api-contract",
      label: "API contract",
      state: state(nonEmpty(design?.api), /^api\/(openapi\.yaml|swagger\.yaml|.*\.postman_collection\.json)$/),
    },
    {
      key: "migrations",
      label: "Migration scripts",
      state: state(Array.isArray(databases) && databases.some((db) => SQL_DATABASE.test(String(db))), /^migrations\/.+\.sql$/),
    },
    { key: "prototype", label: "Prototype", state: state(nonEmpty(design?.use_cases), /^prototype\/index\.html$/) },
  ];
}

export function checkWorkspace(snapshot: WorkspaceSnapshot): WorkspaceStatus {
  const missingSetup = [
    ...(snapshot.hasSkills ? [] : [".claude (skills)"]),
    ...(snapshot.hasAicontext ? [] : [".aicontext"]),
  ];
  const steps = checkSteps(snapshot);
  const areStepsDone = missingSetup.length === 0 && steps.every((status) => status.state === "done");
  const deliverables = checkDeliverables(snapshot);
  const devPlanNames = namesOf(snapshot.devPlan);
  const planned = parsePlan(snapshot.texts[`step-5-dev-plan/${PLAN_FILE}`]);
  const planState = !devPlanNames.includes(PLAN_FILE) ? "missing" : planned ? "ready" : "invalid";
  const stories = planned ? storyStatuses(planned, devPlanNames) : [];
  const hasIndex = devPlanNames.includes("index.md");
  const isRequiredDone = deliverables.every((deliverable) => !STEP_5_NEEDS.includes(deliverable.key) || deliverable.state !== "missing");

  return {
    missingSetup,
    files: snapshot.files,
    steps,
    step4: { isUnlocked: areStepsDone, deliverables, files: snapshot.deliverables, isRequiredDone },
    step5: {
      // Step 5 reads only the API contract and the migrations from step 4; the other deliverables are optional.
      isUnlocked: areStepsDone && isRequiredDone,
      isDone: planState === "ready" && stories.length > 0 && stories.every((story) => story.taskFiles.length > 0) && hasIndex,
      files: snapshot.devPlan,
      planState,
      stories,
      hasIndex,
    },
  };
}

export function stepTitle(step: StepNumber): string {
  return `Step ${step}: ${STEPS[step].description}`;
}
