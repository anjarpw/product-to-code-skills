// Shape of .aicontext/S2*C-architecture-design.json, written by /step-2-architecture.
// Every key is required. Use [] or null for what does not apply. No extra keys.
// Questions and answers use the Submission type of the general-questioner skill.
// IDs from S1*C-req-refinement-prd.json (see ../step-1-req-refinement/output.types.ts) are repeated here.

import type { Submission, Submissions } from "../general-questioner/question.types";

export type RequirementId = `REQ-${string}`;
export type NonFunctionalId = `NFR-${string}`;
export type EntityId = `ENT-${string}`;
export type DecisionId = `ADR-${string}`;
export type UseCaseId = `USC-${string}`;
export type EndpointId = `API-${string}`;
export type ServiceId = `SVC-${string}`;
export type ContentTypeId = `CTY-${string}`;

export type App = "frontend" | "backend";

export interface Architecture {
  schema_version: "1.0";
  input: {
    path: string; // .aicontext/S1<nn>C-req-refinement-prd.json
    /** SHA-256 of S1*C-req-refinement-prd.json when this file was written. */
    sha256: string;
  };
  scope: "fullstack" | "frontend" | "backend";
  /** Every question answered in the wizard, ordered by round and then as asked. */
  assessmentResults: WizardSubmission[];
  /**
   * Submissions whose status is not "CONCLUDED": the ones asked in `assessmentResults` that need elaboration,
   * the ones never asked (their fields are kept with `skipped: true`), and the open questions of step 1 that are still unsettled.
   */
  openQuestions: Submissions;
  decisions: Decision[];
  stack: Stack;
  /** External managed services, such as a backend platform or a headless CMS. [] when none. */
  services: ManagedService[];
  structure: {
    /** For example "clean-architecture", "hexagonal" or "layered". */
    style: string;
    layers: Layer[];
  };
  use_cases: UseCase[];
  data_model: Table[];
  /** Content types kept in a CMS service. [] when there is no CMS. */
  content_model: ContentType[];
  /** Rules shared by every endpoint. Null when the scope has no API. */
  api_conventions: ApiConventions | null;
  /** Every request and response body used in `api`. */
  dtos: Dto[];
  api: Endpoint[];
  cache: CacheEntry[];
  security: { concern: string; measure: string }[];
  cross_cutting: {
    error_handling: string;
    logging: string;
    observability: string;
    configuration: string;
  };
  testing_strategy: { level: "unit" | "integration" | "e2e"; covers: string }[];
  risks: { risk: string; mitigation: string }[];
}

/** An answered wizard question (a Submission), plus the tags of the decision it led to. */
export type WizardSubmission = Submission & {
  /**
   * 1-4 lowercase kebab-case tags for the decision that resulted, not the question.
   * Step 3 uses them to search for a scaffold.
   * Example: a "No" to a monorepo question gives ["separate-repositories"].
   */
  tag: string[];
};

export interface Decision {
  id: DecisionId;
  topic: string;
  choice: string;
  reason: string;
  alternatives: string[];
  /** The requirements, NFRs or other decisions that drove this one. */
  drivers: (RequirementId | NonFunctionalId | DecisionId)[];
  decided_by: "user" | "proposed";
}

export interface Stack {
  frontend: string | null;
  backend: string | null;
  databases: string[];
  cache: string | null;
  /** For example "https", "websocket", "sse". */
  protocols: string[];
  deployment: string | null;
  repo_layout: "single-app" | "monorepo" | "separate-repositories" | null;
}

export interface ManagedService {
  id: ServiceId;
  /** For example "Supabase" or "Contentful". */
  name: string;
  kind: "backend-platform" | "cms" | "auth" | "payments" | "email" | "search" | "storage" | "analytics" | "other";
  /** What this project uses it for, for example ["postgresql", "auth", "storage"]. */
  provides: string[];
  /** Stack slots it fills, for example ["databases", "auth"]. */
  fills: string[];
  /**
   * "behind-own-api": only the backend talks to it, behind ports.
   * "client-direct": the frontend calls it directly, so its access rules (such as row-level security) enforce authorization.
   * "both": say which data goes which way in the decision.
   */
  integration: "behind-own-api" | "client-direct" | "both";
  /** The ADR that chose it and records lock-in, cost and data residency. */
  decision: DecisionId;
  /** Separate projects, spaces or environments, for example ["development", "staging", "production"]. */
  environments: string[];
  /** Where its data is stored, if the PRD or the user stated a requirement; otherwise null. */
  data_residency: string | null;
}

export interface ContentType {
  id: ContentTypeId;
  /** The CMS service that holds it. */
  service: ServiceId;
  /** As editors see it, for example "Landing page". */
  name: string;
  description: string;
  fields: ContentField[];
  /** The domain entity it feeds, or null. Content types are mapped to app types in an adapter, not used as domain entities. */
  maps_to: EntityId | null;
}

