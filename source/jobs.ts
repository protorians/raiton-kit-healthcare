import type {CapabilityId, HealthcareConfig} from "./types.ts"

export interface KitJobDefinition {
  name: string
  queue: string
  capability: CapabilityId
  description: string
  deduplicationKey: string
  retry: {attempts: number; backoffMs: number}
  dlq: boolean
  timeoutMs: number
  schedule: string | null
}

/** Job descriptors consumed by the host Raiton queue (dedupe, retry, DLQ, timeout). */
export const HEALTHCARE_JOBS: readonly KitJobDefinition[] = [
  {
    name: "healthcare.patients.maintenance",
    queue: "healthcare-patients",
    capability: "patients",
    description: "Maintenance et nettoyage pour Patients.",
    deduplicationKey: "healthcare:patients:maintenance:{tenantId}:{bucket}",
    retry: {attempts: 3, backoffMs: 30_000},
    dlq: true,
    timeoutMs: 60_000,
    schedule: "0 * * * *",
  },
  {
    name: "healthcare.practitioners.maintenance",
    queue: "healthcare-practitioners",
    capability: "practitioners",
    description: "Maintenance et nettoyage pour Practitioners.",
    deduplicationKey: "healthcare:practitioners:maintenance:{tenantId}:{bucket}",
    retry: {attempts: 3, backoffMs: 30_000},
    dlq: true,
    timeoutMs: 60_000,
    schedule: "0 * * * *",
  },
  {
    name: "healthcare.appointments.maintenance",
    queue: "healthcare-appointments",
    capability: "appointments",
    description: "Maintenance et nettoyage pour Appointments.",
    deduplicationKey: "healthcare:appointments:maintenance:{tenantId}:{bucket}",
    retry: {attempts: 3, backoffMs: 30_000},
    dlq: true,
    timeoutMs: 60_000,
    schedule: "0 * * * *",
  },
  {
    name: "healthcare.encounters.maintenance",
    queue: "healthcare-encounters",
    capability: "encounters",
    description: "Maintenance et nettoyage pour Encounters.",
    deduplicationKey: "healthcare:encounters:maintenance:{tenantId}:{bucket}",
    retry: {attempts: 3, backoffMs: 30_000},
    dlq: true,
    timeoutMs: 60_000,
    schedule: "0 * * * *",
  },
  {
    name: "healthcare.fhir.maintenance",
    queue: "healthcare-fhir",
    capability: "fhir",
    description: "Maintenance et nettoyage pour FHIR.",
    deduplicationKey: "healthcare:fhir:maintenance:{tenantId}:{bucket}",
    retry: {attempts: 3, backoffMs: 30_000},
    dlq: true,
    timeoutMs: 60_000,
    schedule: "0 * * * *",
  },
  {
    name: "healthcare.consent.maintenance",
    queue: "healthcare-consent",
    capability: "consent",
    description: "Maintenance et nettoyage pour Consent.",
    deduplicationKey: "healthcare:consent:maintenance:{tenantId}:{bucket}",
    retry: {attempts: 3, backoffMs: 30_000},
    dlq: true,
    timeoutMs: 60_000,
    schedule: "0 * * * *",
  },
  {
    name: "healthcare.prescriptions.maintenance",
    queue: "healthcare-prescriptions",
    capability: "prescriptions",
    description: "Maintenance et nettoyage pour Prescriptions.",
    deduplicationKey: "healthcare:prescriptions:maintenance:{tenantId}:{bucket}",
    retry: {attempts: 3, backoffMs: 30_000},
    dlq: true,
    timeoutMs: 60_000,
    schedule: "0 * * * *",
  },
  {
    name: "healthcare.teleconsultation.maintenance",
    queue: "healthcare-teleconsultation",
    capability: "teleconsultation",
    description: "Maintenance et nettoyage pour Teleconsultation.",
    deduplicationKey: "healthcare:teleconsultation:maintenance:{tenantId}:{bucket}",
    retry: {attempts: 3, backoffMs: 30_000},
    dlq: true,
    timeoutMs: 60_000,
    schedule: "0 * * * *",
  },
]

export const HEALTHCARE_JOB_NAMES = [
  "healthcare.patients.maintenance",
  "healthcare.practitioners.maintenance",
  "healthcare.appointments.maintenance",
  "healthcare.encounters.maintenance",
  "healthcare.fhir.maintenance",
  "healthcare.consent.maintenance",
  "healthcare.prescriptions.maintenance",
  "healthcare.teleconsultation.maintenance",
] as const

export interface KitJobPlan {
  jobs: KitJobDefinition[]
  queues: string[]
  outbox: boolean
}

export function planKitHealthcareJobs(config: Pick<HealthcareConfig, "capabilities">): KitJobPlan {
  const enabled = new Set(config.capabilities)
  const jobs = HEALTHCARE_JOBS.filter(job => enabled.has(job.capability))
  return {
    jobs: jobs.map(job => ({...job, retry: {...job.retry}})),
    queues: [...new Set(jobs.map(job => job.queue))],
    outbox: enabled.size > 2,
  }
}
