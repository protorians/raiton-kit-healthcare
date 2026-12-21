import "reflect-metadata"
import {afterEach, describe, expect, it} from "bun:test"
import {HEALTHCARE_ERRORS} from "../source/index.ts"
import {adminContext, clean, makeKernel, seedCare, TestClock} from "./helpers.ts"

afterEach(() => clean())

async function signedEncounter(kernel: any, ctx: any) {
  const {patient, practitioner} = await seedCare(kernel, ctx)
  const appointment = await kernel.appointments.book({
    patientId: patient.id, practitionerId: practitioner.id, startsAt: "2026-01-02T10:00:00.000Z", reason: "Checkup",
  }, ctx)
  await kernel.appointments.confirm(appointment.id, ctx)
  const encounter = await kernel.encounters.start({appointmentId: appointment.id}, ctx)
  await kernel.encounters.update({encounterId: encounter.id, notes: "Initial notes", summary: "Stable"}, ctx)
  const signed = await kernel.encounters.sign(encounter.id, ctx)
  return {patient, practitioner, appointment, encounter: signed}
}

describe("patients, practitioners and appointments", () => {
  it("creates, searches, updates and GDPR-erases patients", async () => {
    const {kernel} = makeKernel()
    const ctx = adminContext()
    const {patient} = await seedCare(kernel, ctx)
    expect(patient.status).toBe("active")
    expect((await kernel.patients.list({search: "ada"}, ctx)).map(entry => entry.id)).toContain(patient.id)
    const updated = await kernel.patients.update({patientId: patient.id, patch: {phone: "+33600000000"}}, ctx)
    expect(updated.phone).toBe("+33600000000")
    await expect(kernel.patients.create({firstName: "Dup", lastName: "Email", dateOfBirth: "1990-01-01", email: "ada@example.test"}, ctx))
      .rejects.toMatchObject({code: HEALTHCARE_ERRORS.PATIENT_CONFLICT.code})
    const erased = await kernel.patients.erase(patient.id, "GDPR request", ctx)
    expect(erased.status).toBe("erased")
    expect(erased.email).toBeNull()
    expect(erased.firstName).toBe("Erased")
    await expect(kernel.appointments.book({patientId: patient.id, practitionerId: "x", startsAt: "2026-01-02T10:00:00.000Z"}, ctx)).rejects.toMatchObject({code: HEALTHCARE_ERRORS.PATIENT_NOT_FOUND.code})
  })

  it("computes availability, books, prevents conflicts, confirms, reschedules and cancels", async () => {
    const {kernel, clock} = makeKernel({capabilities: ["foundation", "patients", "practitioners", "appointments"]})
    const ctx = adminContext()
    const {patient, practitioner} = await seedCare(kernel, ctx)
    const slots = await kernel.appointments.availability({
      practitionerId: practitioner.id, from: "2026-01-02T08:00:00.000Z", to: "2026-01-02T12:00:00.000Z",
    }, ctx)
    expect(slots.length).toBeGreaterThan(0)
    expect(slots[0].available).toBe(true)
    const booked = await kernel.appointments.book({
      patientId: patient.id, practitionerId: practitioner.id, startsAt: slots[0].start, endsAt: slots[0].end,
    }, ctx)
    await expect(kernel.appointments.book({
      patientId: patient.id, practitionerId: practitioner.id, startsAt: slots[0].start, endsAt: slots[0].end,
    }, ctx)).rejects.toMatchObject({code: HEALTHCARE_ERRORS.APPOINTMENT_CONFLICT.code})
    const confirmed = await kernel.appointments.confirm(booked.id, ctx)
    expect(confirmed.status).toBe("confirmed")
    const secondSlot = slots[1]
    const rescheduled = await kernel.appointments.reschedule({appointmentId: booked.id, startsAt: secondSlot.start, endsAt: secondSlot.end}, ctx)
    expect(rescheduled.status).toBe("scheduled")
    expect(rescheduled.startsAt).toBe(secondSlot.start)
    const cancelled = await kernel.appointments.cancel(booked.id, "patient request", ctx)
    expect(cancelled.status).toBe("cancelled")
    await expect(kernel.appointments.book({
      patientId: patient.id, practitionerId: practitioner.id, startsAt: "2025-12-01T10:00:00.000Z",
    }, ctx)).rejects.toMatchObject({code: HEALTHCARE_ERRORS.APPOINTMENT_IN_PAST.code})
    clock.advanceDays(1)
  })

  it("does not erase a patient with active care", async () => {
    const {kernel} = makeKernel()
    const ctx = adminContext()
    const {patient} = await seedCare(kernel, ctx)
    await kernel.appointments.book({patientId: patient.id, practitionerId: (await kernel.practitioners.list({}, ctx))[0].id, startsAt: "2026-01-02T10:00:00.000Z"}, ctx)
    await expect(kernel.patients.erase(patient.id, "request", ctx)).rejects.toMatchObject({code: HEALTHCARE_ERRORS.PATIENT_HAS_ACTIVE_CARE.code})
  })
})

