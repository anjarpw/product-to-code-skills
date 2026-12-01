// Shape of .aicontext/S3*C-tech-guideline-implementation.json, written by /step-3-refined-technical-guideline.
// Every key is required. Use [] or null for what does not apply. No extra keys.

import type { Submissions } from "../general-questioner/question.types";

export type ConventionId = `CONV-${string}`;
export type App = "frontend" | "backend";

export interface ImplementationDetail {
  schema_version: "1.0";
  input: {
    path: string; // .aicontext/S2<nn>C-architecture-design.json
    /** SHA-256 of S2*C-architecture-design.json when this file was written. */
    sha256: string;
  };
  /** Every question asked of the user in this step (library choices, the scaffold), in the order asked. */
  assessmentResults: Submissions;
  /**
   * Submissions whose status is not "CONCLUDED": asked ones that need elaboration, and ones never asked
   * (their fields are kept with `skipped: true`). Unsettled questions from step 2 are carried over.
   */
  openQuestions: Submissions;
  scaffold: {
    /** Catalog key of the chosen scaffold, or null for "None". */
    key: string | null;
    /** Search terms the scaffold did not cover, handled by Claude instead. */
    missing: string[];
  };
  apps: AppRuntime[];
  libraries: Library[];
  /** How each external managed service from S2*C-architecture-design.json is integrated. [] when there are none. */
  service_integrations: ServiceIntegration[];
  folder_structure: FolderEntry[];
  conventions: Convention[];
  /** One entry per layer rule in S2*C-architecture-design.json. */
  boundary_enforcement: BoundaryRule[];
  quality_gates: QualityGate[];
  environment_variables: EnvironmentVariable[];
}

export interface AppRuntime {
  app: App;
  language: string;
  runtime_version: string;
  package_manager: string;
}

export interface Library {
  app: App;
  /** The aspect, for example "orm" or "validation". */
  concern: string;
  name: string;
  version: string;
  /** Layer from S2*C-architecture-design.json that uses it. */
  layer: string;
  license: string;
  /** Why it was chosen, the source and date of the web check, and any accepted risk. */
  reason: string;
  alternatives: string[];
  /** True only if the web check ran and passed. */
  verified: boolean;
  /** The service ID from S2*C-architecture-design.json when the library is that service's SDK or tool, otherwise null. */
  service: string | null;
}

export interface ServiceIntegration {
  /** Service ID from S2*C-architecture-design.json, for example "SVC-001". */
  service: string;
  /** How developers run it locally, for example "Supabase CLI local stack (needs Docker)" or "a separate development environment". */
  local_development: string;
  /** How app types are generated from the service's schema, or null. */
  type_generation: string | null;
  /** How schema or content-model changes are versioned and applied, or null. */
  migrations: string | null;
  /** How code that uses it is tested, for example "fakes behind the port; contract tests against a test project". */
  testing: string;
  /** Names of the environment variables it needs, each defined in environment_variables. */
  keys: string[];
}

export interface FolderEntry {
  path: string;
  layer: string;
  contains: string;
}

export interface Convention {
  id: ConventionId;
  app: App;
  /** For example "naming", "error handling", "dependency injection". */
  topic: string;
  rule: string;
  good_example: string;
  enforced_by: "lint" | "test" | "review";
}

export interface BoundaryRule {
  app: App;
  rule: string;
  /** For example dependency-cruiser, depguard, Deptrac, ArchUnit, import-linter. */
  tool: string;
  config_hint: string;
}

export interface QualityGate {
  stage: "pre-commit" | "ci";
  command: string;
  blocks_on_failure: boolean;
}

export interface EnvironmentVariable {
  name: string;
  purpose: string;
  secret: boolean;
  /** True when the value is shipped to browsers, such as a public anon key. Never true for a secret. */
  client_visible: boolean;
}
