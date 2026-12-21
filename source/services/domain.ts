import crypto from "node:crypto"
import type {KitHealthcareKernel} from "../kernel.ts"
import {HEALTHCARE_ERRORS, HealthcareError} from "../errors.ts"
import {
  assertNoCardData,
  assertNonEmptyString,
  assertNonNegativeInteger,
  assertOptionalString,
  assertPositiveInteger,
  isPlainObject,
  normalizeCurrency,
  normalizeDate,
  normalizeEmail,
  normalizeStringArray,
  scopedFind,
} from "./helpers.ts"
import {
  AppointmentBooked,
  AppointmentCancelled,
  ConsentGranted,
  ConsentWithdrawn,
  EncounterSigned,
  FhirStored,
  PatientCreated,
  PatientErased,
  PractitionerCreated,
  PrescriptionCreated,
  PrescriptionDispensed,
  TeleconsultationEnded,
  TeleconsultationStarted,
} from "../events.ts"
import type {
  Appointment,
  Consent,
  Encounter,
  FhirResourceRecord,
  HealthcareContext,
  Patient,
  Practitioner,
  Prescription,
  Teleconsultation,
} from "../types.ts"

function err(suffix: keyof typeof HEALTHCARE_ERRORS, details?: Record<string, unknown>, message?: string): HealthcareError {
  return new HealthcareError(HEALTHCARE_ERRORS[suffix], details, message)
}

function tenantOf(kernel: KitHealthcareKernel, ctx: HealthcareContext): string | null {
  return kernel.tenantOf(ctx)
}

function patientView(patient: Patient): Patient {
  return {...patient}
}

export class PatientsService {
  constructor(private readonly kernel: KitHealthcareKernel) {}
  private get adapter() { return this.kernel.adapter }

  async create(input: any, ctx: HealthcareContext = {}): Promise<Patient> {
    this.kernel.assertCapability("patients")
    assertNoCardData(input, "patient")
    const tenantId = tenantOf(this.kernel, ctx)
    const firstName = assertNonEmptyString(input.firstName, "firstName")
    const lastName = assertNonEmptyString(input.lastName, "lastName")
    const dateOfBirth = normalizeDate(input.dateOfBirth, "dateOfBirth")
    if (Date.parse(dateOfBirth) > this.kernel.now()) throw err("PATIENT_INVALID", {field: "dateOfBirth"})
    const externalId = assertOptionalString(input.externalId, "externalId")
    if (externalId && await this.adapter.patients.findOne({tenantId, externalId})) {
      throw err("PATIENT_CONFLICT", {externalId})
    }
    const email = input.email ? normalizeEmail(input.email) : null
    if (email && !this.kernel.config.patients.allowDuplicateEmail) {
      if (await this.adapter.patients.findOne({tenantId, email})) throw err("PATIENT_CONFLICT", {field: "email"})
    }
    const phone = assertOptionalString(input.phone, "phone")
    const identifiers = isPlainObject(input.identifiers) ? input.identifiers : {}
    const allergies = normalizeStringArray(input.allergies, "allergies")
    const patient = await this.adapter.patients.create({
      tenantId,
      firstName,
      lastName,
      dateOfBirth,
      email,
      phone,
      externalId,
      identifiers,
      allergies,
      medicalHistory: [],
      status: "active",
      erasedAt: null,
      eraseReason: null,
    })
    await this.kernel.audit("patient", patient.id, "create", "allow", ctx, {status: patient.status})
    await this.kernel.emit(PatientCreated, {entityId: patient.id, data: {}}, ctx)
    return patientView(patient)
  }

  async findRecord(patientId: string, tenantId: string | null): Promise<Patient> {
    const patient = await scopedFind(this.adapter.patients, patientId, tenantId)
    if (!patient) throw err("PATIENT_NOT_FOUND", {patientId})
    return patient
  }

  async requireActive(patientId: string, tenantId: string | null): Promise<Patient> {
    const patient = await this.findRecord(patientId, tenantId)
    if (patient.status !== "active") throw err("PATIENT_NOT_FOUND", {patientId})
    return patient
  }

  async get(patientId: string, ctx: HealthcareContext = {}): Promise<Patient> {
    this.kernel.assertCapability("patients")
    return patientView(await this.findRecord(patientId, tenantOf(this.kernel, ctx)))
  }

  async list(filters: {search?: string; status?: string} = {}, ctx: HealthcareContext = {}): Promise<Patient[]> {
    this.kernel.assertCapability("patients")
    const tenantId = tenantOf(this.kernel, ctx)
    const where: any = {tenantId}
    if (filters.status) where.status = filters.status
    let patients = await this.adapter.patients.findMany(where)
    if (filters.search?.trim()) {
      const query = filters.search.trim().toLowerCase()
      patients = patients.filter((patient: Patient) =>
        [patient.firstName, patient.lastName, patient.email ?? "", patient.externalId ?? "", patient.dateOfBirth]
          .some(value => value.toLowerCase().includes(query)))
    }
    return patients.sort((left: Patient, right: Patient) => left.lastName.localeCompare(right.lastName) || left.firstName.localeCompare(right.firstName))
  }

  async update(input: any, ctx: HealthcareContext = {}): Promise<Patient> {
    this.kernel.assertCapability("patients")
    const tenantId = tenantOf(this.kernel, ctx)
    const patient = await this.findRecord(input.patientId, tenantId)
    if (patient.status === "erased") throw err("PATIENT_NOT_FOUND", {patientId: patient.id})
    const patch = isPlainObject(input.patch) ? input.patch : input
    const next: Partial<Patient> = {}
    if (patch.firstName !== undefined) next.firstName = assertNonEmptyString(patch.firstName, "firstName")
    if (patch.lastName !== undefined) next.lastName = assertNonEmptyString(patch.lastName, "lastName")
    if (patch.dateOfBirth !== undefined) next.dateOfBirth = normalizeDate(patch.dateOfBirth, "dateOfBirth")
    if (patch.email !== undefined) next.email = patch.email ? normalizeEmail(patch.email) : null
    if (patch.phone !== undefined) next.phone = assertOptionalString(patch.phone, "phone")
    if (patch.identifiers !== undefined) next.identifiers = isPlainObject(patch.identifiers) ? patch.identifiers : {}
    if (patch.allergies !== undefined) next.allergies = normalizeStringArray(patch.allergies, "allergies")
    if (patch.medicalHistory !== undefined) next.medicalHistory = normalizeStringArray(patch.medicalHistory, "medicalHistory")
    const updated = (await this.adapter.patients.update(patient.id, next))!
    await this.kernel.audit("patient", patient.id, "update", "allow", ctx, {fields: Object.keys(next)})
    return patientView(updated)
  }

  async erase(patientId: string, reason: string, ctx: HealthcareContext = {}): Promise<Patient> {
    this.kernel.assertCapability("patients")
    const tenantId = tenantOf(this.kernel, ctx)
    const normalizedReason = assertNonEmptyString(reason, "reason")
    const patient = await this.findRecord(patientId, tenantId)
    if (patient.status === "erased") return patient
    if (this.kernel.config.privacy.erasureRequiresNoActiveCare) {
      const appointments = await this.adapter.appointments.findMany({tenantId, patientId: patient.id})
      const activeAppointments = appointments.filter((entry: Appointment) => ["scheduled", "confirmed"].includes(entry.status))
      const encounters = await this.adapter.encounters.findMany({tenantId, patientId: patient.id})
      const drafts = encounters.filter((entry: Encounter) => entry.status === "draft")
      if (activeAppointments.length || drafts.length) {
        throw err("PATIENT_HAS_ACTIVE_CARE", {patientId: patient.id, appointments: activeAppointments.length, draftEncounters: drafts.length})
      }
    }
    const now = this.kernel.iso()
    const erased = (await this.adapter.patients.update(patient.id, {
      firstName: "Erased",
      lastName: "Patient",
      email: null,
      phone: null,
      externalId: null,
      identifiers: {},
      allergies: [],
      medicalHistory: [],
      status: "erased",
      erasedAt: now,
      eraseReason: normalizedReason,
    }))!
    await this.kernel.audit("patient", patient.id, "erase", "allow", ctx, {reason: normalizedReason})
    await this.kernel.emit(PatientErased, {entityId: patient.id, data: {erasedAt: now}}, ctx)
    return erased
  }