describe("consent, encounters, FHIR and prescriptions", () => {
  it("grants, checks and withdraws consent", async () => {
    const {kernel} = makeKernel()
    const ctx = adminContext()
    const {patient} = await seedCare(kernel, ctx)
    expect((await kernel.consent.check({patientId: patient.id, purpose: "teleconsultation"}, ctx)).granted).toBe(false)
    await kernel.consent.grant({patientId: patient.id, purpose: "teleconsultation", evidence: {signature: "abc"}}, ctx)
    expect((await kernel.consent.check({patientId: patient.id, purpose: "teleconsultation"}, ctx)).granted).toBe(true)
    expect(await kernel.consent.list(patient.id, ctx)).toHaveLength(1)
    await kernel.consent.withdraw({patientId: patient.id, purpose: "teleconsultation", reason: "withdraw"}, ctx)
    expect((await kernel.consent.check({patientId: patient.id, purpose: "teleconsultation"}, ctx)).granted).toBe(false)
    await expect(kernel.consent.withdraw({patientId: patient.id, purpose: "teleconsultation"}, ctx)).rejects.toMatchObject({code: HEALTHCARE_ERRORS.CONSENT_NOT_FOUND.code})
  })

  it("signs immutable encounters and creates amendments", async () => {
    const {kernel} = makeKernel()
    const ctx = adminContext()
    const {appointment, encounter} = await signedEncounter(kernel, ctx)
    expect(encounter.status).toBe("signed")
    expect((await kernel.appointments.get(appointment.id, ctx)).status).toBe("completed")
    await expect(kernel.encounters.update({encounterId: encounter.id, notes: "mutate"}, ctx)).rejects.toMatchObject({code: HEALTHCARE_ERRORS.ENCOUNTER_SIGNED.code})
    const amendment = await kernel.encounters.amend({encounterId: encounter.id, reason: "addendum", summary: "Updated"}, ctx)
    expect(amendment.amendmentOf).toBe(encounter.id)
    expect(amendment.status).toBe("draft")
    expect(amendment.summary).toBe("Updated")
    await expect(kernel.encounters.sign(amendment.id, {} as any)).rejects.toMatchObject({code: HEALTHCARE_ERRORS.PERMISSION_DENIED.code})
  })

  it("maps, validates, stores and bundles FHIR resources", async () => {
    const {kernel} = makeKernel()
    const ctx = adminContext()
    const {patient, encounter} = await signedEncounter(kernel, ctx)
    const patientResource = await kernel.fhir.generate({resourceType: "Patient", sourceId: patient.id}, ctx)
    expect(patientResource.resourceType).toBe("Patient")
    await expect(kernel.fhir.validate({resourceType: "Patient", resource: patientResource}, ctx)).resolves.toMatchObject({valid: true})
    await expect(kernel.fhir.validate({resourceType: "Encounter", resource: {}}, ctx)).rejects.toMatchObject({code: HEALTHCARE_ERRORS.FHIR_INVALID.code})
    const stored = await kernel.fhir.store({resourceType: "Patient", resource: patientResource}, ctx)
    expect(stored.version).toBe(1)
    const updated = await kernel.fhir.store({resourceType: "Patient", resource: {...patientResource, active: false}}, ctx)
    expect(updated.version).toBe(2)
    expect((await kernel.fhir.get(stored.id, ctx)).status).toBe("superseded")
    const encounterResource = await kernel.fhir.generate({resourceType: "Encounter", sourceId: encounter.id}, ctx)
    await kernel.fhir.store({resourceType: "Encounter", resource: encounterResource}, ctx)
    const bundle = await kernel.fhir.bundle(patient.id, ctx) as any
    expect(bundle.resourceType).toBe("Bundle")
    expect(bundle.total).toBeGreaterThanOrEqual(2)
  })

  it("checks interactions and allergies, prescribes and dispenses", async () => {
    const {kernel} = makeKernel()
    const ctx = adminContext()
    const {patient, encounter} = await signedEncounter(kernel, ctx)
    const unsafe = await kernel.prescriptions.checkInteractions({patientId: patient.id, medicationCode: "PENICILLIN"}, ctx)
    expect(unsafe.safe).toBe(false)
    await expect(kernel.prescriptions.create({
      encounterId: encounter.id, medicationCode: "PENICILLIN", medicationName: "Penicillin", dosage: "500mg",
    }, ctx)).rejects.toMatchObject({code: HEALTHCARE_ERRORS.PRESCRIPTION_INTERACTION.code})
    const rx = await kernel.prescriptions.create({
      encounterId: encounter.id, medicationCode: "WARFARIN", medicationName: "Warfarin", dosage: "5mg", refills: 2,
    }, ctx)
    expect(rx.status).toBe("active")
    const second = await kernel.prescriptions.checkInteractions({patientId: patient.id, medicationCode: "ASPIRIN"}, ctx)
    expect(second.conflicts.some(conflict => conflict.type === "interaction" && conflict.severity === "severe")).toBe(true)
    const dispensed = await kernel.prescriptions.dispense(rx.id, ctx)
    expect(dispensed.status).toBe("dispensed")
    expect((await kernel.prescriptions.dispense(rx.id, ctx)).status).toBe("dispensed")
  })
})

