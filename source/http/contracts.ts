import {t} from "raiton/contracts"

export const PatientsCreateCommandBody = t.object({firstName: t.string().min(1), lastName: t.string().min(1), dateOfBirth: t.string().min(1), email: t.optional(t.string().min(1)), phone: t.optional(t.string().min(1)), externalId: t.optional(t.string().min(1)), identifiers: t.optional(t.any()), allergies: t.optional(t.array(t.string()))})
export const PatientsGetQueryBody = t.object({patientId: t.string().min(1)})
export const PatientsGetQueryQuery = t.object({patientId: t.optional(t.string().min(1))})
export const PatientsListQueryBody = t.object({search: t.optional(t.string().min(1)), status: t.optional(t.string().min(1))})
export const PatientsListQueryQuery = t.object({search: t.optional(t.string().min(1)), status: t.optional(t.string().min(1))})
export const PatientsUpdateCommandBody = t.object({patientId: t.string().min(1), patch: t.any()})
export const PatientsEraseCommandBody = t.object({patientId: t.string().min(1), reason: t.string().min(1)})
export const PractitionersCreateCommandBody = t.object({fullName: t.string().min(1), specialties: t.array(t.string()), licenseNumber: t.string().min(1), organizationId: t.optional(t.string().min(1)), qualifications: t.optional(t.array(t.string())), email: t.optional(t.string().min(1))})
export const PractitionersGetQueryBody = t.object({practitionerId: t.string().min(1)})
export const PractitionersGetQueryQuery = t.object({practitionerId: t.optional(t.string().min(1))})
export const PractitionersListQueryBody = t.object({specialty: t.optional(t.string().min(1)), active: t.optional(t.boolean())})
export const PractitionersListQueryQuery = t.object({specialty: t.optional(t.string().min(1)), active: t.optional(t.boolean())})
export const PractitionersUpdateCommandBody = t.object({practitionerId: t.string().min(1), patch: t.any()})
export const AppointmentsAvailabilityQueryBody = t.object({practitionerId: t.string().min(1), from: t.string().min(1), to: t.string().min(1)})
export const AppointmentsAvailabilityQueryQuery = t.object({practitionerId: t.optional(t.string().min(1)), from: t.optional(t.string().min(1)), to: t.optional(t.string().min(1))})
export const AppointmentsBookCommandBody = t.object({patientId: t.string().min(1), practitionerId: t.string().min(1), startsAt: t.string().min(1), endsAt: t.optional(t.string().min(1)), reason: t.optional(t.string().min(1)), location: t.optional(t.string().min(1)), channel: t.optional(t.string().min(1))})
export const AppointmentsConfirmCommandBody = t.object({appointmentId: t.string().min(1)})
export const AppointmentsRescheduleCommandBody = t.object({appointmentId: t.string().min(1), startsAt: t.string().min(1), endsAt: t.optional(t.string().min(1))})
export const AppointmentsCancelCommandBody = t.object({appointmentId: t.string().min(1), reason: t.string().min(1)})
export const AppointmentsCompleteCommandBody = t.object({appointmentId: t.string().min(1)})
export const AppointmentsGetQueryBody = t.object({appointmentId: t.string().min(1)})
export const AppointmentsGetQueryQuery = t.object({appointmentId: t.optional(t.string().min(1))})
export const AppointmentsListQueryBody = t.object({patientId: t.optional(t.string().min(1)), practitionerId: t.optional(t.string().min(1)), status: t.optional(t.string().min(1))})
export const AppointmentsListQueryQuery = t.object({patientId: t.optional(t.string().min(1)), practitionerId: t.optional(t.string().min(1)), status: t.optional(t.string().min(1))})
export const EncountersStartCommandBody = t.object({appointmentId: t.string().min(1)})
export const EncountersUpdateCommandBody = t.object({encounterId: t.string().min(1), notes: t.optional(t.string().min(1)), observations: t.optional(t.any()), diagnoses: t.optional(t.any()), summary: t.optional(t.string().min(1))})
export const EncountersSignCommandBody = t.object({encounterId: t.string().min(1)})
export const EncountersAmendCommandBody = t.object({encounterId: t.string().min(1), reason: t.string().min(1), summary: t.optional(t.string().min(1)), notes: t.optional(t.string().min(1))})
export const EncountersGetQueryBody = t.object({encounterId: t.string().min(1)})
export const EncountersGetQueryQuery = t.object({encounterId: t.optional(t.string().min(1))})
export const FhirGenerateCommandBody = t.object({resourceType: t.string().min(1), sourceId: t.string().min(1)})
export const FhirValidateCommandBody = t.object({resourceType: t.string().min(1), resource: t.any()})
export const FhirStoreCommandBody = t.object({resourceType: t.string().min(1), resource: t.any()})
export const FhirGetQueryBody = t.object({fhirId: t.string().min(1)})
export const FhirGetQueryQuery = t.object({fhirId: t.optional(t.string().min(1))})
export const FhirListQueryBody = t.object({resourceType: t.optional(t.string().min(1)), patientId: t.optional(t.string().min(1))})
export const FhirListQueryQuery = t.object({resourceType: t.optional(t.string().min(1)), patientId: t.optional(t.string().min(1))})
export const FhirBundleCommandBody = t.object({patientId: t.string().min(1)})
export const ConsentGrantCommandBody = t.object({patientId: t.string().min(1), purpose: t.string().min(1), scope: t.optional(t.string().min(1)), evidence: t.optional(t.any())})
export const ConsentWithdrawCommandBody = t.object({patientId: t.string().min(1), purpose: t.string().min(1), reason: t.optional(t.string().min(1))})
export const ConsentCheckQueryBody = t.object({patientId: t.string().min(1), purpose: t.string().min(1)})
export const ConsentCheckQueryQuery = t.object({patientId: t.optional(t.string().min(1)), purpose: t.optional(t.string().min(1))})
export const ConsentListQueryBody = t.object({patientId: t.string().min(1)})
export const ConsentListQueryQuery = t.object({patientId: t.optional(t.string().min(1))})
export const PrescriptionsCreateCommandBody = t.object({encounterId: t.string().min(1), medicationCode: t.string().min(1), medicationName: t.string().min(1), dosage: t.string().min(1), quantity: t.optional(t.number()), refills: t.optional(t.number()), instructions: t.optional(t.string().min(1))})
export const PrescriptionsCheckInteractionsQueryBody = t.object({patientId: t.string().min(1), medicationCode: t.string().min(1)})
export const PrescriptionsCheckInteractionsQueryQuery = t.object({patientId: t.optional(t.string().min(1)), medicationCode: t.optional(t.string().min(1))})
export const PrescriptionsDispenseCommandBody = t.object({prescriptionId: t.string().min(1)})
export const PrescriptionsCancelCommandBody = t.object({prescriptionId: t.string().min(1), reason: t.string().min(1)})
export const PrescriptionsListQueryBody = t.object({patientId: t.optional(t.string().min(1)), status: t.optional(t.string().min(1))})
export const PrescriptionsListQueryQuery = t.object({patientId: t.optional(t.string().min(1)), status: t.optional(t.string().min(1))})
export const TeleconsultationStartCommandBody = t.object({appointmentId: t.string().min(1), recordingConsent: t.optional(t.boolean())})
export const TeleconsultationJoinCommandBody = t.object({sessionId: t.string().min(1), role: t.string().min(1), participantId: t.string().min(1), token: t.string().min(1)})
export const TeleconsultationFallbackCommandBody = t.object({sessionId: t.string().min(1), channel: t.string().min(1), reason: t.optional(t.string().min(1))})
export const TeleconsultationEndCommandBody = t.object({sessionId: t.string().min(1), summary: t.optional(t.string().min(1))})
export const TeleconsultationGetQueryBody = t.object({sessionId: t.string().min(1)})
export const TeleconsultationGetQueryQuery = t.object({sessionId: t.optional(t.string().min(1))})