export interface ContentField {
  name: string;
  /** For example "short text", "rich text", "number", "date", "media", "reference(CTY-002)", "reference(CTY-002)[]". */
  type: string;
  required: boolean;
  /** True when editors translate it per locale. */
  localized: boolean;
  constraints: string[];
}

export interface Layer {
  app: App;
  /** For example "domain", "application", "adapters", "infrastructure". */
  name: string;
  responsibility: string;
  /**
   * Usually null: folders depend on the framework and scaffold, which step 3 decides.
   * Set it only when an existing codebase already fixes the folder.
   */
  path: string | null;
  /** Names of the layers this one may import. Dependencies point inward. */
  may_depend_on: string[];
}

export interface UseCase {
  id: UseCaseId;
  name: string;
  /** Every "must" requirement appears in at least one use case. */
  requirements: RequirementId[];
  entities: EntityId[];
}

export interface Table {
  name: string;
  database: string;
  entity: EntityId;
  fields: Field[];
  indexes: string[];
  /** Database-enforced access rules, such as PostgreSQL row-level security. Required when a service is "client-direct"; otherwise usually []. */
  access_policies: AccessPolicy[];
}

export interface AccessPolicy {
  name: string;
  operation: "select" | "insert" | "update" | "delete" | "all";
  /** Database role or user group it applies to, for example "authenticated". */
  role: string;
  /** The condition in words or SQL, for example "owner_id = auth.uid()". */
  rule: string;
}

export interface Field {
  name: string;
  type: string;
  nullable: boolean;
  unique: boolean;
  /** "Table.field" for a foreign key, otherwise null. */
  references: string | null;
}

/**
 * Type strings used in DTO fields and parameters:
 * "string" | "integer" | "number" | "boolean" | "uuid" | "date" | "date-time" | "email" | "url"
 * | "enum(a|b|c)" | "<DtoName>" | "<type>[]", for example "MovementDto[]" or "enum(receipt|issue)".
 */
export type FieldType = string;

export interface ApiConventions {
  /** Prefix of every path, for example "/api". */
  base_path: string;
  content_type: "application/json";
  /** Name of the DTO every error response uses. */
  error_body: string;
  pagination: {
    style: "cursor" | "offset" | "none";
    /** Query parameter names, for example ["cursor", "limit"]. */
    request_params: string[];
    /** Fields of a page, for example ["items", "nextCursor"]. */
    response_fields: string[];
    default_limit: number | null;
    max_limit: number | null;
  };
  security_schemes: SecurityScheme[];
}

export interface SecurityScheme {
  /** Referenced from Endpoint.security. */
  name: string;
  type: "cookie-session" | "bearer-jwt" | "api-key" | "oauth2" | "openid-connect";
  description: string;
  /** For example the cookie or header name, or the identity provider. */
  details: string;
}

export interface Dto {
  /** PascalCase, unique, for example "IssueRequest" or "MovementDto". */
  name: string;
  description: string;
  fields: DtoField[];
}

export interface DtoField {
  name: string;
  type: FieldType;
  required: boolean;
  nullable: boolean;
  /** Validation rules, for example ["min 1", "max 200 characters"]. */
  constraints: string[];
  description: string;
  /** A realistic value, used by generated contracts, prototypes and seed data. */
  example: string | number | boolean | null;
}

export interface Param {
  name: string;
  type: FieldType;
  required: boolean;
  description: string;
}

export interface Endpoint {
  id: EndpointId;
  /** For example "https" or "websocket". */
  protocol: string;
  /** HTTP method, or the message name for other protocols. */
  method: string;
  /** Includes base_path. Path parameters in braces, each listed in request.path_params. */
  path: string;
  use_case: UseCaseId;
  /** Who may call it, in words, for example "public" or "staff assigned to the location". */
  auth: string;
  /** Names from api_conventions.security_schemes; [] only for public endpoints. */
  security: string[];
  request: {
    path_params: Param[];
    query: Param[];
    headers: Param[];
    /** DTO name, or null when there is no body. */
    body: string | null;
  };
  success: {
    status: number;
    description: string;
    /** DTO name, or null for an empty response such as 204. */
    body: string | null;
  };
  /** Every error uses api_conventions.error_body. */
  errors: ApiError[];
}

export interface ApiError {
  status: number;
  /** Stable machine-readable code, for example "insufficient_stock". */
  code: string;
  description: string;
}

export interface CacheEntry {
  key: string;
  data: string;
  /** For example "cache-aside" or "write-through". */
  strategy: string;
  ttl_seconds: number | null;
  invalidation: string;
}
