import "reflect-metadata"
import {afterEach, describe, expect, it} from "bun:test"
import {
  CAPABILITIES,
  DEFAULT_HEALTHCARE_CONFIG,
  HEALTHCARE_ERRORS,
  HealthcareError,
  MemoryKitHealthcareAdapter,
  createKitHealthcareKernel,
  kitHealthcareHealth,
  normalizeCapability,
  resolveCapabilities,
  resolveHealthcareConfig,
  validateHealthcareSecrets,
  validateKitHealthcareAdapter,
} from "../source/index.ts"
import {adminContext, clean, makeKernel, seedCare} from "./helpers.ts"

afterEach(() => clean())

describe("healthcare foundation", () => {
  it("resolves configuration and capabilities fail-closed", () => {
    const config = resolveHealthcareConfig({})
    expect(config.capabilities).toEqual([...CAPABILITIES])
    expect(config.currency).toBe("EUR")
    expect(config.privacy.redactPii).toBe(true)
    expect(config.fhir.version).toBe("R4")
    expect(config.teleconsultation.requireConsent).toBe(true)
    expect(DEFAULT_HEALTHCARE_CONFIG.patients.allowDuplicateEmail).toBe(false)
    expect(normalizeCapability("001")).toBe("foundation")
    expect(normalizeCapability("002")).toBe("patients")
    expect(normalizeCapability("praticiens")).toBe("practitioners")
    expect(normalizeCapability("video")).toBe("teleconsultation")
    expect(resolveCapabilities(["patients"])).toEqual(["foundation", "patients"])
    expect(() => resolveCapabilities(["appointments"])).toThrow(HealthcareError)
    expect(() => resolveCapabilities(["fhir"])).toThrow(HealthcareError)
    expect(resolveCapabilities(["practitioners", "patients", "appointments"])).toEqual([
      "foundation", "patients", "practitioners", "appointments",
    ])
    expect(() => resolveCapabilities(["nope"])).toThrow(HEALTHCARE_ERRORS.CAPABILITY_UNKNOWN.message)
    expect(() => resolveHealthcareConfig({currency: "euro", quotas: {maxRecords: 0}})).toThrow(HEALTHCARE_ERRORS.CONFIG_INVALID.message)
  })

  it("validates secrets, adapters and health", async () => {
    const config = resolveHealthcareConfig({})
    const error = (() => { try { validateHealthcareSecrets(config, {}) } catch (e) { return e as HealthcareError } })() as HealthcareError
    expect(error.code).toBe(HEALTHCARE_ERRORS.SECRET_MISSING.code)
    expect(error.details?.missing).toEqual(["HEALTHCARE_SIGNING_KEY", "HEALTHCARE_ENCRYPTION_KEY"])
    expect(() => validateHealthcareSecrets(config, {HEALTHCARE_SIGNING_KEY: "a", HEALTHCARE_ENCRYPTION_KEY: "b"})).not.toThrow()
    expect(() => createKitHealthcareKernel({capabilities: ["foundation"]}, {adapter: new MemoryKitHealthcareAdapter(), env: {}}))
      .toThrow(HEALTHCARE_ERRORS.SECRET_MISSING.message)
    const adapter = new MemoryKitHealthcareAdapter()
    expect(() => validateKitHealthcareAdapter(adapter)).not.toThrow()
    const partial = new Proxy(adapter as any, {get(target, key) { return key === "encounters" ? undefined : target[key] }})
    expect(() => validateKitHealthcareAdapter(partial)).toThrow(HEALTHCARE_ERRORS.ADAPTER_INCOMPLETE.message)
    const {kernel} = makeKernel()
    const health = await kitHealthcareHealth(kernel)
    expect(health.adapter).toBe("memory")
    expect(health.capabilities).toEqual([...CAPABILITIES])
  })

  it("isolates tenants and gates disabled capabilities", async () => {
    const {kernel} = makeKernel({capabilities: ["foundation", "patients"], multiTenant: true})
    const a = adminContext({tenantId: "clinic-a"})
    const b = adminContext({tenantId: "clinic-b"})
    const patient = await kernel.patients.create({firstName: "A", lastName: "B", dateOfBirth: "1990-01-01"}, a)
    expect(await kernel.patients.list({}, b)).toHaveLength(0)
    await expect(kernel.patients.get(patient.id, b)).rejects.toMatchObject({code: HEALTHCARE_ERRORS.PATIENT_NOT_FOUND.code})
    await expect(kernel.patients.list({}, {})).rejects.toMatchObject({code: HEALTHCARE_ERRORS.TENANT_REQUIRED.code})
    await expect(kernel.practitioners.list({}, a)).rejects.toMatchObject({code: HEALTHCARE_ERRORS.CAPABILITY_DISABLED.code})
  })

  it("emits sanitized events, audits, hooks and rejects invalid dates", async () => {
    const notifications: any[] = []
    const evidence: any[] = []
    const {kernel} = makeKernel({capabilities: ["foundation", "patients", "practitioners", "appointments"]}, {
      hooks: {notify: {send: message => { notifications.push(message) }}, compliance: {evidence: entry => { evidence.push(entry) }}},
    })
    const ctx = adminContext()
    const patient = await kernel.patients.create({firstName: "Ada", lastName: "L", dateOfBirth: "1980-01-01"}, ctx)
    const {practitioner} = await seedCare(kernel, ctx)
    const appointment = await kernel.appointments.book({
      patientId: patient.id, practitionerId: practitioner.id, startsAt: "2026-01-02T10:00:00.000Z",
    }, ctx)
    expect(appointment.status).toBe("scheduled")
    expect(notifications.some(message => message.template === "appointment.booked")).toBe(true)
    expect(evidence.length).toBeGreaterThan(0)
    await expect(kernel.patients.create({firstName: "Bad", lastName: "Date", dateOfBirth: "not-a-date"}, ctx)).rejects.toBeInstanceOf(HealthcareError)
    await expect(kernel.patients.create({firstName: "Future", lastName: "Date", dateOfBirth: "2030-01-01"}, ctx)).rejects.toMatchObject({code: HEALTHCARE_ERRORS.PATIENT_INVALID.code})
  })
})
