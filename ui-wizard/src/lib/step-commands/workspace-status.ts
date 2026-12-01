/**
 * The chronological check of a workspace: setup, then steps 1 to 3 in order, then the step 4 checklist,
 * then step 5. Pure rules over a snapshot of the folder; reading the disk is done elsewhere.
 */
import { REQUIREMENT_FILE, STEPS, filesOfStep, type StepNumber } from "./step-files";

export type WorkspaceSnapshot = {
  hasSkills: boolean;
  hasAicontext: boolean;
  /** File names directly in `.aicontext/`. */
  files: string[];
  /** Content and SHA-256 of the requirement and of every C file, by file name. */
  contents: Record<string, { text: string; sha256: string }>;
  /** Files under `.aicontext/step-4-deliverables/`, relative to it, with `/` separators. */
  deliverables: string[];
  /** Files under `.aicontext/step-5-dev-plan/`, relative to it, with `/` separators. */
  devPlan: string[];
};

export type StepState = "done" | "todo" | "stale" | "invalid" | "blocked";

export type StepStatus = {
  step: StepNumber;
  state: StepState;
  detail: string;
  /** What to do now. Only the first unfinished step has one. */
  action?: string;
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
  /** File names directly in `.aicontext/`. */
  files: string[];
  steps: StepStatus[];
  step4: { isUnlocked: boolean; deliverables: Deliverable[]; files: string[] };
  step5: { isUnlocked: boolean; isDone: boolean; files: string[] };
};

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

const latestResult = (step: StepNumber, files: string[]) =>
  filesOfStep(step, files).findLast((file) => file.subStep === "C")?.name;

/** Checks a step whose newest file is its result (C): readable, and built from the current input. */
function checkResult(step: StepNumber, name: string, snapshot: WorkspaceSnapshot): Pick<StepStatus, "state" | "detail" | "action"> {
  const result = parseJson(snapshot.contents[name]?.text);
  const redo = `Run step ${step} again`;
  if (!result) return { state: "invalid", detail: `${name} is not valid JSON.`, action: redo };

  if (step === 1) {
    // A PRD given to the skill in a terminal may live elsewhere: only the one ui-wizard saves is compared.
    const requirement = snapshot.contents[REQUIREMENT_FILE];
    const isOurs = String(result.source?.path ?? "").endsWith(REQUIREMENT_FILE);
    if (isOurs && requirement?.sha256 !== result.source?.sha256) {
      return { state: "stale", detail: `The requirement changed after ${name} was written.`, action: redo };
    }
    return { state: "done", detail: name };
  }

  const inputName = latestResult((step - 1) as StepNumber, snapshot.files)!;
  if (result.input?.sha256 !== snapshot.contents[inputName]?.sha256) {
    return { state: "stale", detail: `${name} was not built from the current ${inputName}.`, action: redo };
  }
  return { state: "done", detail: name };
}

function checkStep(step: StepNumber, snapshot: WorkspaceSnapshot): StepStatus {
  const latest = filesOfStep(step, snapshot.files).at(-1);

  if (!latest) {
    const needsRequirement = step === 1 && !snapshot.files.includes(REQUIREMENT_FILE);
    return {
      step,
      state: "todo",
      detail: "Not started.",
      action: needsRequirement ? `Add the requirement (${REQUIREMENT_FILE})` : "Run the agent to write the first questions",
    };
  }
  if (latest.subStep === "A") return { step, state: "todo", detail: `Questions waiting: ${latest.name}`, action: "Answer the questions" };
  if (latest.subStep === "B") {
    return { step, state: "todo", detail: `Answers saved: ${latest.name}`, action: "Run the agent to conclude or ask more" };
  }
  return { step, ...checkResult(step, latest.name, snapshot) };
}

function checkSteps(snapshot: WorkspaceSnapshot): StepStatus[] {
  let isPreviousDone = true;
  return ([1, 2, 3] as const).map((step) => {
    if (!isPreviousDone) {
      const hasFiles = filesOfStep(step, snapshot.files).length > 0;
      const detail = hasFiles ? "Has files, but an earlier step is not complete." : "Waiting for the earlier step.";
      return { step, state: "blocked", detail };
    }
    const status = checkStep(step, snapshot);
    isPreviousDone = status.state === "done";
    return status;
  });
}

const SQL_DATABASE = /postgres|mysql|maria|sqlite|sql ?server|mssql|oracle/i;
const nonEmpty = (value: unknown) => Array.isArray(value) && value.length > 0;

function checkDeliverables(snapshot: WorkspaceSnapshot): Deliverable[] {
  const designName = latestResult(2, snapshot.files);
  const design = designName ? parseJson(snapshot.contents[designName]?.text) : null;
  const databases = design?.stack?.databases;

  const has = (pattern: RegExp) => snapshot.deliverables.some((file) => pattern.test(file));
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

  return {
    missingSetup,
    files: snapshot.files,
    steps,
    step4: { isUnlocked: areStepsDone, deliverables, files: snapshot.deliverables },
    step5: {
      isUnlocked: areStepsDone && deliverables.every((deliverable) => deliverable.state !== "missing"),
      isDone: snapshot.devPlan.includes("index.md"),
      files: snapshot.devPlan,
    },
  };
}

export function stepTitle(step: StepNumber): string {
  return `Step ${step}: ${STEPS[step].description}`;
}
