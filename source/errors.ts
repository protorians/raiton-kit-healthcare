import type {CapabilityId, HealthcareContext} from "./types.ts"

const DOCS = "https://github.com/protorians/raiton-kit-healthcare/blob/main/docs/errors.md"

export interface HealthcareErrorDefinition {
  code: string
  status: number
  message: string
  docsUrl: string
}

function define(code: string, status: number, message: string): HealthcareErrorDefinition {
  return {code, status, message, docsUrl: `${DOCS}#${code.toLowerCase()}`}
}

export const HEALTHCARE_ERRORS = {
  CONFIG_INVALID: define("HEALTHCARE_CONFIG_INVALID", 500, "La configuration est invalide."),
  CONTRACT_INCOMPATIBLE: define("HEALTHCARE_CONTRACT_INCOMPATIBLE", 500, "Le contrat du kit est incompatible avec cette version du runtime."),
  CAPABILITY_UNKNOWN: define("HEALTHCARE_CAPABILITY_UNKNOWN", 500, "La capacit\u00e9 demand\u00e9e est inconnue."),
  CAPABILITY_DEPENDENCY: define("HEALTHCARE_CAPABILITY_DEPENDENCY", 500, "Une d\u00e9pendance de capacit\u00e9 est manquante."),
  CAPABILITY_DISABLED: define("HEALTHCARE_CAPABILITY_DISABLED", 403, "Cette capacit\u00e9 est d\u00e9sactiv\u00e9e."),
  SECRET_MISSING: define("HEALTHCARE_SECRET_MISSING", 500, "Un secret requis est absent de l'environnement."),
  ADAPTER_MISSING: define("HEALTHCARE_ADAPTER_MISSING", 500, "Aucun adaptateur de persistance n'est configur\u00e9."),
  ADAPTER_INCOMPLETE: define("HEALTHCARE_ADAPTER_INCOMPLETE", 500, "L'adaptateur de persistance est incomplet."),
  TENANT_REQUIRED: define("HEALTHCARE_TENANT_REQUIRED", 403, "Un tenant est requis pour cette op\u00e9ration."),
  TENANT_FORBIDDEN: define("HEALTHCARE_TENANT_FORBIDDEN", 403, "Acc\u00e8s refus\u00e9."),
  PERMISSION_DENIED: define("HEALTHCARE_PERMISSION_DENIED", 403, "Permission refus\u00e9e."),
  VALIDATION_FAILED: define("HEALTHCARE_VALIDATION_FAILED", 422, "La requ\u00eate est invalide."),
  IDEMPOTENCY_CONFLICT: define("HEALTHCARE_IDEMPOTENCY_CONFLICT", 409, "Cette op\u00e9ration a d\u00e9j\u00e0 \u00e9t\u00e9 trait\u00e9e avec un autre contenu."),
  NOT_IMPLEMENTED: define("HEALTHCARE_NOT_IMPLEMENTED", 501, "Cette op\u00e9ration n'est pas impl\u00e9ment\u00e9e."),
  PATIENT_NOT_FOUND: define("HEALTHCARE_PATIENT_NOT_FOUND", 404, "Patient introuvable."),
  PATIENT_CONFLICT: define("HEALTHCARE_PATIENT_CONFLICT", 409, "Un patient existe d\u00e9j\u00e0 avec cet identifiant."),
  PATIENT_INVALID: define("HEALTHCARE_PATIENT_INVALID", 422, "Le dossier patient est invalide."),
  PATIENT_HAS_ACTIVE_CARE: define("HEALTHCARE_PATIENT_HAS_ACTIVE_CARE", 409, "Le patient a des soins actifs et ne peut pas \u00eatre supprim\u00e9."),
  PRACTITIONER_NOT_FOUND: define("HEALTHCARE_PRACTITIONER_NOT_FOUND", 404, "Praticien introuvable."),
  PRACTITIONER_CONFLICT: define("HEALTHCARE_PRACTITIONER_CONFLICT", 409, "Un praticien existe d\u00e9j\u00e0 avec cette licence."),
  PRACTITIONER_INACTIVE: define("HEALTHCARE_PRACTITIONER_INACTIVE", 409, "Ce praticien n'est pas actif."),
  APPOINTMENT_NOT_FOUND: define("HEALTHCARE_APPOINTMENT_NOT_FOUND", 404, "Rendez-vous introuvable."),
  APPOINTMENT_CONFLICT: define("HEALTHCARE_APPOINTMENT_CONFLICT", 409, "Ce cr\u00e9neau est d\u00e9j\u00e0 r\u00e9serv\u00e9."),
  APPOINTMENT_INVALID_STATE: define("HEALTHCARE_APPOINTMENT_INVALID_STATE", 409, "Cette action n'est pas autoris\u00e9e dans l'\u00e9tat du rendez-vous."),
  APPOINTMENT_IN_PAST: define("HEALTHCARE_APPOINTMENT_IN_PAST", 422, "Le rendez-vous ne peut pas \u00eatre planifi\u00e9 dans le pass\u00e9."),
  ENCOUNTER_NOT_FOUND: define("HEALTHCARE_ENCOUNTER_NOT_FOUND", 404, "Consultation introuvable."),
  ENCOUNTER_INVALID_STATE: define("HEALTHCARE_ENCOUNTER_INVALID_STATE", 409, "Cette action n'est pas autoris\u00e9e dans l'\u00e9tat de la consultation."),
  ENCOUNTER_SIGNED: define("HEALTHCARE_ENCOUNTER_SIGNED", 409, "Une consultation sign\u00e9e est immuable ; cr\u00e9ez un avenant."),
  FHIR_NOT_FOUND: define("HEALTHCARE_FHIR_NOT_FOUND", 404, "Ressource FHIR introuvable."),
  FHIR_INVALID: define("HEALTHCARE_FHIR_INVALID", 422, "La ressource FHIR est invalide."),
  CONSENT_REQUIRED: define("HEALTHCARE_CONSENT_REQUIRED", 403, "Un consentement actif est requis pour cette finalit\u00e9."),
  CONSENT_NOT_FOUND: define("HEALTHCARE_CONSENT_NOT_FOUND", 404, "Consentement introuvable."),
  CONSENT_WITHDRAWN: define("HEALTHCARE_CONSENT_WITHDRAWN", 403, "Ce consentement a \u00e9t\u00e9 retir\u00e9."),
  PRESCRIPTION_NOT_FOUND: define("HEALTHCARE_PRESCRIPTION_NOT_FOUND", 404, "Prescription introuvable."),
  PRESCRIPTION_INVALID: define("HEALTHCARE_PRESCRIPTION_INVALID", 422, "La prescription est invalide."),
  PRESCRIPTION_INTERACTION: define("HEALTHCARE_PRESCRIPTION_INTERACTION", 409, "Interaction m\u00e9dicamenteuse ou allergie bloquante d\u00e9tect\u00e9e."),
  PRESCRIPTION_INVALID_STATE: define("HEALTHCARE_PRESCRIPTION_INVALID_STATE", 409, "Cette action n'est pas autoris\u00e9e dans l'\u00e9tat de la prescription."),
  TELECONSULTATION_NOT_FOUND: define("HEALTHCARE_TELECONSULTATION_NOT_FOUND", 404, "T\u00e9l\u00e9consultation introuvable."),
  TELECONSULTATION_INVALID_STATE: define("HEALTHCARE_TELECONSULTATION_INVALID_STATE", 409, "Cette action n'est pas autoris\u00e9e dans l'\u00e9tat de la t\u00e9l\u00e9consultation."),
  TELECONSULTATION_TOKEN_INVALID: define("HEALTHCARE_TELECONSULTATION_TOKEN_INVALID", 403, "Jeton de t\u00e9l\u00e9consultation invalide."),
  PHI_REDACTION_REQUIRED: define("HEALTHCARE_PHI_REDACTION_REQUIRED", 422, "La charge utile contient des donn\u00e9es de sant\u00e9 non autoris\u00e9es."),
} as const

