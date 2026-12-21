import {defineCommand, defineQuery, t} from "raiton/contracts"

const ctx = {
  actorId: t.optional(t.string()),
  tenantId: t.optional(t.string()),
  correlationId: t.optional(t.string()),
  requestId: t.optional(t.string()),
}

export const PatientsCreateCommand = defineCommand({
  name: "healthcare.patients.create",
  version: 1,
  description: "Ouvrir un dossier patient.",
  payload: t.object({
    firstName: t.string().min(1),
    lastName: t.string().min(1),
    dateOfBirth: t.string().min(1),
    email: t.optional(t.string().min(1)),
    phone: t.optional(t.string().min(1)),
    externalId: t.optional(t.string().min(1)),
    identifiers: t.optional(t.any()),
    allergies: t.optional(t.array(t.string())),
    ...ctx,
  }),
})
export const PatientsGetQuery = defineQuery({
  name: "healthcare.patients.get",
  version: 1,
  description: "Lire un patient.",
  payload: t.object({
    patientId: t.string().min(1),
    ...ctx,
  }),
})
export const PatientsListQuery = defineQuery({
  name: "healthcare.patients.list",
  version: 1,
  description: "Lister les patients.",
  payload: t.object({
    search: t.optional(t.string().min(1)),
    status: t.optional(t.string().min(1)),
    ...ctx,
  }),
})
export const PatientsUpdateCommand = defineCommand({
  name: "healthcare.patients.update",
  version: 1,
  description: "Mettre \u00e0 jour un patient.",
  payload: t.object({
    patientId: t.string().min(1),
    patch: t.any(),
    ...ctx,
  }),
})
export const PatientsEraseCommand = defineCommand({
  name: "healthcare.patients.erase",
  version: 1,
  description: "Anonymiser un patient (GDPR).",
  payload: t.object({
    patientId: t.string().min(1),
    reason: t.string().min(1),
    ...ctx,
  }),
})
export const PractitionersCreateCommand = defineCommand({
  name: "healthcare.practitioners.create",
  version: 1,
  description: "Cr\u00e9er un praticien.",
  payload: t.object({
    fullName: t.string().min(1),
    specialties: t.array(t.string()),
    licenseNumber: t.string().min(1),
    organizationId: t.optional(t.string().min(1)),
    qualifications: t.optional(t.array(t.string())),
    email: t.optional(t.string().min(1)),
    ...ctx,
  }),
})
export const PractitionersGetQuery = defineQuery({
  name: "healthcare.practitioners.get",
  version: 1,
  description: "Lire un praticien.",
  payload: t.object({
    practitionerId: t.string().min(1),
    ...ctx,
  }),
})
export const PractitionersListQuery = defineQuery({
  name: "healthcare.practitioners.list",
  version: 1,
  description: "Lister les praticiens.",
  payload: t.object({
    specialty: t.optional(t.string().min(1)),
    active: t.optional(t.boolean()),
    ...ctx,
  }),
})
export const PractitionersUpdateCommand = defineCommand({
  name: "healthcare.practitioners.update",
  version: 1,
  description: "Mettre \u00e0 jour un praticien.",
  payload: t.object({
    practitionerId: t.string().min(1),
    patch: t.any(),
    ...ctx,
  }),
})
export const AppointmentsAvailabilityQuery = defineQuery({
  name: "healthcare.appointments.availability",
  version: 1,
  description: "Lister les cr\u00e9neaux disponibles.",
  payload: t.object({
    practitionerId: t.string().min(1),
    from: t.string().min(1),
    to: t.string().min(1),
    ...ctx,
  }),
})
export const AppointmentsBookCommand = defineCommand({
  name: "healthcare.appointments.book",
  version: 1,
  description: "Planifier un rendez-vous.",
  payload: t.object({
    patientId: t.string().min(1),
    practitionerId: t.string().min(1),
    startsAt: t.string().min(1),
    endsAt: t.optional(t.string().min(1)),
    reason: t.optional(t.string().min(1)),
    location: t.optional(t.string().min(1)),
    channel: t.optional(t.string().min(1)),
    ...ctx,
  }),
})
export const AppointmentsConfirmCommand = defineCommand({
  name: "healthcare.appointments.confirm",
  version: 1,
  description: "Confirmer un rendez-vous.",
  payload: t.object({
    appointmentId: t.string().min(1),
    ...ctx,
  }),
})
export const AppointmentsRescheduleCommand = defineCommand({
  name: "healthcare.appointments.reschedule",
  version: 1,
  description: "Reporter un rendez-vous.",
  payload: t.object({
    appointmentId: t.string().min(1),
    startsAt: t.string().min(1),
    endsAt: t.optional(t.string().min(1)),
    ...ctx,
  }),
})
export const AppointmentsCancelCommand = defineCommand({
  name: "healthcare.appointments.cancel",
  version: 1,
  description: "Annuler un rendez-vous.",
  payload: t.object({
    appointmentId: t.string().min(1),
    reason: t.string().min(1),
    ...ctx,
  }),
})
export const AppointmentsCompleteCommand = defineCommand({
  name: "healthcare.appointments.complete",
  version: 1,
  description: "Marquer un rendez-vous termin\u00e9.",
  payload: t.object({
    appointmentId: t.string().min(1),
    ...ctx,
  }),
})
export const AppointmentsGetQuery = defineQuery({
  name: "healthcare.appointments.get",
  version: 1,
  description: "Lire un rendez-vous.",
  payload: t.object({
    appointmentId: t.string().min(1),
    ...ctx,
  }),
})
export const AppointmentsListQuery = defineQuery({
  name: "healthcare.appointments.list",
  version: 1,
  description: "Lister les rendez-vous.",
  payload: t.object({
    patientId: t.optional(t.string().min(1)),
    practitionerId: t.optional(t.string().min(1)),
    status: t.optional(t.string().min(1)),
    ...ctx,
  }),
})
export const EncountersStartCommand = defineCommand({
  name: "healthcare.encounters.start",
  version: 1,
  description: "D\u00e9marrer une consultation.",
  payload: t.object({
    appointmentId: t.string().min(1),
    ...ctx,
  }),
})
export const EncountersUpdateCommand = defineCommand({
  name: "healthcare.encounters.update",
  version: 1,
  description: "Mettre \u00e0 jour une consultation.",
  payload: t.object({
    encounterId: t.string().min(1),
    notes: t.optional(t.string().min(1)),
    observations: t.optional(t.any()),
    diagnoses: t.optional(t.any()),
    summary: t.optional(t.string().min(1)),
    ...ctx,
  }),
})
export const EncountersSignCommand = defineCommand({
  name: "healthcare.encounters.sign",
  version: 1,
  description: "Signer une consultation.",
  payload: t.object({
    encounterId: t.string().min(1),
    ...ctx,
  }),
})
export const EncountersAmendCommand = defineCommand({
  name: "healthcare.encounters.amend",
  version: 1,
  description: "Cr\u00e9er un avenant sur une consultation sign\u00e9e.",
  payload: t.object({
    encounterId: t.string().min(1),
    reason: t.string().min(1),
    summary: t.optional(t.string().min(1)),
    notes: t.optional(t.string().min(1)),
    ...ctx,
  }),
})
export const EncountersGetQuery = defineQuery({
  name: "healthcare.encounters.get",
  version: 1,
  description: "Lire une consultation.",
  payload: t.object({
    encounterId: t.string().min(1),
    ...ctx,
  }),
})
export const FhirGenerateCommand = defineCommand({
  name: "healthcare.fhir.generate",
  version: 1,
  description: "G\u00e9n\u00e9rer une ressource FHIR.",
  payload: t.object({
    resourceType: t.string().min(1),
    sourceId: t.string().min(1),
    ...ctx,
  }),
})
export const FhirValidateCommand = defineCommand({
  name: "healthcare.fhir.validate",
  version: 1,
  description: "Valider une ressource FHIR.",
  payload: t.object({
    resourceType: t.string().min(1),
    resource: t.any(),
    ...ctx,
  }),
})
export const FhirStoreCommand = defineCommand({
  name: "healthcare.fhir.store",
  version: 1,
  description: "Stocker une ressource FHIR versionn\u00e9e.",
  payload: t.object({
    resourceType: t.string().min(1),
    resource: t.any(),
    ...ctx,
  }),
})
export const FhirGetQuery = defineQuery({
  name: "healthcare.fhir.get",
  version: 1,
  description: "Lire une ressource FHIR.",
  payload: t.object({
    fhirId: t.string().min(1),
    ...ctx,
  }),
})
export const FhirListQuery = defineQuery({
  name: "healthcare.fhir.list",
  version: 1,
  description: "Lister les ressources FHIR.",
  payload: t.object({
    resourceType: t.optional(t.string().min(1)),
    patientId: t.optional(t.string().min(1)),
    ...ctx,
  }),
})
export const FhirBundleCommand = defineCommand({
  name: "healthcare.fhir.bundle",
  version: 1,
  description: "Exporter un bundle FHIR patient.",
  payload: t.object({
    patientId: t.string().min(1),
    ...ctx,
  }),
})
export const ConsentGrantCommand = defineCommand({
  name: "healthcare.consent.grant",
  version: 1,
  description: "Accorder un consentement.",
  payload: t.object({
    patientId: t.string().min(1),
    purpose: t.string().min(1),
    scope: t.optional(t.string().min(1)),
    evidence: t.optional(t.any()),
    ...ctx,
  }),
})
export const ConsentWithdrawCommand = defineCommand({
  name: "healthcare.consent.withdraw",
  version: 1,
  description: "Retirer un consentement.",
  payload: t.object({
    patientId: t.string().min(1),
    purpose: t.string().min(1),
    reason: t.optional(t.string().min(1)),
    ...ctx,
  }),
})
export const ConsentCheckQuery = defineQuery({
  name: "healthcare.consent.check",
  version: 1,
  description: "V\u00e9rifier un consentement actif.",
  payload: t.object({
    patientId: t.string().min(1),
    purpose: t.string().min(1),
    ...ctx,
  }),
})
export const ConsentListQuery = defineQuery({
  name: "healthcare.consent.list",
  version: 1,
  description: "Lister les consentements d'un patient.",
  payload: t.object({
    patientId: t.string().min(1),
    ...ctx,
  }),
})
export const PrescriptionsCreateCommand = defineCommand({
  name: "healthcare.prescriptions.create",
  version: 1,
  description: "Cr\u00e9er une prescription \u00e9lectronique.",
  payload: t.object({
    encounterId: t.string().min(1),
    medicationCode: t.string().min(1),
    medicationName: t.string().min(1),
    dosage: t.string().min(1),
    quantity: t.optional(t.number()),
    refills: t.optional(t.number()),
    instructions: t.optional(t.string().min(1)),
    ...ctx,
  }),
})
export const PrescriptionsCheckInteractionsQuery = defineQuery({
  name: "healthcare.prescriptions.check-interactions",
  version: 1,
  description: "V\u00e9rifier les interactions et allergies.",
  payload: t.object({
    patientId: t.string().min(1),
    medicationCode: t.string().min(1),
    ...ctx,
  }),
})
export const PrescriptionsDispenseCommand = defineCommand({
  name: "healthcare.prescriptions.dispense",
  version: 1,
  description: "D\u00e9livrer une prescription.",
  payload: t.object({
    prescriptionId: t.string().min(1),
    ...ctx,
  }),
})
export const PrescriptionsCancelCommand = defineCommand({
  name: "healthcare.prescriptions.cancel",
  version: 1,
  description: "Annuler une prescription.",
  payload: t.object({
    prescriptionId: t.string().min(1),
    reason: t.string().min(1),
    ...ctx,
  }),
})
export const PrescriptionsListQuery = defineQuery({
  name: "healthcare.prescriptions.list",
  version: 1,
  description: "Lister les prescriptions.",
  payload: t.object({
    patientId: t.optional(t.string().min(1)),
    status: t.optional(t.string().min(1)),
    ...ctx,
  }),
})
export const TeleconsultationStartCommand = defineCommand({
  name: "healthcare.teleconsultation.start",
  version: 1,
  description: "D\u00e9marrer une t\u00e9l\u00e9consultation.",
  payload: t.object({
    appointmentId: t.string().min(1),
    recordingConsent: t.optional(t.boolean()),
    ...ctx,
  }),
})
export const TeleconsultationJoinCommand = defineCommand({
  name: "healthcare.teleconsultation.join",
  version: 1,
  description: "Rejoindre une t\u00e9l\u00e9consultation.",
  payload: t.object({
    sessionId: t.string().min(1),
    role: t.string().min(1),
    participantId: t.string().min(1),
    token: t.string().min(1),
    ...ctx,
  }),
})
export const TeleconsultationFallbackCommand = defineCommand({
  name: "healthcare.teleconsultation.fallback",
  version: 1,
  description: "Basculer vers un canal de repli.",
  payload: t.object({
    sessionId: t.string().min(1),
    channel: t.string().min(1),
    reason: t.optional(t.string().min(1)),
    ...ctx,
  }),
})
export const TeleconsultationEndCommand = defineCommand({
  name: "healthcare.teleconsultation.end",
  version: 1,
  description: "Terminer une t\u00e9l\u00e9consultation.",
  payload: t.object({
    sessionId: t.string().min(1),
    summary: t.optional(t.string().min(1)),
    ...ctx,
  }),
})
export const TeleconsultationGetQuery = defineQuery({
  name: "healthcare.teleconsultation.get",
  version: 1,
  description: "Lire une t\u00e9l\u00e9consultation.",
  payload: t.object({
    sessionId: t.string().min(1),
    ...ctx,
  }),
})

