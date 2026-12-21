/**
 * Public domain types of @raiton/kit-healthcare.
 * ORM agnostic: optional Raiton Bolts are reached through injected hooks only.
 */

export const CAPABILITIES = [
  "foundation",
  "patients",
  "practitioners",
  "appointments",
  "encounters",
  "fhir",
  "consent",
  "prescriptions",
  "teleconsultation",
] as const

export type CapabilityId = (typeof CAPABILITIES)[number]

export const CAPABILITY_CODES = {
  "foundation": "001",
  "patients": "002",
  "practitioners": "003",
  "appointments": "004",
  "encounters": "005",
  "fhir": "006",
  "consent": "007",
  "prescriptions": "008",
  "teleconsultation": "009",
} as const

export type CapabilityCode = (typeof CAPABILITY_CODES)[CapabilityId]
export type CapabilityInput = CapabilityId | CapabilityCode | string

export interface CapabilityDefinition {
  id: CapabilityId
  code: CapabilityCode
  label: string
  summary: string
  requires: readonly CapabilityId[]
  aliases: readonly string[]
  routes: readonly string[]
  commands: readonly string[]
  mcpTools: readonly string[]
  events: readonly string[]
}

export const CAPABILITY_DEFINITIONS = [
  {
    id: "foundation",
    code: "001",
    label: "Foundation",
    summary: "Noyau, configuration, adaptateur, plugin, santé, audit, événements et CLI.",
    requires: [],
    aliases: ["core", "socle"],
    routes: ["/healthcare/health"],
    commands: ["raiton kit-healthcare doctor"],
    mcpTools: [],
    events: [],
  },
  {
    id: "patients",
    code: "002",
    label: "Patients",
    summary: "Dossiers patients, identit\u00e9s, contacts, ant\u00e9c\u00e9dents et droits.",
    requires: ["foundation"],
    aliases: ["patient", "patients"],
    routes: ["/healthcare/patients"],
    commands: ["raiton kit-healthcare patients"],
    mcpTools: ["healthcare.patients"],
    events: ["healthcare.patient.created", "healthcare.patient.erased"],
  },
  {
    id: "practitioners",
    code: "003",
    label: "Practitioners",
    summary: "Praticiens, sp\u00e9cialit\u00e9s, agendas, qualifications et organisations.",
    requires: ["foundation"],
    aliases: ["practitioner", "praticiens"],
    routes: ["/healthcare/practitioners"],
    commands: ["raiton kit-healthcare practitioners"],
    mcpTools: ["healthcare.practitioners"],
    events: ["healthcare.practitioner.created"],
  },
  {
    id: "appointments",
    code: "004",
    label: "Appointments",
    summary: "Rendez-vous, disponibilit\u00e9s, rappels, annulations et liste d'attente.",
    requires: ["foundation", "patients", "practitioners"],
    aliases: ["appointment", "rendez-vous", "appointments"],
    routes: ["/healthcare/appointments"],
    commands: ["raiton kit-healthcare appointments"],
    mcpTools: ["healthcare.appointments"],
    events: ["healthcare.appointment.booked", "healthcare.appointment.cancelled"],
  },
  {
    id: "encounters",
    code: "005",
    label: "Encounters",
    summary: "Consultations, notes, observations, diagnostics et compte rendu.",
    requires: ["foundation", "appointments"],
    aliases: ["encounter", "consultation", "consultations"],
    routes: ["/healthcare/encounters"],
    commands: ["raiton kit-healthcare encounters"],
    mcpTools: ["healthcare.encounters"],
    events: ["healthcare.encounter.signed"],
  },
  {
    id: "fhir",
    code: "006",
    label: "FHIR",
    summary: "Ressources FHIR, mappings, validation et \u00e9changes.",
    requires: ["foundation", "encounters"],
    aliases: ["hl7", "fhir-r4"],
    routes: ["/healthcare/fhir"],
    commands: ["raiton kit-healthcare fhir"],
    mcpTools: ["healthcare.fhir"],
    events: ["healthcare.fhir.stored"],
  },
  {
    id: "consent",
    code: "007",
    label: "Consent",
    summary: "Consentements, finalit\u00e9s, retrait et preuve.",
    requires: ["foundation", "patients"],
    aliases: ["consents", "consentement"],
    routes: ["/healthcare/consent"],
    commands: ["raiton kit-healthcare consent"],
    mcpTools: ["healthcare.consent"],
    events: ["healthcare.consent.granted", "healthcare.consent.withdrawn"],
  },
  {
    id: "prescriptions",
    code: "008",
    label: "Prescriptions",
    summary: "Prescriptions \u00e9lectroniques, posologie, interactions et d\u00e9livrance.",
    requires: ["foundation", "encounters"],
    aliases: ["prescription", "e-prescription", "ordonnances"],
    routes: ["/healthcare/prescriptions"],
    commands: ["raiton kit-healthcare prescriptions"],
    mcpTools: ["healthcare.prescriptions"],
    events: ["healthcare.prescription.created", "healthcare.prescription.dispensed"],
  },
  {
    id: "teleconsultation",
    code: "009",
    label: "Teleconsultation",
    summary: "Sessions vid\u00e9o, salle d'attente, consentement et repli.",
    requires: ["foundation", "appointments"],
    aliases: ["telehealth", "video"],
    routes: ["/healthcare/teleconsultation"],
    commands: ["raiton kit-healthcare teleconsultation"],
    mcpTools: ["healthcare.teleconsultation"],
    events: ["healthcare.teleconsultation.started", "healthcare.teleconsultation.ended"],
  },
] as const

