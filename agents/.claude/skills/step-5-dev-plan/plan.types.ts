// Shape of .aicontext/step-5-dev-plan/task-breakdown-plan.json, written by /step-5-dev-plan in phase A.
// Every key is required. Use [] or null when something is unknown. No extra keys.
// It holds the epic and the stories only: their tasks and sub-tasks are written in phase B, one story at a time.

type RequirementId = `REQ-${string}`;
type UseCaseId = `UC-${string}`;
type StoryId = `STORY-${number}`;
type OpenIssueId = `OI-${number}`;

export interface TaskBreakdownPlan {
  schema_version: "1.0";
  /** The two files the plan was built from, with their SHA-256, so that a later phase can tell when they changed. */
  inputs: {
    prd: { path: string; sha256: string };
    design: { path: string; sha256: string };
  };
  /** "must", "must-should" or "all": which requirement priorities have a story. */
  scope: "must" | "must-should" | "all";
  epic: {
    id: "EPIC-1";
    /** The project's name, short. */
    name: string;
    /** One or two sentences, from `summary` in step 1. */
    summary: string;
  };
  /** Setup first, then one story per requirement in scope in ID order, then Release readiness. Numbered from 1 without gaps. */
  stories: PlannedStory[];
  /** Gaps known already from steps 1 and 2: open questions of weight 0.8 or more, and what the design misses. Phase B and C may add more. */
  open_issues: { id: OpenIssueId; issue: string; blocks: StoryId[] }[];
  /** Requirements outside the scope, never dropped silently. */
  not_planned: { requirement: RequirementId; title: string; reason: string }[];
}

export interface PlannedStory {
  /** `STORY-<n>`. Its folder is `STORY-<nn>-<slug of name>/`, with `<nn>` two digits, for example `STORY-04-record-stock-in/`. */
  id: StoryId;
  /** Short title: the requirement's `title`, or "Setup" and "Release readiness". */
  name: string;
  kind: "setup" | "feature" | "release";
  /** A feature story's `story` from step 1, word for word. Setup and Release readiness use step 1's pattern with the team as actor. */
  story: string;
  /** The requirement it stands for; [] for Setup and Release readiness. */
  requirements: RequirementId[];
  priority: "must" | "should" | "could" | null;
  /** The use cases this story implements: those whose first requirement is this story's. */
  use_cases: UseCaseId[];
  /** Use cases implemented by another story that this story also relies on ("Also covered by"). */
  also_covered_by: UseCaseId[];
}