  async execute(action: string, input: any, ctx: HealthcareContext = {}): Promise<unknown> {
    const data = input ?? {}
    switch (action) {
      case "create": return this.create(data, ctx)
      case "get": return this.get(data.patientId, ctx)
      case "list": return this.list(data, ctx)
      case "update": return this.update(data, ctx)
      case "erase": return this.erase(data.patientId, data.reason, ctx)
      default: throw err("VALIDATION_FAILED", {field: "action", value: action})
    }
  }
}

export class PractitionersService {
  constructor(private readonly kernel: KitHealthcareKernel) {}
  private get adapter() { return this.kernel.adapter }

  async create(input: any, ctx: HealthcareContext = {}): Promise<Practitioner> {
    this.kernel.assertCapability("practitioners")
    const tenantId = tenantOf(this.kernel, ctx)
    const fullName = assertNonEmptyString(input.fullName, "fullName")
    const licenseNumber = assertNonEmptyString(input.licenseNumber, "licenseNumber")
    if (await this.adapter.practitioners.findOne({tenantId, licenseNumber})) {
      throw err("PRACTITIONER_CONFLICT", {licenseNumber})
    }
    const specialties = normalizeStringArray(input.specialties, "specialties")
    if (specialties.length === 0) throw err("VALIDATION_FAILED", {field: "specialties", hint: "Au moins une spécialité est requise."})
    const practitioner = await this.adapter.practitioners.create({
      tenantId,
      fullName,
      specialties,
      licenseNumber,
      organizationId: assertOptionalString(input.organizationId, "organizationId"),
      qualifications: normalizeStringArray(input.qualifications, "qualifications"),
      email: input.email ? normalizeEmail(input.email) : null,
      active: true,
    })
    await this.kernel.audit("practitioner", practitioner.id, "create", "allow", ctx, {})
    await this.kernel.emit(PractitionerCreated, {entityId: practitioner.id, data: {}}, ctx)
    return practitioner
  }

  async findRecord(practitionerId: string, tenantId: string | null): Promise<Practitioner> {
    const practitioner = await scopedFind(this.adapter.practitioners, practitionerId, tenantId)
    if (!practitioner) throw err("PRACTITIONER_NOT_FOUND", {practitionerId})
    return practitioner
  }

  async requireActive(practitionerId: string, tenantId: string | null): Promise<Practitioner> {
    const practitioner = await this.findRecord(practitionerId, tenantId)
    if (!practitioner.active) throw err("PRACTITIONER_INACTIVE", {practitionerId})
    return practitioner
  }

  async get(practitionerId: string, ctx: HealthcareContext = {}): Promise<Practitioner> {
    this.kernel.assertCapability("practitioners")
    return this.findRecord(practitionerId, tenantOf(this.kernel, ctx))
  }

  async list(filters: {specialty?: string; active?: boolean} = {}, ctx: HealthcareContext = {}): Promise<Practitioner[]> {
    this.kernel.assertCapability("practitioners")
    const tenantId = tenantOf(this.kernel, ctx)
    const where: any = {tenantId}
    if (filters.active !== undefined) where.active = filters.active
    let practitioners = await this.adapter.practitioners.findMany(where)
    if (filters.specialty) practitioners = practitioners.filter((entry: Practitioner) => entry.specialties.includes(filters.specialty!))
    return practitioners.sort((left: Practitioner, right: Practitioner) => left.fullName.localeCompare(right.fullName))
  }

  async update(input: any, ctx: HealthcareContext = {}): Promise<Practitioner> {
    this.kernel.assertCapability("practitioners")
    const tenantId = tenantOf(this.kernel, ctx)
    const practitioner = await this.findRecord(input.practitionerId, tenantId)
    const patch = isPlainObject(input.patch) ? input.patch : input
    const next: Partial<Practitioner> = {}
    if (patch.fullName !== undefined) next.fullName = assertNonEmptyString(patch.fullName, "fullName")
    if (patch.specialties !== undefined) next.specialties = normalizeStringArray(patch.specialties, "specialties")
    if (patch.qualifications !== undefined) next.qualifications = normalizeStringArray(patch.qualifications, "qualifications")
    if (patch.organizationId !== undefined) next.organizationId = assertOptionalString(patch.organizationId, "organizationId")
    if (patch.email !== undefined) next.email = patch.email ? normalizeEmail(patch.email) : null
    if (patch.active !== undefined) next.active = Boolean(patch.active)
    const updated = (await this.adapter.practitioners.update(practitioner.id, next))!
    await this.kernel.audit("practitioner", practitioner.id, "update", "allow", ctx, {fields: Object.keys(next)})
    return updated
  }

  async execute(action: string, input: any, ctx: HealthcareContext = {}): Promise<unknown> {
    const data = input ?? {}
    switch (action) {
      case "create": return this.create(data, ctx)
      case "get": return this.get(data.practitionerId, ctx)
      case "list": return this.list(data, ctx)
      case "update": return this.update(data, ctx)
      default: throw err("VALIDATION_FAILED", {field: "action", value: action})
    }
  }
}

export class ConsentService {
  constructor(private readonly kernel: KitHealthcareKernel) {}
  private get adapter() { return this.kernel.adapter }

  async grant(input: any, ctx: HealthcareContext = {}): Promise<Consent> {
    this.kernel.assertCapability("consent")
    const tenantId = tenantOf(this.kernel, ctx)
    const patient = await this.kernel.patients.requireActive(input.patientId, tenantId)
    const purpose = assertNonEmptyString(input.purpose, "purpose").toLowerCase()
    const consent = await this.adapter.consents.create({
      tenantId,
      patientId: patient.id,
      purpose,
      scope: input.scope ? assertNonEmptyString(input.scope, "scope") : "all",
      status: "granted",
      grantedAt: this.kernel.iso(),
      withdrawnAt: null,
      withdrawReason: null,
      evidence: input.evidence ?? null,
    })
    await this.kernel.audit("consent", consent.id, "grant", "allow", ctx, {patientId: patient.id, purpose})
    await this.kernel.emit(ConsentGranted, {entityId: consent.id, data: {patientId: patient.id, purpose}}, ctx)
    return consent
  }

  async withdraw(input: any, ctx: HealthcareContext = {}): Promise<Consent> {
    this.kernel.assertCapability("consent")
    const tenantId = tenantOf(this.kernel, ctx)
    const patient = await this.kernel.patients.findRecord(input.patientId, tenantId)
    const purpose = assertNonEmptyString(input.purpose, "purpose").toLowerCase()
    const consents = await this.adapter.consents.findMany({tenantId, patientId: patient.id, purpose, status: "granted"})
    if (consents.length === 0) throw err("CONSENT_NOT_FOUND", {patientId: patient.id, purpose})
    consents.sort((left: Consent, right: Consent) => right.grantedAt.localeCompare(left.grantedAt))
    const updated = (await this.adapter.consents.update(consents[0].id, {
      status: "withdrawn",
      withdrawnAt: this.kernel.iso(),
      withdrawReason: input.reason ?? null,
    }))!
    await this.kernel.audit("consent", updated.id, "withdraw", "allow", ctx, {patientId: patient.id, purpose, reason: input.reason ?? null})
    await this.kernel.emit(ConsentWithdrawn, {entityId: updated.id, data: {patientId: patient.id, purpose}}, ctx)
    return updated
  }