export interface BaseRecord {
  id: string
  createdAt: string
  updatedAt: string
  tenantId?: string | null
}

export interface Audit extends BaseRecord {
  actorId?: string | null
  resourceType: string
  resourceId: string
  action: string
  decision: string
  correlationId?: string | null
  at: string
  metadata?: Record<string, unknown>
  signature?: string | null
}

export interface HealthcareContext {
  actorId?: string | null
  tenantId?: string | null
  correlationId?: string | null
  requestId?: string | null
  ip?: string | null
  metadata?: Record<string, unknown>
}

export interface HealthcareHooks {
  payments?: { capture?(input: any): Promise<any> | any; refund?(input: any): Promise<any> | any }
  storage?: { put?(input: any): Promise<any> | any; remove?(reference: string): Promise<void> | void; resolveUrl?(reference: string): Promise<string> | string }
  search?: { index?(document: any): Promise<void> | void; remove?(id: string): Promise<void> | void; query?(input: any): Promise<any> | any }
  notify?: { send?(message: {channel: string; template: string; to?: string | null; data?: Record<string, unknown>}): Promise<void> | void }
  workflow?: { start?(input: any): Promise<any> | any }
  compliance?: { evidence?(entry: any): Promise<void> | void }
  vault?: { encrypt?(value: unknown, input: {tenantId?: string | null; purpose: string}): Promise<unknown> | unknown; sign?(value: unknown): Promise<string> | string }
  trust?: { verifyIdentity?(input: any): Promise<any> | any; screen?(input: any): Promise<any> | any }
  calendar?: { sync?(input: any): Promise<any> | any }
  teleconsultation?: { createSession?(input: any): Promise<any> | any }
  emailSync?: { fetch?(input: any): Promise<any> | any }
  omnichannel?: { send?(input: any): Promise<any> | any }
  delivery?: { publish?(input: any): Promise<void> | void }
  cache?: { get?(key: string): Promise<any> | any; set?(key: string, value: unknown, ttlSeconds?: number): Promise<void> | void; delete?(key: string): Promise<void> | void }
  [key: string]: unknown
}

export interface HealthcarePersistenceConfig {
  orm?: "prisma" | "drizzle" | "typeorm" | "kysely" | "sequelize" | "generic"
  dialect: "postgres" | "mysql" | "sqlite"
  directory: string
  tablePrefix: string
  strategy: "row" | "schema" | "database"
  manifest: string
}

export interface HealthcareObservabilityConfig {
  logLevel: "debug" | "info" | "warn" | "error" | "silent"
  metrics: boolean
  traces: boolean
}

export interface HealthcareQuotasConfig {
  maxRecords: number
  maxRequestsPerMinute: number
}