export type HealthcareErrorCode = (typeof HEALTHCARE_ERRORS)[keyof typeof HEALTHCARE_ERRORS]["code"]

export class HealthcareError extends Error {
  public readonly code: string
  public readonly status: number
  public readonly details?: Record<string, unknown>
  public readonly docsUrl: string

  constructor(definition: HealthcareErrorDefinition | string, details?: Record<string, unknown>, message?: string) {
    const resolved = typeof definition === "string"
      ? Object.values(HEALTHCARE_ERRORS).find(error => error.code === definition) ?? HEALTHCARE_ERRORS.NOT_IMPLEMENTED
      : definition
    const hint = details?.hint ? ` ${String(details.hint)}` : ""
    super(message ?? `${resolved.message}${hint}`)
    this.name = "HealthcareError"
    this.code = resolved.code
    this.status = resolved.status
    this.details = details
    this.docsUrl = resolved.docsUrl
  }

  toJSON(): Record<string, unknown> {
    return {
      error: true,
      code: this.code,
      status: this.status,
      statusCode: this.status,
      message: this.message,
      ...(this.details ? {details: this.details} : {}),
      docsUrl: this.docsUrl,
    }
  }
}

export function isHealthcareError(error: unknown): error is HealthcareError {
  return error instanceof HealthcareError
    || Boolean(error && typeof error === "object" && (error as any).name === "HealthcareError" && typeof (error as any).code === "string")
}

export function healthcareErrorFor(code: string): HealthcareErrorDefinition {
  return Object.values(HEALTHCARE_ERRORS).find(error => error.code === code) ?? HEALTHCARE_ERRORS.NOT_IMPLEMENTED
}

export function assertCapabilityError(capability: CapabilityId, active: CapabilityId[]): void {
  if (!active.includes(capability)) {
    throw new HealthcareError(HEALTHCARE_ERRORS.CAPABILITY_DISABLED, {capability, active})
  }
}

export type {CapabilityId, HealthcareContext}
