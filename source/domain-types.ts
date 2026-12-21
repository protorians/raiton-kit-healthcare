import type {BaseRecord} from "./types.ts"

export interface Patient extends BaseRecord {
  firstName: string
  lastName: string
  dateOfBirth: string
  email?: string | null
  phone?: string | null
  externalId?: string | null
  identifiers: Record<string, string>
  allergies: string[]
  medicalHistory: string[]
  status: "active" | "erased"
  erasedAt?: string | null
  eraseReason?: string | null
}

export interface Practitioner extends BaseRecord {
  fullName: string
  specialties: string[]
  licenseNumber: string
  organizationId?: string | null
  qualifications: string[]
  email?: string | null
  active: boolean
}

export type AppointmentStatus = "scheduled" | "confirmed" | "cancelled" | "completed" | "no_show"

export interface Appointment extends BaseRecord {
  patientId: string
  practitionerId: string
  startsAt: string
  endsAt: string
  status: AppointmentStatus
  reason?: string | null
  location?: string | null
  channel?: string | null
  cancelledAt?: string | null
  cancelReason?: string | null
  history: Array<{at: string; action: string; actorId?: string | null; note?: string | null}>
}

export interface Encounter extends BaseRecord {
  appointmentId: string
  patientId: string
  practitionerId: string
  status: "draft" | "signed" | "amended"
  notes: string
  observations: unknown[]
  diagnoses: unknown[]
  summary?: string | null
  version: number
  signedAt?: string | null
  signedBy?: string | null
  amendmentOf?: string | null
  amendmentReason?: string | null
  history: Array<{at: string; action: string; actorId?: string | null; note?: string | null}>
}

export interface FhirResourceRecord extends BaseRecord {
  resourceType: string
  resourceId: string
  patientId?: string | null
  version: number
  status: "active" | "superseded"
  payload: Record<string, unknown>
}

export interface Consent extends BaseRecord {
  patientId: string
  purpose: string
  scope: string
  status: "granted" | "withdrawn"
  grantedAt: string
  withdrawnAt?: string | null
  withdrawReason?: string | null
  evidence?: unknown
}

export interface Prescription extends BaseRecord {
  prescriptionNumber: string
  encounterId: string
  patientId: string
  practitionerId: string
  medicationCode: string
  medicationName: string
  dosage: string
  quantity: number
  refillsRemaining: number
  instructions?: string | null
  status: "active" | "dispensed" | "cancelled"
  dispensedAt?: string | null
  cancelledAt?: string | null
  cancelReason?: string | null
  history: Array<{at: string; action: string; actorId?: string | null; note?: string | null}>
}

export interface Teleconsultation extends BaseRecord {
  appointmentId: string
  patientId: string
  practitionerId: string
  status: "waiting" | "active" | "ended" | "cancelled" | "fallback"
  tokenHash: string
  providerUrl: string
  waitingRoom: string[]
  participants: Array<{role: string; participantId: string; joinedAt: string}>
  recordingConsent: boolean
  fallbackChannel?: string | null
  fallbackReason?: string | null
  summary?: string | null
  startedAt: string
  endedAt?: string | null
  token?: string
}