export const HEALTHCARE_CQRS_CONTRACTS = {
  PatientsCreateCommand,
  PatientsGetQuery,
  PatientsListQuery,
  PatientsUpdateCommand,
  PatientsEraseCommand,
  PractitionersCreateCommand,
  PractitionersGetQuery,
  PractitionersListQuery,
  PractitionersUpdateCommand,
  AppointmentsAvailabilityQuery,
  AppointmentsBookCommand,
  AppointmentsConfirmCommand,
  AppointmentsRescheduleCommand,
  AppointmentsCancelCommand,
  AppointmentsCompleteCommand,
  AppointmentsGetQuery,
  AppointmentsListQuery,
  EncountersStartCommand,
  EncountersUpdateCommand,
  EncountersSignCommand,
  EncountersAmendCommand,
  EncountersGetQuery,
  FhirGenerateCommand,
  FhirValidateCommand,
  FhirStoreCommand,
  FhirGetQuery,
  FhirListQuery,
  FhirBundleCommand,
  ConsentGrantCommand,
  ConsentWithdrawCommand,
  ConsentCheckQuery,
  ConsentListQuery,
  PrescriptionsCreateCommand,
  PrescriptionsCheckInteractionsQuery,
  PrescriptionsDispenseCommand,
  PrescriptionsCancelCommand,
  PrescriptionsListQuery,
  TeleconsultationStartCommand,
  TeleconsultationJoinCommand,
  TeleconsultationFallbackCommand,
  TeleconsultationEndCommand,
  TeleconsultationGetQuery,
} as const