export interface HealthcarePrivacyConfig {
  retentionDays: number
  auditRetentionDays: number
  redactPii: boolean
  erasureRequiresNoActiveCare: boolean
}
export interface HealthcarePatientsConfig {
  allowDuplicateEmail: boolean
}
export interface HealthcareAppointmentsConfig {
  slotMinutes: number
  defaultDurationMinutes: number
  reminderHoursBefore: Array<number>
  waitlistEnabled: boolean
}
export interface HealthcareEncountersConfig {
  requireSignedPractitioner: boolean
  allowAmendments: boolean
}
export interface HealthcareFhirConfig {
  version: string
  validateReferences: boolean
}
export interface HealthcarePrescriptionsConfig {
  maxRefills: number
  blockSevereInteractions: boolean
  blockAllergyConflicts: boolean
}
export interface HealthcareTeleconsultationConfig {
  waitingRoomMinutes: number
  requireConsent: boolean
  allowFallback: boolean
  recordingRequiresConsent: boolean
}

export interface HealthcareConfig {
  capabilities: CapabilityId[]
  multiTenant: boolean
  currency: string
  defaultLocale: string
  defaultRegion: string
  persistence: HealthcarePersistenceConfig
  secrets: { signingKeyEnv: string; encryptionKeyEnv: string }
  observability: HealthcareObservabilityConfig
  quotas: HealthcareQuotasConfig
  privacy: HealthcarePrivacyConfig
  patients: HealthcarePatientsConfig
  appointments: HealthcareAppointmentsConfig
  encounters: HealthcareEncountersConfig
  fhir: HealthcareFhirConfig
  prescriptions: HealthcarePrescriptionsConfig
  teleconsultation: HealthcareTeleconsultationConfig
}

export interface HealthcareConfigInput {
  capabilities?: CapabilityInput[] | string
  multiTenant?: boolean
  currency?: string
  defaultLocale?: string
  defaultRegion?: string
  persistence?: Partial<HealthcarePersistenceConfig>
  secrets?: Partial<{ signingKeyEnv: string; encryptionKeyEnv: string }>
  observability?: Partial<HealthcareObservabilityConfig>
  quotas?: Partial<HealthcareQuotasConfig>
  privacy?: Partial<HealthcarePrivacyConfig>
  patients?: Partial<HealthcarePatientsConfig>
  appointments?: Partial<HealthcareAppointmentsConfig>
  encounters?: Partial<HealthcareEncountersConfig>
  fhir?: Partial<HealthcareFhirConfig>
  prescriptions?: Partial<HealthcarePrescriptionsConfig>
  teleconsultation?: Partial<HealthcareTeleconsultationConfig>
  adapter?: unknown
  hooks?: HealthcareHooks
  [key: string]: unknown
}

export interface RepositoryQuery {
  limit?: number
  offset?: number
  orderBy?: string
  order?: "asc" | "desc"
}

export interface Repository<T extends BaseRecord> {
  findById(id: string): Promise<T | null>
  findOne(where: Partial<T>): Promise<T | null>
  findMany(where?: Partial<T>, query?: RepositoryQuery): Promise<T[]>
  count(where?: Partial<T>): Promise<number>
  create(data: Omit<T, "id" | "createdAt" | "updatedAt"> & Partial<Pick<T, "id" | "createdAt" | "updatedAt">>): Promise<T>
  update(id: string, patch: Partial<T>): Promise<T | null>
  delete(id: string): Promise<boolean>
  clear(): Promise<void>
}

export const ADAPTER_COLLECTIONS = [
  "patients",
  "practitioners",
  "appointments",
  "encounters",
  "fhirResources",
  "consents",
  "prescriptions",
  "teleconsultations",
  "audits",
] as const

export type AdapterCollection = (typeof ADAPTER_COLLECTIONS)[number]

export interface KitHealthcareAdapter {
  readonly name: string
  readonly version: string
  readonly capabilities: CapabilityId[]
  patients: Repository<any>
  practitioners: Repository<any>
  appointments: Repository<any>
  encounters: Repository<any>
  fhirResources: Repository<any>
  consents: Repository<any>
  prescriptions: Repository<any>
  teleconsultations: Repository<any>
  audits: Repository<any>
  transaction<T>(fn: (adapter: KitHealthcareAdapter) => Promise<T>): Promise<T>
}

export interface HealthcareHealthCheck {
  name: string
  status: "pass" | "warn" | "fail"
  message?: string
  remediation?: string
}

export interface HealthcareHealthReport {
  status: "healthy" | "degraded" | "unhealthy"
  adapter: string
  adapterVersion: string
  capabilities: CapabilityId[]
  pendingMigrations: string[]
  checks: HealthcareHealthCheck[]
}

export interface HealthcareService {
  execute(action: string, input: any, ctx: HealthcareContext): Promise<unknown>
}

export * from "./domain-types.ts"