  async findActive(patientId: string, purpose: string, tenantId: string | null): Promise<Consent | null> {
    const normalized = purpose.toLowerCase()
    const consents = await this.adapter.consents.findMany({tenantId, patientId, purpose: normalized, status: "granted"})
    consents.sort((left: Consent, right: Consent) => right.grantedAt.localeCompare(left.grantedAt))
    return consents[0] ?? null
  }

  async requireConsent(patientId: string, purpose: string, tenantId: string | null): Promise<Consent> {
    const consent = await this.findActive(patientId, purpose, tenantId)
    if (!consent) throw err("CONSENT_REQUIRED", {patientId, purpose})
    return consent
  }

  async check(input: {patientId?: string; purpose?: string}, ctx: HealthcareContext = {}): Promise<{patientId: string; purpose: string; granted: boolean; consentId?: string}> {
    this.kernel.assertCapability("consent")
    const tenantId = tenantOf(this.kernel, ctx)
    const patientId = assertNonEmptyString(input.patientId, "patientId")
    const purpose = assertNonEmptyString(input.purpose, "purpose").toLowerCase()
    await this.kernel.patients.findRecord(patientId, tenantId)
    const consent = await this.findActive(patientId, purpose, tenantId)
    return {patientId, purpose, granted: Boolean(consent), ...(consent ? {consentId: consent.id} : {})}
  }

  async list(patientId: string, ctx: HealthcareContext = {}): Promise<Consent[]> {
    this.kernel.assertCapability("consent")
    const tenantId = tenantOf(this.kernel, ctx)
    const patient = await this.kernel.patients.findRecord(patientId, tenantId)
    const consents = await this.adapter.consents.findMany({tenantId, patientId: patient.id})
    return consents.sort((left: Consent, right: Consent) => right.createdAt.localeCompare(left.createdAt))
  }

  async execute(action: string, input: any, ctx: HealthcareContext = {}): Promise<unknown> {
    const data = input ?? {}
    switch (action) {
      case "grant": return this.grant(data, ctx)
      case "withdraw": return this.withdraw(data, ctx)
      case "check": return this.check(data, ctx)
      case "list": return this.list(data.patientId, ctx)
      default: throw err("VALIDATION_FAILED", {field: "action", value: action})
    }
  }
}

export class AppointmentsService {
  constructor(private readonly kernel: KitHealthcareKernel) {}
  private get adapter() { return this.kernel.adapter }

  private async active(practitionerId: string, tenantId: string | null): Promise<Appointment[]> {
    const appointments = await this.adapter.appointments.findMany({tenantId, practitionerId})
    return appointments.filter((entry: Appointment) => ["scheduled", "confirmed"].includes(entry.status))
  }

  private overlaps(startA: number, endA: number, startB: number, endB: number): boolean {
    return startA < endB && startB < endA
  }

  async findRecord(appointmentId: string, tenantId: string | null): Promise<Appointment> {
    const appointment = await scopedFind(this.adapter.appointments, appointmentId, tenantId)
    if (!appointment) throw err("APPOINTMENT_NOT_FOUND", {appointmentId})
    return appointment
  }

  async availability(input: any, ctx: HealthcareContext = {}): Promise<Array<{start: string; end: string; practitionerId: string; available: boolean}>> {
    this.kernel.assertCapability("appointments")
    const tenantId = tenantOf(this.kernel, ctx)
    const practitioner = await this.kernel.practitioners.requireActive(input.practitionerId, tenantId)
    const from = Date.parse(normalizeDate(input.from, "from"))
    const to = Date.parse(normalizeDate(input.to, "to"))
    if (to <= from) throw err("VALIDATION_FAILED", {field: "to", hint: "to doit être postérieur à from."})
    const maxMs = 365 * 86_400_000
    if (from > this.kernel.now() + maxMs || to - from > maxMs) throw err("VALIDATION_FAILED", {field: "to", hint: "Fenêtre de disponibilité trop grande."})
    const slotMs = this.kernel.config.appointments.slotMinutes * 60_000
    const durationMs = this.kernel.config.appointments.defaultDurationMinutes * 60_000
    const busy = (await this.active(practitioner.id, tenantId)).map((entry: Appointment) => ({
      start: Date.parse(entry.startsAt), end: Date.parse(entry.endsAt),
    }))
    const slots: Array<{start: string; end: string; practitionerId: string; available: boolean}> = []
    let cursor = Math.ceil(Math.max(from, this.kernel.now()) / slotMs) * slotMs
    while (cursor + durationMs <= to && slots.length < 500) {
      const end = cursor + durationMs
      const free = !busy.some(interval => this.overlaps(cursor, end, interval.start, interval.end))
      if (free) slots.push({start: this.kernel.iso(cursor), end: this.kernel.iso(end), practitionerId: practitioner.id, available: true})
      cursor += slotMs
    }
    return slots
  }

  private async assertNoConflict(practitionerId: string, patientId: string, start: string, end: string, tenantId: string | null, excludeId?: string): Promise<void> {
    const startMs = Date.parse(start)
    const endMs = Date.parse(end)
    const all = await this.adapter.appointments.findMany({tenantId})
    const conflict = all.find((entry: Appointment) =>
      entry.id !== excludeId
      && ["scheduled", "confirmed"].includes(entry.status)
      && (entry.practitionerId === practitionerId || entry.patientId === patientId)
      && this.overlaps(startMs, endMs, Date.parse(entry.startsAt), Date.parse(entry.endsAt)))
    if (conflict) throw err("APPOINTMENT_CONFLICT", {appointmentId: conflict.id, startsAt: conflict.startsAt})
  }

  async book(input: any, ctx: HealthcareContext = {}): Promise<Appointment> {
    this.kernel.assertCapability("appointments")
    const tenantId = tenantOf(this.kernel, ctx)
    const patient = await this.kernel.patients.requireActive(input.patientId, tenantId)
    const practitioner = await this.kernel.practitioners.requireActive(input.practitionerId, tenantId)
    const startsAt = normalizeDate(input.startsAt, "startsAt")
    const endMs = input.endsAt ? Date.parse(normalizeDate(input.endsAt, "endsAt")) : Date.parse(startsAt) + this.kernel.config.appointments.defaultDurationMinutes * 60_000
    if (endMs <= Date.parse(startsAt)) throw err("VALIDATION_FAILED", {field: "endsAt"})
    if (Date.parse(startsAt) < this.kernel.now()) throw err("APPOINTMENT_IN_PAST", {startsAt})
    await this.assertNoConflict(practitioner.id, patient.id, startsAt, new Date(endMs).toISOString(), tenantId)
    const appointment = await this.adapter.appointments.create({
      tenantId,
      patientId: patient.id,
      practitionerId: practitioner.id,
      startsAt,
      endsAt: this.kernel.iso(endMs),
      status: "scheduled",
      reason: input.reason ?? null,
      location: input.location ?? null,
      channel: input.channel ?? null,
      cancelledAt: null,
      cancelReason: null,
      history: [{at: this.kernel.iso(), action: "booked", actorId: ctx.actorId ?? null, note: null}],
    })
    await this.kernel.audit("appointment", appointment.id, "book", "allow", ctx, {
      patientId: patient.id, practitionerId: practitioner.id, startsAt,
    })
    await this.kernel.emit(AppointmentBooked, {entityId: appointment.id, data: {startsAt, practitionerId: practitioner.id}}, ctx)
    await this.kernel.notify("appointment.booked", patient.email, {appointmentId: appointment.id, startsAt})
    return appointment
  }

