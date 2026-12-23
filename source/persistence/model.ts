export const MODEL_VERSION = 1
export const GENERATOR_VERSION = "0.1.0-beta.2"

export type EntityArtifact = "schema" | "model" | "repository" | "migration" | "adapter"
export type FieldType = "uuid" | "string" | "text" | "integer" | "number" | "boolean" | "timestamp" | "json" | "enum"
export type KitOrm = "prisma" | "drizzle" | "typeorm" | "kysely" | "sequelize" | "generic"
export type KitDialect = "postgres" | "mysql" | "sqlite"

export interface CanonicalField {
  name: string
  type: FieldType
  nullable?: boolean
  unique?: boolean
  index?: boolean
}

export interface CanonicalEntity {
  name: string
  table: string
  capability: string
  dependencies: string[]
  fields: CanonicalField[]
  constraints: string[]
  indexes: Array<{name: string}>
}

export interface GenerationOptions {
  workdir: string
  orm: KitOrm
  dialect: KitDialect
  capabilities?: string[]
  entities?: string[]
  artifacts?: EntityArtifact[]
  tablePrefix?: string
  tenantStrategy?: string
  directory?: string
  mode?: "create" | "patch"
}

export interface GeneratedFilePlan {
  path: string
  artifact: EntityArtifact
  capability: string
  entity: string
  content: string
  hash: string
  status: "create" | "update" | "conflict"
}

export interface GenerationPlan {
  orm: KitOrm
  dialect: KitDialect
  tablePrefix: string
  capabilities: string[]
  entities: string[]
  files: GeneratedFilePlan[]
}

export const DEFAULT_ARTIFACTS: EntityArtifact[] = ["schema", "model", "repository", "migration", "adapter"]

export const CANONICAL_ENTITIES: CanonicalEntity[] = [
  {
    name: "PatientEntity",
    table: "patients",
    capability: "patients",
    dependencies: [],
    fields: [
      {name: "id", type: "uuid"},
      {name: "tenant_id", type: "uuid", nullable: true},
      {name: "payload", type: "json"},
      {name: "created_at", type: "timestamp"},
      {name: "updated_at", type: "timestamp"},
    ],
    constraints: [],
    indexes: [{name: "tenant_id"}],
  },
  {
    name: "PractitionerEntity",
    table: "practitioners",
    capability: "practitioners",
    dependencies: [],
    fields: [
      {name: "id", type: "uuid"},
      {name: "tenant_id", type: "uuid", nullable: true},
      {name: "payload", type: "json"},
      {name: "created_at", type: "timestamp"},
      {name: "updated_at", type: "timestamp"},
    ],
    constraints: [],
    indexes: [{name: "tenant_id"}],
  },
  {
    name: "AppointmentEntity",
    table: "appointments",
    capability: "appointments",
    dependencies: [],
    fields: [
      {name: "id", type: "uuid"},
      {name: "tenant_id", type: "uuid", nullable: true},
      {name: "payload", type: "json"},
      {name: "created_at", type: "timestamp"},
      {name: "updated_at", type: "timestamp"},
    ],
    constraints: [],
    indexes: [{name: "tenant_id"}],
  },
  {
    name: "EncounterEntity",
    table: "encounters",
    capability: "encounters",
    dependencies: [],
    fields: [
      {name: "id", type: "uuid"},
      {name: "tenant_id", type: "uuid", nullable: true},
      {name: "payload", type: "json"},
      {name: "created_at", type: "timestamp"},
      {name: "updated_at", type: "timestamp"},
    ],
    constraints: [],
    indexes: [{name: "tenant_id"}],
  },
  {
    name: "FhirresourceEntity",
    table: "fhir_resources",
    capability: "fhir",
    dependencies: [],
    fields: [
      {name: "id", type: "uuid"},
      {name: "tenant_id", type: "uuid", nullable: true},
      {name: "payload", type: "json"},
      {name: "created_at", type: "timestamp"},
      {name: "updated_at", type: "timestamp"},
    ],
    constraints: [],
    indexes: [{name: "tenant_id"}],
  },
  {
    name: "ConsentEntity",
    table: "consents",
    capability: "consent",
    dependencies: [],
    fields: [
      {name: "id", type: "uuid"},
      {name: "tenant_id", type: "uuid", nullable: true},
      {name: "payload", type: "json"},
      {name: "created_at", type: "timestamp"},
      {name: "updated_at", type: "timestamp"},
    ],
    constraints: [],
    indexes: [{name: "tenant_id"}],
  },
  {
    name: "PrescriptionEntity",
    table: "prescriptions",
    capability: "prescriptions",
    dependencies: [],
    fields: [
      {name: "id", type: "uuid"},
      {name: "tenant_id", type: "uuid", nullable: true},
      {name: "payload", type: "json"},
      {name: "created_at", type: "timestamp"},
      {name: "updated_at", type: "timestamp"},
    ],
    constraints: [],
    indexes: [{name: "tenant_id"}],
  },
  {
    name: "TeleconsultationEntity",
    table: "teleconsultations",
    capability: "teleconsultation",
    dependencies: [],
    fields: [
      {name: "id", type: "uuid"},
      {name: "tenant_id", type: "uuid", nullable: true},
      {name: "payload", type: "json"},
      {name: "created_at", type: "timestamp"},
      {name: "updated_at", type: "timestamp"},
    ],
    constraints: [],
    indexes: [{name: "tenant_id"}],
  },
]

export function entityForCapabilities(capabilities: string[]): CanonicalEntity[] {
  const enabled = new Set(capabilities)
  return CANONICAL_ENTITIES.filter(entity => entity.capability === "foundation" || enabled.has(entity.capability))
}
