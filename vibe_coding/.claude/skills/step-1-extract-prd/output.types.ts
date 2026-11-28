// Shape of .aicontext/step-1-product_req_desc.json, written by /step-1-extract-prd.
// Every key is required. Use [] or null when something is unknown. No extra keys.

export type ActorId = `ACT-${string}`;
export type EntityId = `ENT-${string}`;
export type RequirementId = `REQ-${string}`;
export type AcceptanceCriterionId = `AC-${string}`;
export type NonFunctionalId = `NFR-${string}`;
export type DoneId = `DOD-${string}`;
export type QuestionId = `Q-${string}`;

export interface ProductRequirementDesc {
  schema_version: "1.0";
  source: {
    /** Path of the PRD that was read. */
    path: string;
    /** SHA-256 of the PRD file, so later steps can tell when it changed. */
    sha256: string;
  };
  summary: {
    problem: string;
    goal: string;
    in_scope: string[];
    out_of_scope: string[];
  };
  actors: Actor[];
  entities: Entity[];
  relationships: Relationship[];
  requirements: Requirement[];
  non_functional: NonFunctional[];
  /** Constraints the PRD imposes, including any technology it demands. */
  constraints: string[];
  definition_of_done: DoneCriterion[];
  /** Guesses made where the PRD is silent. */
  assumptions: string[];
  /** Gaps and contradictions in the PRD. */
  open_questions: OpenQuestion[];
}

export interface Actor {
  id: ActorId;
  name: string;
  goals: string[];
}

export interface Entity {
  id: EntityId;
  name: string;
  description: string;
  attributes: EntityAttribute[];
  /** Lifecycle states, such as draft or published. */
  states: string[];
  /** Business rules that must always hold. */
  invariants: string[];
}

export interface EntityAttribute {
  name: string;
  /** Business meaning, not a database type. */
  meaning: string;
  required: boolean;
}

export interface Relationship {
  from: EntityId;
  to: EntityId;
  cardinality: "1:1" | "1:N" | "N:M";
  description: string;
}

export interface Requirement {
  id: RequirementId;
  title: string;
  /**
   * The requirement in plain human words, as one sentence:
   * "As <actor>, I <want|avoid|expect> that <subject> <to be|not to be> <circumstances> <condition> so that <reason or goal>."
   */
  story: string;
  priority: "must" | "should" | "could";
  actors: ActorId[];
  entities: EntityId[];
  /** At least one per requirement. */
  acceptance_criteria: AcceptanceCriterion[];
}

export interface AcceptanceCriterion {
  id: AcceptanceCriterionId;
  given: string;
  when: string;
  then: string;
  /** "inferred" when Claude added it, such as a failure or edge case. */
  origin: "stated" | "inferred";
}

export interface NonFunctional {
  id: NonFunctionalId;
  category: "performance" | "reliability" | "security" | "availability" | "scalability" | "compliance" | "usability";
  statement: string;
  /** Measurable target, such as "p95 under 300 ms", or null. */
  measure: string | null;
}

export interface DoneCriterion {
  id: DoneId;
  statement: string;
  verified_by: AcceptanceCriterionId[];
}

export interface OpenQuestion {
  id: QuestionId;
  question: string;
  /** True when the answer would change the entity model or scope. */
  blocking: boolean;
  answer: string | null;
}