  async confirm(appointmentId: string, ctx: HealthcareContext = {}): Promise<Appointment> {
    this.kernel.assertCapability("appointments")
    const tenantId = tenantOf(this.kernel, ctx)
    const appointment = await this.findRecord(appointmentId, tenantId)
    if (appointment.status === "confirmed") return appointment
    if (appointment.status !== "scheduled") throw err("APPOINTMENT_INVALID_STATE", {appointmentId, status: appointment.status, action: "confirm"})
    const updated = (await this.adapter.appointments.update(appointment.id, {
      status: "confirmed",
      history: [...appointment.history, {at: this.kernel.iso(), action: "confirmed", actorId: ctx.actorId ?? null}],
    }))!
    await this.kernel.audit("appointment", appointment.id, "confirm", "allow", ctx, {})
    return updated
  }

  async reschedule(input: any, ctx: HealthcareContext = {}): Promise<Appointment> {
    this.kernel.assertCapability("appointments")
    const tenantId = tenantOf(this.kernel, ctx)
    const appointment = await this.findRecord(input.appointmentId, tenantId)
    if (!["scheduled", "confirmed"].includes(appointment.status)) throw err("APPOINTMENT_INVALID_STATE", {appointmentId: appointment.id, status: appointment.status, action: "reschedule"})
    const startsAt = normalizeDate(input.start ?? input.startsAt, "startsAt")
    const endMs = input.end ?? input.endsAt
      ? Date.parse(normalizeDate(input.end ?? input.endsAt, "endsAt"))
      : Date.parse(startsAt) + this.kernel.config.appointments.defaultDurationMinutes * 60_000
    if (endMs <= Date.parse(startsAt) || Date.parse(startsAt) < this.kernel.now()) throw err("APPOINTMENT_IN_PAST", {startsAt})
    await this.assertNoConflict(appointment.practitionerId, appointment.patientId, startsAt, this.kernel.iso(endMs), tenantId, appointment.id)
    const updated = (await this.adapter.appointments.update(appointment.id, {
      startsAt,
      endsAt: this.kernel.iso(endMs),
      status: "scheduled",
      history: [...appointment.history, {at: this.kernel.iso(), action: "rescheduled", actorId: ctx.actorId ?? null, note: startsAt}],
    }))!
    await this.kernel.audit("appointment", appointment.id, "reschedule", "allow", ctx, {startsAt})
    return updated
  }

  async cancel(appointmentId: string, reason: string, ctx: HealthcareContext = {}): Promise<Appointment> {
    this.kernel.assertCapability("appointments")
    const tenantId = tenantOf(this.kernel, ctx)
    const normalizedReason = assertNonEmptyString(reason, "reason")
    const appointment = await this.findRecord(appointmentId, tenantId)
    if (!["scheduled", "confirmed"].includes(appointment.status)) throw err("APPOINTMENT_INVALID_STATE", {appointmentId, status: appointment.status, action: "cancel"})
    const updated = (await this.adapter.appointments.update(appointment.id, {
      status: "cancelled",
      cancelledAt: this.kernel.iso(),
      cancelReason: normalizedReason,
      history: [...appointment.history, {at: this.kernel.iso(), action: "cancelled", actorId: ctx.actorId ?? null, note: normalizedReason}],
    }))!
    await this.kernel.audit("appointment", appointment.id, "cancel", "allow", ctx, {reason: normalizedReason})
    await this.kernel.emit(AppointmentCancelled, {entityId: appointment.id, data: {reason: normalizedReason}}, ctx)
    return updated
  }

  async complete(appointmentId: string, ctx: HealthcareContext = {}): Promise<Appointment> {
    this.kernel.assertCapability("appointments")
    const tenantId = tenantOf(this.kernel, ctx)
    const appointment = await this.findRecord(appointmentId, tenantId)
    if (appointment.status === "completed") return appointment
    if (!["scheduled", "confirmed"].includes(appointment.status)) throw err("APPOINTMENT_INVALID_STATE", {appointmentId, status: appointment.status, action: "complete"})
    const updated = (await this.adapter.appointments.update(appointment.id, {
      status: "completed",
      history: [...appointment.history, {at: this.kernel.iso(), action: "completed", actorId: ctx.actorId ?? null}],
    }))!
    await this.kernel.audit("appointment", appointment.id, "complete", "allow", ctx, {})
    return updated
  }

  async get(appointmentId: string, ctx: HealthcareContext = {}): Promise<Appointment> {
    this.kernel.assertCapability("appointments")
    return this.findRecord(appointmentId, tenantOf(this.kernel, ctx))
  }

  async list(filters: {patientId?: string; practitionerId?: string; status?: string} = {}, ctx: HealthcareContext = {}): Promise<Appointment[]> {
    this.kernel.assertCapability("appointments")
    const tenantId = tenantOf(this.kernel, ctx)
    const where: any = {tenantId}
    if (filters.patientId) where.patientId = filters.patientId
    if (filters.practitionerId) where.practitionerId = filters.practitionerId
    if (filters.status) where.status = filters.status
    const records = await this.adapter.appointments.findMany(where)
    return records.sort((left: Appointment, right: Appointment) => left.startsAt.localeCompare(right.startsAt))
  }

  async execute(action: string, input: any, ctx: HealthcareContext = {}): Promise<unknown> {
    const data = input ?? {}
    switch (action) {
      case "availability": return this.availability(data, ctx)
      case "book": return this.book(data, ctx)
      case "confirm": return this.confirm(data.appointmentId, ctx)
      case "reschedule": return this.reschedule(data, ctx)
      case "cancel": return this.cancel(data.appointmentId, data.reason, ctx)
      case "complete": return this.complete(data.appointmentId, ctx)
      case "get": return this.get(data.appointmentId, ctx)
      case "list": return this.list(data, ctx)
      default: throw err("VALIDATION_FAILED", {field: "action", value: action})
    }
  }
}

export class EncountersService {
  constructor(private readonly kernel: KitHealthcareKernel) {}
  private get adapter() { return this.kernel.adapter }

  async findRecord(encounterId: string, tenantId: string | null): Promise<Encounter> {
    const encounter = await scopedFind(this.adapter.encounters, encounterId, tenantId)
    if (!encounter) throw err("ENCOUNTER_NOT_FOUND", {encounterId})
    return encounter
  }

  async start(input: any, ctx: HealthcareContext = {}): Promise<Encounter> {
    this.kernel.assertCapability("encounters")
    const tenantId = tenantOf(this.kernel, ctx)
    const appointment = await this.kernel.appointments.findRecord(input.appointmentId, tenantId)
    if (!["scheduled", "confirmed"].includes(appointment.status)) {
      throw err("ENCOUNTER_INVALID_STATE", {appointmentId: appointment.id, status: appointment.status, action: "start"})
    }
    const existing = await this.adapter.encounters.findOne({tenantId, appointmentId: appointment.id, status: "draft"})
    if (existing) return existing
    const encounter = await this.adapter.encounters.create({
      tenantId,
      appointmentId: appointment.id,
      patientId: appointment.patientId,
      practitionerId: appointment.practitionerId,
      status: "draft",
      notes: "",
      observations: [],
      diagnoses: [],
      summary: null,
      version: 1,
      signedAt: null,
      signedBy: null,
      amendmentOf: null,
      amendmentReason: null,
      history: [{at: this.kernel.iso(), action: "started", actorId: ctx.actorId ?? null}],
    })
    await this.kernel.audit("encounter", encounter.id, "start", "allow", ctx, {appointmentId: appointment.id, patientId: appointment.patientId})
    return encounter
  }

  async update(input: any, ctx: HealthcareContext = {}): Promise<Encounter> {
    this.kernel.assertCapability("encounters")
    const tenantId = tenantOf(this.kernel, ctx)
    const encounter = await this.findRecord(input.encounterId, tenantId)
    if (encounter.status !== "draft") throw err("ENCOUNTER_SIGNED", {encounterId: encounter.id})
    const next: Partial<Encounter> = {version: encounter.version + 1}
    if (input.notes !== undefined) next.notes = String(input.notes)
    if (input.observations !== undefined) next.observations = Array.isArray(input.observations) ? input.observations : []
    if (input.diagnoses !== undefined) next.diagnoses = Array.isArray(input.diagnoses) ? input.diagnoses : []
    if (input.summary !== undefined) next.summary = input.summary === null ? null : String(input.summary)
    next.history = [...encounter.history, {at: this.kernel.iso(), action: "updated", actorId: ctx.actorId ?? null}]
    const updated = (await this.adapter.encounters.update(encounter.id, next))!
    await this.kernel.audit("encounter", encounter.id, "update", "allow", ctx, {fields: Object.keys(next)})
    return updated
  }