export const HealthOutput = t.object({
  status: t.string(),
  adapter: t.string(),
  adapterVersion: t.string(),
  capabilities: t.array(t.string()),
  pendingMigrations: t.array(t.string()),
  checks: t.any(),
})

export const View = t.any()

export interface HealthcareHttpContract {
  method: "GET" | "POST" | "PATCH" | "DELETE"
  path: string
  scopes: readonly string[]
  body?: any
  output?: any
}

export const HEALTHCARE_HTTP_CONTRACTS = {
  health: {method: "GET", path: "/healthcare/health", scopes: [], output: HealthOutput},
  patients_create: {method: "POST", path: "/healthcare/patients/create", scopes: ["healthcare:patients"], body: PatientsCreateCommandBody, output: View},
  patients_get: {method: "GET", path: "/healthcare/patients/get", scopes: ["healthcare:patients"], output: View},
  patients_list: {method: "GET", path: "/healthcare/patients/list", scopes: ["healthcare:patients"], output: View},
  patients_update: {method: "POST", path: "/healthcare/patients/update", scopes: ["healthcare:patients"], body: PatientsUpdateCommandBody, output: View},
  patients_erase: {method: "POST", path: "/healthcare/patients/erase", scopes: ["healthcare:patients"], body: PatientsEraseCommandBody, output: View},
  practitioners_create: {method: "POST", path: "/healthcare/practitioners/create", scopes: ["healthcare:practitioners"], body: PractitionersCreateCommandBody, output: View},
  practitioners_get: {method: "GET", path: "/healthcare/practitioners/get", scopes: ["healthcare:practitioners"], output: View},
  practitioners_list: {method: "GET", path: "/healthcare/practitioners/list", scopes: ["healthcare:practitioners"], output: View},
  practitioners_update: {method: "POST", path: "/healthcare/practitioners/update", scopes: ["healthcare:practitioners"], body: PractitionersUpdateCommandBody, output: View},
  appointments_availability: {method: "GET", path: "/healthcare/appointments/availability", scopes: ["healthcare:appointments"], output: View},
  appointments_book: {method: "POST", path: "/healthcare/appointments/book", scopes: ["healthcare:appointments"], body: AppointmentsBookCommandBody, output: View},
  appointments_confirm: {method: "POST", path: "/healthcare/appointments/confirm", scopes: ["healthcare:appointments"], body: AppointmentsConfirmCommandBody, output: View},
  appointments_reschedule: {method: "POST", path: "/healthcare/appointments/reschedule", scopes: ["healthcare:appointments"], body: AppointmentsRescheduleCommandBody, output: View},
  appointments_cancel: {method: "POST", path: "/healthcare/appointments/cancel", scopes: ["healthcare:appointments"], body: AppointmentsCancelCommandBody, output: View},
  appointments_complete: {method: "POST", path: "/healthcare/appointments/complete", scopes: ["healthcare:appointments"], body: AppointmentsCompleteCommandBody, output: View},
  appointments_get: {method: "GET", path: "/healthcare/appointments/get", scopes: ["healthcare:appointments"], output: View},
  appointments_list: {method: "GET", path: "/healthcare/appointments/list", scopes: ["healthcare:appointments"], output: View},
  encounters_start: {method: "POST", path: "/healthcare/encounters/start", scopes: ["healthcare:encounters"], body: EncountersStartCommandBody, output: View},
  encounters_update: {method: "POST", path: "/healthcare/encounters/update", scopes: ["healthcare:encounters"], body: EncountersUpdateCommandBody, output: View},
  encounters_sign: {method: "POST", path: "/healthcare/encounters/sign", scopes: ["healthcare:encounters"], body: EncountersSignCommandBody, output: View},
  encounters_amend: {method: "POST", path: "/healthcare/encounters/amend", scopes: ["healthcare:encounters"], body: EncountersAmendCommandBody, output: View},
  encounters_get: {method: "GET", path: "/healthcare/encounters/get", scopes: ["healthcare:encounters"], output: View},
  fhir_generate: {method: "POST", path: "/healthcare/fhir/generate", scopes: ["healthcare:fhir"], body: FhirGenerateCommandBody, output: View},
  fhir_validate: {method: "POST", path: "/healthcare/fhir/validate", scopes: ["healthcare:fhir"], body: FhirValidateCommandBody, output: View},
  fhir_store: {method: "POST", path: "/healthcare/fhir/store", scopes: ["healthcare:fhir"], body: FhirStoreCommandBody, output: View},
  fhir_get: {method: "GET", path: "/healthcare/fhir/get", scopes: ["healthcare:fhir"], output: View},
  fhir_list: {method: "GET", path: "/healthcare/fhir/list", scopes: ["healthcare:fhir"], output: View},
  fhir_bundle: {method: "POST", path: "/healthcare/fhir/bundle", scopes: ["healthcare:fhir"], body: FhirBundleCommandBody, output: View},
  consent_grant: {method: "POST", path: "/healthcare/consent/grant", scopes: ["healthcare:consent"], body: ConsentGrantCommandBody, output: View},
  consent_withdraw: {method: "POST", path: "/healthcare/consent/withdraw", scopes: ["healthcare:consent"], body: ConsentWithdrawCommandBody, output: View},
  consent_check: {method: "GET", path: "/healthcare/consent/check", scopes: ["healthcare:consent"], output: View},
  consent_list: {method: "GET", path: "/healthcare/consent/list", scopes: ["healthcare:consent"], output: View},
  prescriptions_create: {method: "POST", path: "/healthcare/prescriptions/create", scopes: ["healthcare:prescriptions"], body: PrescriptionsCreateCommandBody, output: View},
  prescriptions_check_interactions: {method: "GET", path: "/healthcare/prescriptions/check-interactions", scopes: ["healthcare:prescriptions"], output: View},
  prescriptions_dispense: {method: "POST", path: "/healthcare/prescriptions/dispense", scopes: ["healthcare:prescriptions"], body: PrescriptionsDispenseCommandBody, output: View},
  prescriptions_cancel: {method: "POST", path: "/healthcare/prescriptions/cancel", scopes: ["healthcare:prescriptions"], body: PrescriptionsCancelCommandBody, output: View},
  prescriptions_list: {method: "GET", path: "/healthcare/prescriptions/list", scopes: ["healthcare:prescriptions"], output: View},
  teleconsultation_start: {method: "POST", path: "/healthcare/teleconsultation/start", scopes: ["healthcare:teleconsultation"], body: TeleconsultationStartCommandBody, output: View},
  teleconsultation_join: {method: "POST", path: "/healthcare/teleconsultation/join", scopes: ["healthcare:teleconsultation"], body: TeleconsultationJoinCommandBody, output: View},
  teleconsultation_fallback: {method: "POST", path: "/healthcare/teleconsultation/fallback", scopes: ["healthcare:teleconsultation"], body: TeleconsultationFallbackCommandBody, output: View},
  teleconsultation_end: {method: "POST", path: "/healthcare/teleconsultation/end", scopes: ["healthcare:teleconsultation"], body: TeleconsultationEndCommandBody, output: View},
  teleconsultation_get: {method: "GET", path: "/healthcare/teleconsultation/get", scopes: ["healthcare:teleconsultation"], output: View},
} as const satisfies Record<string, HealthcareHttpContract>
