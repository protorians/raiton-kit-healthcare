/** Studio resources generated from the public contracts of @raiton/kit-healthcare. */
export interface HealthcareStudioResource {
  name: string
  label: string
  capability: string
  contract: string
  list?: string
  detail?: string
  actions: string[]
  sensitive?: boolean
}

export const HEALTHCARE_STUDIO_RESOURCES: readonly HealthcareStudioResource[] = [
  {
    name: "patients",
    label: "Patients",
    capability: "patients",
    contract: "healthcare.patients.get",
    list: "GET /healthcare/patients/get",
    actions: ["healthcare.patients.create", "healthcare.patients.update", "healthcare.patients.erase"],
    sensitive: true,
  },
  {
    name: "practitioners",
    label: "Practitioners",
    capability: "practitioners",
    contract: "healthcare.practitioners.get",
    list: "GET /healthcare/practitioners/get",
    actions: ["healthcare.practitioners.create", "healthcare.practitioners.update"],
    sensitive: false,
  },
  {
    name: "appointments",
    label: "Appointments",
    capability: "appointments",
    contract: "healthcare.appointments.availability",
    list: "GET /healthcare/appointments/availability",
    actions: ["healthcare.appointments.book", "healthcare.appointments.confirm", "healthcare.appointments.reschedule", "healthcare.appointments.cancel"],
    sensitive: false,
  },
  {
    name: "encounters",
    label: "Encounters",
    capability: "encounters",
    contract: "healthcare.encounters.get",
    list: "GET /healthcare/encounters/get",
    actions: ["healthcare.encounters.start", "healthcare.encounters.update", "healthcare.encounters.sign", "healthcare.encounters.amend"],
    sensitive: true,
  },
  {
    name: "fhir",
    label: "FHIR",
    capability: "fhir",
    contract: "healthcare.fhir.get",
    list: "GET /healthcare/fhir/get",
    actions: ["healthcare.fhir.generate", "healthcare.fhir.validate", "healthcare.fhir.store", "healthcare.fhir.bundle"],
    sensitive: false,
  },
  {
    name: "consent",
    label: "Consent",
    capability: "consent",
    contract: "healthcare.consent.check",
    list: "GET /healthcare/consent/check",
    actions: ["healthcare.consent.grant", "healthcare.consent.withdraw"],
    sensitive: false,
  },
  {
    name: "prescriptions",
    label: "Prescriptions",
    capability: "prescriptions",
    contract: "healthcare.prescriptions.check-interactions",
    list: "GET /healthcare/prescriptions/check-interactions",
    actions: ["healthcare.prescriptions.create", "healthcare.prescriptions.dispense", "healthcare.prescriptions.cancel"],
    sensitive: true,
  },
  {
    name: "teleconsultation",
    label: "Teleconsultation",
    capability: "teleconsultation",
    contract: "healthcare.teleconsultation.get",
    list: "GET /healthcare/teleconsultation/get",
    actions: ["healthcare.teleconsultation.start", "healthcare.teleconsultation.join", "healthcare.teleconsultation.fallback", "healthcare.teleconsultation.end"],
    sensitive: true,
  },
  {
    name: "health",
    label: "Diagnostic",
    capability: "foundation",
    contract: "healthcare.health",
    actions: [],
  },
]