  async sign(encounterId: string, ctx: HealthcareContext = {}): Promise<Encounter> {
    this.kernel.assertCapability("encounters")
    const tenantId = tenantOf(this.kernel, ctx)
    const encounter = await this.findRecord(encounterId, tenantId)
    if (encounter.status !== "draft") throw err("ENCOUNTER_INVALID_STATE", {encounterId, status: encounter.status, action: "sign"})
    if (this.kernel.config.encounters.requireSignedPractitioner && !ctx.actorId) {
      throw err("PERMISSION_DENIED", {reason: "signer_required"})
    }
    const now = this.kernel.iso()
    const updated = (await this.adapter.encounters.update(encounter.id, {
      status: "signed",
      signedAt: now,
      signedBy: ctx.actorId ?? null,
      version: encounter.version + 1,
      history: [...encounter.history, {at: now, action: "signed", actorId: ctx.actorId ?? null}],
    }))!
    const appointment = await scopedFind(this.adapter.appointments, encounter.appointmentId, tenantId)
    if (appointment && ["scheduled", "confirmed"].includes(appointment.status)) {
      await this.kernel.appointments.complete(appointment.id, ctx)
    }
    await this.kernel.audit("encounter", encounter.id, "sign", "allow", ctx, {appointmentId: encounter.appointmentId, patientId: encounter.patientId})
    await this.kernel.emit(EncounterSigned, {entityId: encounter.id, data: {patientId: encounter.patientId, appointmentId: encounter.appointmentId}}, ctx)
    return updated
  }

  async amend(input: any, ctx: HealthcareContext = {}): Promise<Encounter> {
    this.kernel.assertCapability("encounters")
    const tenantId = tenantOf(this.kernel, ctx)
    const reason = assertNonEmptyString(input.reason, "reason")
    if (!this.kernel.config.encounters.allowAmendments) throw err("ENCOUNTER_SIGNED", {encounterId: input.encounterId, reason: "amendments_disabled"})
    const encounter = await this.findRecord(input.encounterId, tenantId)
    if (encounter.status !== "signed") throw err("ENCOUNTER_INVALID_STATE", {encounterId: encounter.id, status: encounter.status, action: "amend"})
    const amendment = await this.adapter.encounters.create({
      tenantId,
      appointmentId: encounter.appointmentId,
      patientId: encounter.patientId,
      practitionerId: encounter.practitionerId,
      status: "draft",
      notes: input.notes !== undefined ? String(input.notes) : encounter.notes,
      observations: encounter.observations,
      diagnoses: encounter.diagnoses,
      summary: input.summary !== undefined ? String(input.summary) : encounter.summary ?? null,
      version: encounter.version + 1,
      signedAt: null,
      signedBy: null,
      amendmentOf: encounter.id,
      amendmentReason: reason,
      history: [{at: this.kernel.iso(), action: "amendment_created", actorId: ctx.actorId ?? null, note: reason}],
    })
    await this.kernel.audit("encounter", amendment.id, "amend", "allow", ctx, {amendmentOf: encounter.id, reason})
    return amendment
  }

  async get(encounterId: string, ctx: HealthcareContext = {}): Promise<Encounter> {
    this.kernel.assertCapability("encounters")
    return this.findRecord(encounterId, tenantOf(this.kernel, ctx))
  }

  async list(filters: {patientId?: string; appointmentId?: string; status?: string} = {}, ctx: HealthcareContext = {}): Promise<Encounter[]> {
    this.kernel.assertCapability("encounters")
    const tenantId = tenantOf(this.kernel, ctx)
    const where: any = {tenantId}
    if (filters.patientId) where.patientId = filters.patientId
    if (filters.appointmentId) where.appointmentId = filters.appointmentId
    if (filters.status) where.status = filters.status
    const records = await this.adapter.encounters.findMany(where)
    return records.sort((left: Encounter, right: Encounter) => right.createdAt.localeCompare(left.createdAt))
  }

  async execute(action: string, input: any, ctx: HealthcareContext = {}): Promise<unknown> {
    const data = input ?? {}
    switch (action) {
      case "start": return this.start(data, ctx)
      case "update": return this.update(data, ctx)
      case "sign": return this.sign(data.encounterId, ctx)
      case "amend": return this.amend(data, ctx)
      case "get": return this.get(data.encounterId, ctx)
      case "list": return this.list(data, ctx)
      default: throw err("VALIDATION_FAILED", {field: "action", value: action})
    }
  }
}

export class FhirService {
  constructor(private readonly kernel: KitHealthcareKernel) {}
  private get adapter() { return this.kernel.adapter }

  async generate(input: any, ctx: HealthcareContext = {}): Promise<Record<string, unknown>> {
    this.kernel.assertCapability("fhir")
    const tenantId = tenantOf(this.kernel, ctx)
    const resourceType = assertNonEmptyString(input.resourceType, "resourceType")
    if (resourceType === "Patient") {
      const patient = await this.kernel.patients.findRecord(input.sourceId, tenantId)
      return {
        resourceType: "Patient",
        id: patient.id,
        active: patient.status === "active",
        name: [{use: "official", family: patient.lastName, given: [patient.firstName]}],
        birthDate: patient.dateOfBirth.slice(0, 10),
        ...(patient.email || patient.phone ? {telecom: [
          ...(patient.email ? [{system: "email", value: patient.email}] : []),
          ...(patient.phone ? [{system: "phone", value: patient.phone}] : []),
        ]} : {}),
        identifier: Object.entries(patient.identifiers).map(([system, value]) => ({system, value})),
      }
    }
    if (resourceType === "Encounter") {
      const encounter = await this.kernel.encounters.findRecord(input.sourceId, tenantId)
      return {
        resourceType: "Encounter",
        id: encounter.id,
        status: encounter.status === "signed" ? "finished" : "in-progress",
        class: {system: "http://terminology.hl7.org/CodeSystem/v3-ActCode", code: "AMB"},
        subject: {reference: `Patient/${encounter.patientId}`},
        participant: [{individual: {reference: `Practitioner/${encounter.practitionerId}`}}],
        period: {start: encounter.createdAt, ...(encounter.signedAt ? {end: encounter.signedAt} : {})},
        ...(encounter.summary ? {text: {status: "generated", div: `<div>${encounter.summary}</div>`}} : {}),
      }
    }
    if (resourceType === "MedicationRequest") {
      const prescription = await scopedFind(this.adapter.prescriptions, input.sourceId, tenantId)
      if (!prescription) throw err("PRESCRIPTION_NOT_FOUND", {prescriptionId: input.sourceId})
      return {
        resourceType: "MedicationRequest",
        id: prescription.id,
        status: prescription.status === "cancelled" ? "stopped" : "active",
        intent: "order",
        medicationCodeableConcept: {coding: [{system: "urn:oid:2.16.840.1.113883.6.69", code: prescription.medicationCode}], text: prescription.medicationName},
        subject: {reference: `Patient/${prescription.patientId}`},
        requester: {reference: `Practitioner/${prescription.practitionerId}`},
        dosageInstruction: [{text: prescription.dosage}],
      }
    }
    throw err("FHIR_INVALID", {field: "resourceType", value: resourceType})
  }