describe("teleconsultation", () => {
  it("requires consent, issues scoped tokens, joins, falls back and ends", async () => {
    const {kernel} = makeKernel()
    const ctx = adminContext()
    const {patient, practitioner} = await seedCare(kernel, ctx)
    const appointment = await kernel.appointments.book({
      patientId: patient.id, practitionerId: practitioner.id, startsAt: "2026-01-02T10:00:00.000Z",
    }, ctx)
    await expect(kernel.teleconsultation.start({appointmentId: appointment.id}, ctx)).rejects.toMatchObject({code: HEALTHCARE_ERRORS.CONSENT_REQUIRED.code})
    await kernel.consent.grant({patientId: patient.id, purpose: "teleconsultation"}, ctx)
    await expect(kernel.teleconsultation.start({appointmentId: appointment.id, recordingConsent: true}, ctx)).rejects.toMatchObject({code: HEALTHCARE_ERRORS.CONSENT_REQUIRED.code})
    const session = await kernel.teleconsultation.start({appointmentId: appointment.id}, ctx)
    expect(session.status).toBe("waiting")
    expect(session.token).toBeTruthy()
    expect((session as any).tokenHash).toBeUndefined()
    await expect(kernel.teleconsultation.join({sessionId: session.id, role: "patient", participantId: patient.id, token: "wrong"}, ctx))
      .rejects.toMatchObject({code: HEALTHCARE_ERRORS.TELECONSULTATION_TOKEN_INVALID.code})
    const joined = await kernel.teleconsultation.join({sessionId: session.id, role: "patient", participantId: patient.id, token: session.token!}, ctx)
    expect(joined.status).toBe("active")
    const fallback = await kernel.teleconsultation.fallback({sessionId: session.id, channel: "phone", reason: "network"}, ctx)
    expect(fallback.status).toBe("fallback")
    const ended = await kernel.teleconsultation.end({sessionId: session.id, summary: "done"}, ctx)
    expect(ended.status).toBe("ended")
    expect((await kernel.teleconsultation.get(session.id, ctx)).status).toBe("ended")
    const clock = new TestClock()
    void clock
  })
})