  validateResource(resourceType: string, resource: any): string[] {
    const errors: string[] = []
    if (!isPlainObject(resource)) return ["resource doit être un objet"]
    if (resource.resourceType !== resourceType) errors.push("resourceType ne correspond pas")
    if (resourceType === "Patient") {
      if (!Array.isArray(resource.name) || resource.name.length === 0) errors.push("Patient.name requis")
      if (typeof resource.birthDate !== "string" || !resource.birthDate) errors.push("Patient.birthDate requis")
    } else if (resourceType === "Encounter") {
      if (typeof resource.status !== "string" || !resource.status) errors.push("Encounter.status requis")
      if (!isPlainObject(resource.class)) errors.push("Encounter.class requis")
      if (!resource.subject?.reference) errors.push("Encounter.subject.reference requis")
    } else if (resourceType === "MedicationRequest") {
      if (typeof resource.status !== "string") errors.push("MedicationRequest.status requis")
      if (typeof resource.intent !== "string") errors.push("MedicationRequest.intent requis")
      if (!isPlainObject(resource.medicationCodeableConcept)) errors.push("MedicationRequest.medicationCodeableConcept requis")
      if (!resource.subject?.reference) errors.push("MedicationRequest.subject.reference requis")
    } else if (!["Observation", "Condition", "Practitioner", "Bundle"].includes(resourceType)) {
      errors.push(`Type FHIR non supporté: ${resourceType}`)
    }
    return errors
  }

  async validate(input: any, ctx: HealthcareContext = {}): Promise<{valid: boolean; resourceType: string; errors: string[]}> {
    this.kernel.assertCapability("fhir")
    const resourceType = assertNonEmptyString(input.resourceType, "resourceType")
    const errors = this.validateResource(resourceType, input.resource)
    if (errors.length) throw err("FHIR_INVALID", {resourceType, errors})
    return {valid: true, resourceType, errors: []}
  }

  async store(input: any, ctx: HealthcareContext = {}): Promise<FhirResourceRecord> {
    this.kernel.assertCapability("fhir")
    const tenantId = tenantOf(this.kernel, ctx)
    const resourceType = assertNonEmptyString(input.resourceType, "resourceType")
    const resource = isPlainObject(input.resource) ? input.resource : {}
    const errors = this.validateResource(resourceType, {...resource, resourceType})
    if (errors.length) throw err("FHIR_INVALID", {resourceType, errors})
    const resourceId = resource.id ? String(resource.id) : crypto.randomUUID()
    const existing = await this.adapter.fhirResources.findMany({tenantId, resourceType, resourceId})
    const version = existing.reduce((max: number, entry: FhirResourceRecord) => Math.max(max, entry.version), 0) + 1
    for (const prior of existing) await this.adapter.fhirResources.update(prior.id, {status: "superseded"})
    const reference = resource.subject?.reference ?? (resourceType === "Patient" ? `Patient/${resourceId}` : null)
    const patientId = typeof reference === "string" && reference.startsWith("Patient/") ? reference.slice("Patient/".length) : null
    const record = await this.adapter.fhirResources.create({
      tenantId,
      resourceType,
      resourceId,
      patientId,
      version,
      status: "active",
      payload: {...resource, id: resourceId, resourceType},
    })
    await this.kernel.audit("fhirResource", record.id, "store", "allow", ctx, {resourceType, resourceId, version})
    await this.kernel.emit(FhirStored, {entityId: record.id, data: {resourceType, resourceId, version}}, ctx)
    return record
  }

  async get(fhirId: string, ctx: HealthcareContext = {}): Promise<FhirResourceRecord> {
    this.kernel.assertCapability("fhir")
    const tenantId = tenantOf(this.kernel, ctx)
    const record = await scopedFind(this.adapter.fhirResources, fhirId, tenantId)
    if (!record) throw err("FHIR_NOT_FOUND", {fhirId})
    return record
  }

  async list(filters: {resourceType?: string; patientId?: string} = {}, ctx: HealthcareContext = {}): Promise<FhirResourceRecord[]> {
    this.kernel.assertCapability("fhir")
    const tenantId = tenantOf(this.kernel, ctx)
    const where: any = {tenantId}
    if (filters.resourceType) where.resourceType = filters.resourceType
    if (filters.patientId) where.patientId = filters.patientId
    const records = await this.adapter.fhirResources.findMany(where)
    return records.sort((left: FhirResourceRecord, right: FhirResourceRecord) => right.createdAt.localeCompare(left.createdAt))
  }

  async bundle(patientId: string, ctx: HealthcareContext = {}): Promise<Record<string, unknown>> {
    this.kernel.assertCapability("fhir")
    const tenantId = tenantOf(this.kernel, ctx)
    const patient = await this.kernel.patients.findRecord(patientId, tenantId)
    const patientResource = await this.generate({resourceType: "Patient", sourceId: patient.id}, ctx)
    const resources = await this.adapter.fhirResources.findMany({tenantId, patientId: patient.id, status: "active"})
    const encounters = await this.adapter.encounters.findMany({tenantId, patientId: patient.id})
    const entry: Array<{resource: Record<string, unknown>}> = [{resource: patientResource}]
    for (const record of resources) entry.push({resource: record.payload})
    for (const encounter of encounters) {
      if (!resources.some((record: FhirResourceRecord) => record.resourceType === "Encounter" && record.resourceId === encounter.id)) {
        entry.push({resource: await this.generate({resourceType: "Encounter", sourceId: encounter.id}, ctx)})
      }
    }
    return {resourceType: "Bundle", type: "collection", total: entry.length, entry}
  }

  async execute(action: string, input: any, ctx: HealthcareContext = {}): Promise<unknown> {
    const data = input ?? {}
    switch (action) {
      case "generate": return this.generate(data, ctx)
      case "validate": return this.validate(data, ctx)
      case "store": return this.store(data, ctx)
      case "get": return this.get(data.fhirId, ctx)
      case "list": return this.list(data, ctx)
      case "bundle": return this.bundle(data.patientId, ctx)
      default: throw err("VALIDATION_FAILED", {field: "action", value: action})
    }
  }
}

const INTERACTION_PAIRS: Array<{a: string; b: string; severity: "moderate" | "severe"; message: string}> = [
  {a: "WARFARIN", b: "ASPIRIN", severity: "severe", message: "Risque hémorragique majeur"},
  {a: "WARFARIN", b: "IBUPROFEN", severity: "severe", message: "Risque hémorragique majeur"},
  {a: "SIMVASTATIN", b: "CLARITHROMYCIN", severity: "severe", message: "Risque de rhabdomyolyse"},
  {a: "SSRI", b: "MAOI", severity: "severe", message: "Syndrome sérotoninergique"},
]

export class PrescriptionsService {
  constructor(private readonly kernel: KitHealthcareKernel) {}
  private get adapter() { return this.kernel.adapter }

  async checkInteractions(input: {patientId?: string; medicationCode?: string}, ctx: HealthcareContext = {}): Promise<{safe: boolean; conflicts: Array<{type: string; severity: string; message: string; code?: string}>}> {
    this.kernel.assertCapability("prescriptions")
    const tenantId = tenantOf(this.kernel, ctx)
    const patient = await this.kernel.patients.findRecord(input.patientId ?? "", tenantId)
    const code = assertNonEmptyString(input.medicationCode, "medicationCode").toUpperCase()
    const conflicts: Array<{type: string; severity: string; message: string; code?: string}> = []
    const active = await this.adapter.prescriptions.findMany({tenantId, patientId: patient.id, status: "active"})
    for (const existing of active as Prescription[]) {
      const other = existing.medicationCode.toUpperCase()
      const pair = INTERACTION_PAIRS.find(entry =>
        (entry.a === code && entry.b === other) || (entry.b === code && entry.a === other))
      if (pair) conflicts.push({type: "interaction", severity: pair.severity, message: pair.message, code: existing.medicationCode})
    }
    for (const allergy of patient.allergies) {
      const normalized = allergy.toLowerCase()
      if (normalized && (normalized === code.toLowerCase() || code.toLowerCase().includes(normalized))) {
        conflicts.push({type: "allergy", severity: "severe", message: `Allergie connue: ${allergy}`, code})
      }
    }
    return {safe: conflicts.length === 0, conflicts}
  }

  async create(input: any, ctx: HealthcareContext = {}): Promise<Prescription> {
    this.kernel.assertCapability("prescriptions")
    const tenantId = tenantOf(this.kernel, ctx)
    const encounter = await this.kernel.encounters.findRecord(input.encounterId, tenantId)
    if (encounter.status !== "signed") throw err("PRESCRIPTION_INVALID", {field: "encounterId", hint: "La consultation doit être signée."})
    const medicationCode = assertNonEmptyString(input.medicationCode, "medicationCode").toUpperCase()
    const medicationName = assertNonEmptyString(input.medicationName, "medicationName")
    const dosage = assertNonEmptyString(input.dosage, "dosage")
    const quantity = input.quantity === undefined ? 1 : assertPositiveInteger(input.quantity, "quantity")
    const refills = input.refills === undefined ? 0 : assertNonNegativeInteger(input.refills, "refills")
    if (refills > this.kernel.config.prescriptions.maxRefills) throw err("PRESCRIPTION_INVALID", {field: "refills", max: this.kernel.config.prescriptions.maxRefills})
    const check = await this.checkInteractions({patientId: encounter.patientId, medicationCode}, ctx)
    const blocking = check.conflicts.filter(conflict =>
      conflict.type === "allergy" ? this.kernel.config.prescriptions.blockAllergyConflicts : this.kernel.config.prescriptions.blockSevereInteractions)
    if (blocking.length) throw err("PRESCRIPTION_INTERACTION", {patientId: encounter.patientId, conflicts: blocking})
    const now = this.kernel.iso()
    const prescription = await this.adapter.prescriptions.create({
      tenantId,
      prescriptionNumber: `RX-${String(await this.adapter.prescriptions.count({tenantId}) + 1).padStart(6, "0")}`,
      encounterId: encounter.id,
      patientId: encounter.patientId,
      practitionerId: encounter.practitionerId,
      medicationCode,
      medicationName,
      dosage,
      quantity,
      refillsRemaining: refills,
      instructions: input.instructions ?? null,
      status: "active",
      dispensedAt: null,
      cancelledAt: null,
      cancelReason: null,
      history: [{at: now, action: "created", actorId: ctx.actorId ?? null}],
    })
    await this.kernel.audit("prescription", prescription.id, "create", "allow", ctx, {
      encounterId: encounter.id, patientId: encounter.patientId, medicationCode,
    })
    await this.kernel.emit(PrescriptionCreated, {entityId: prescription.id, data: {patientId: encounter.patientId, medicationCode}}, ctx)
    await this.kernel.notify("prescription.created", null, {prescriptionId: prescription.id})
    return prescription
  }

  async findRecord(prescriptionId: string, tenantId: string | null): Promise<Prescription> {
    const prescription = await scopedFind(this.adapter.prescriptions, prescriptionId, tenantId)
    if (!prescription) throw err("PRESCRIPTION_NOT_FOUND", {prescriptionId})
    return prescription
  }

  async dispense(prescriptionId: string, ctx: HealthcareContext = {}): Promise<Prescription> {
    this.kernel.assertCapability("prescriptions")
    const tenantId = tenantOf(this.kernel, ctx)
    const prescription = await this.findRecord(prescriptionId, tenantId)
    if (!["active", "dispensed"].includes(prescription.status)) {
      throw err("PRESCRIPTION_INVALID_STATE", {prescriptionId, status: prescription.status, action: "dispense"})
    }
    if (prescription.status === "dispensed") return prescription
    const now = this.kernel.iso()
    const updated = (await this.adapter.prescriptions.update(prescription.id, {
      status: "dispensed",
      dispensedAt: now,
      history: [...prescription.history, {at: now, action: "dispensed", actorId: ctx.actorId ?? null}],
    }))!
    await this.kernel.audit("prescription", prescription.id, "dispense", "allow", ctx, {patientId: prescription.patientId})
    await this.kernel.emit(PrescriptionDispensed, {entityId: prescription.id, data: {patientId: prescription.patientId}}, ctx)
    return updated
  }

  async cancel(prescriptionId: string, reason: string, ctx: HealthcareContext = {}): Promise<Prescription> {
    this.kernel.assertCapability("prescriptions")
    const tenantId = tenantOf(this.kernel, ctx)
    const normalizedReason = assertNonEmptyString(reason, "reason")
    const prescription = await this.findRecord(prescriptionId, tenantId)
    if (!["active", "dispensed"].includes(prescription.status)) {
      throw err("PRESCRIPTION_INVALID_STATE", {prescriptionId, status: prescription.status, action: "cancel"})
    }
    const now = this.kernel.iso()
    const updated = (await this.adapter.prescriptions.update(prescription.id, {
      status: "cancelled",
      cancelledAt: now,
      cancelReason: normalizedReason,
      history: [...prescription.history, {at: now, action: "cancelled", actorId: ctx.actorId ?? null, note: normalizedReason}],
    }))!
    await this.kernel.audit("prescription", prescription.id, "cancel", "allow", ctx, {reason: normalizedReason})
    return updated
  }

  async list(filters: {patientId?: string; status?: string} = {}, ctx: HealthcareContext = {}): Promise<Prescription[]> {
    this.kernel.assertCapability("prescriptions")
    const tenantId = tenantOf(this.kernel, ctx)
    const where: any = {tenantId}
    if (filters.patientId) where.patientId = filters.patientId
    if (filters.status) where.status = filters.status
    const records = await this.adapter.prescriptions.findMany(where)
    return records.sort((left: Prescription, right: Prescription) => right.createdAt.localeCompare(left.createdAt))
  }

  async execute(action: string, input: any, ctx: HealthcareContext = {}): Promise<unknown> {
    const data = input ?? {}
    switch (action) {
      case "create": return this.create(data, ctx)
      case "check-interactions": return this.checkInteractions(data, ctx)
      case "dispense": return this.dispense(data.prescriptionId, ctx)
      case "cancel": return this.cancel(data.prescriptionId, data.reason, ctx)
      case "list": return this.list(data, ctx)
      case "get": return this.findRecord(data.prescriptionId, tenantOf(this.kernel, ctx))
      default: throw err("VALIDATION_FAILED", {field: "action", value: action})
    }
  }
}

export class TeleconsultationService {
  constructor(private readonly kernel: KitHealthcareKernel) {}
  private get adapter() { return this.kernel.adapter }

  private hash(token: string): string {
    return crypto.createHash("sha256").update(token).digest("hex")
  }

  private publicView(record: Teleconsultation): Teleconsultation {
    const {tokenHash: _tokenHash, token: _token, ...view} = record
    return view as Teleconsultation
  }

  async findRecord(sessionId: string, tenantId: string | null): Promise<Teleconsultation> {
    const session = await scopedFind(this.adapter.teleconsultations, sessionId, tenantId)
    if (!session) throw err("TELECONSULTATION_NOT_FOUND", {sessionId})
    return session
  }

  async start(input: any, ctx: HealthcareContext = {}): Promise<Teleconsultation> {
    this.kernel.assertCapability("teleconsultation")
    const tenantId = tenantOf(this.kernel, ctx)
    const appointment = await this.kernel.appointments.findRecord(input.appointmentId, tenantId)
    if (!["scheduled", "confirmed"].includes(appointment.status)) {
      throw err("TELECONSULTATION_INVALID_STATE", {appointmentId: appointment.id, status: appointment.status, action: "start"})
    }
    if (this.kernel.config.capabilities.includes("consent") && this.kernel.config.teleconsultation.requireConsent) {
      await this.kernel.consent.requireConsent(appointment.patientId, "teleconsultation", tenantId)
    }
    const recordingConsent = Boolean(input.recordingConsent)
    if (recordingConsent && this.kernel.config.teleconsultation.recordingRequiresConsent && this.kernel.config.capabilities.includes("consent")) {
      await this.kernel.consent.requireConsent(appointment.patientId, "recording", tenantId)
    }
    const sessionId = crypto.randomUUID()
    const token = crypto.randomBytes(24).toString("hex")
    let providerUrl = `https://teleconsultation.local/session/${sessionId}`
    if (this.kernel.hooks.teleconsultation?.createSession) {
      try {
        const result = await this.kernel.hooks.teleconsultation.createSession({
          sessionId, appointmentId: appointment.id, patientId: appointment.patientId, practitionerId: appointment.practitionerId,
        })
        if (result?.url) providerUrl = String(result.url)
      } catch (error: any) {
        throw err("TELECONSULTATION_INVALID_STATE", {hook: "teleconsultation.createSession", message: error?.message ?? String(error)})
      }
    }
    const now = this.kernel.iso()
    const session = await this.adapter.teleconsultations.create({
      tenantId,
      appointmentId: appointment.id,
      patientId: appointment.patientId,
      practitionerId: appointment.practitionerId,
      status: "waiting",
      tokenHash: this.hash(token),
      providerUrl,
      waitingRoom: [appointment.patientId],
      participants: [],
      recordingConsent,
      fallbackChannel: null,
      fallbackReason: null,
      summary: null,
      startedAt: now,
      endedAt: null,
    })
    await this.kernel.audit("teleconsultation", session.id, "start", "allow", ctx, {appointmentId: appointment.id, patientId: appointment.patientId})
    await this.kernel.emit(TeleconsultationStarted, {entityId: session.id, data: {appointmentId: appointment.id}}, ctx)
    return {...this.publicView(session), token}
  }

  async join(input: any, ctx: HealthcareContext = {}): Promise<Teleconsultation> {
    this.kernel.assertCapability("teleconsultation")
    const tenantId = tenantOf(this.kernel, ctx)
    const session = await this.findRecord(input.sessionId, tenantId)
    if (!["waiting", "active"].includes(session.status)) {
      throw err("TELECONSULTATION_INVALID_STATE", {sessionId: session.id, status: session.status, action: "join"})
    }
    const token = assertNonEmptyString(input.token, "token")
    const expected = Buffer.from(session.tokenHash, "hex")
    const actual = Buffer.from(this.hash(token), "hex")
    if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) {
      throw err("TELECONSULTATION_TOKEN_INVALID", {sessionId: session.id})
    }
    const role = String(input.role ?? "")
    if (!["patient", "practitioner"].includes(role)) throw err("VALIDATION_FAILED", {field: "role", value: input.role})
    const participantId = assertNonEmptyString(input.participantId, "participantId")
    const expectedId = role === "patient" ? session.patientId : session.practitionerId
    if (participantId !== expectedId) throw err("TELECONSULTATION_TOKEN_INVALID", {sessionId: session.id, role})
    const now = this.kernel.iso()
    const participants = session.participants.some(entry => entry.role === role && entry.participantId === participantId)
      ? session.participants
      : [...session.participants, {role, participantId, joinedAt: now}]
    const updated = (await this.adapter.teleconsultations.update(session.id, {
      status: "active",
      participants,
      waitingRoom: session.waitingRoom.filter(id => id !== participantId),
    }))!
    await this.kernel.audit("teleconsultation", session.id, "join", "allow", ctx, {role, participantId})
    return this.publicView(updated)
  }

  async fallback(input: any, ctx: HealthcareContext = {}): Promise<Teleconsultation> {
    this.kernel.assertCapability("teleconsultation")
    const tenantId = tenantOf(this.kernel, ctx)
    const session = await this.findRecord(input.sessionId, tenantId)
    if (!this.kernel.config.teleconsultation.allowFallback) throw err("TELECONSULTATION_INVALID_STATE", {sessionId: session.id, action: "fallback"})
    if (!["waiting", "active"].includes(session.status)) throw err("TELECONSULTATION_INVALID_STATE", {sessionId: session.id, status: session.status, action: "fallback"})
    const channel = assertNonEmptyString(input.channel, "channel")
    const updated = (await this.adapter.teleconsultations.update(session.id, {
      status: "fallback",
      fallbackChannel: channel,
      fallbackReason: input.reason ?? null,
    }))!
    await this.kernel.audit("teleconsultation", session.id, "fallback", "allow", ctx, {channel})
    await this.kernel.notify("teleconsultation.fallback", null, {sessionId: session.id, channel})
    return this.publicView(updated)
  }

  async end(input: any, ctx: HealthcareContext = {}): Promise<Teleconsultation> {
    this.kernel.assertCapability("teleconsultation")
    const tenantId = tenantOf(this.kernel, ctx)
    const session = await this.findRecord(input.sessionId, tenantId)
    if (!["waiting", "active", "fallback"].includes(session.status)) {
      throw err("TELECONSULTATION_INVALID_STATE", {sessionId: session.id, status: session.status, action: "end"})
    }
    const now = this.kernel.iso()
    const updated = (await this.adapter.teleconsultations.update(session.id, {
      status: "ended",
      endedAt: now,
      summary: input.summary ?? null,
    }))!
    await this.kernel.audit("teleconsultation", session.id, "end", "allow", ctx, {appointmentId: session.appointmentId})
    await this.kernel.emit(TeleconsultationEnded, {entityId: session.id, data: {appointmentId: session.appointmentId}}, ctx)
    return this.publicView(updated)
  }

  async get(sessionId: string, ctx: HealthcareContext = {}): Promise<Teleconsultation> {
    this.kernel.assertCapability("teleconsultation")
    return this.publicView(await this.findRecord(sessionId, tenantOf(this.kernel, ctx)))
  }

  async execute(action: string, input: any, ctx: HealthcareContext = {}): Promise<unknown> {
    const data = input ?? {}
    switch (action) {
      case "start": return this.start(data, ctx)
      case "join": return this.join(data, ctx)
      case "fallback": return this.fallback(data, ctx)
      case "end": return this.end(data, ctx)
      case "get": return this.get(data.sessionId, ctx)
      default: throw err("VALIDATION_FAILED", {field: "action", value: action})
    }
  }
}

export async function seedDemo(kernel: KitHealthcareKernel, ctx: HealthcareContext = {}): Promise<Record<string, unknown>> {
  const caps = kernel.config.capabilities
  if (!caps.includes("patients")) return {seeded: false, reason: "patients capability disabled"}
  const existing = await kernel.patients.list({}, ctx)
  const patient = existing[0] ?? await kernel.patients.create({
    firstName: "Demo", lastName: "Patient", dateOfBirth: "1990-01-01", email: "demo.patient@example.test", allergies: [],
  }, ctx)
  let practitionerId: string | null = null
  let appointmentId: string | null = null
  if (caps.includes("practitioners")) {
    const practitioners = await kernel.practitioners.list({}, ctx)
    const practitioner = practitioners[0] ?? await kernel.practitioners.create({
      fullName: "Dr Demo", specialties: ["general-medicine"], licenseNumber: "DEMO-LIC-001",
    }, ctx)
    practitionerId = practitioner.id
    if (caps.includes("appointments")) {
      const start = kernel.iso(kernel.now() + 86_400_000)
      const appointment = await kernel.appointments.book({
        patientId: patient.id, practitionerId, startsAt: start, reason: "Consultation de démonstration",
      }, ctx)
      appointmentId = appointment.id
    }
  }
  if (caps.includes("consent")) {
    const check = await kernel.consent.check({patientId: patient.id, purpose: "teleconsultation"}, ctx)
    if (!check.granted) await kernel.consent.grant({patientId: patient.id, purpose: "teleconsultation", evidence: {source: "seed"}}, ctx)
  }
  return {seeded: true, patientId: patient.id, practitionerId, appointmentId}
}
