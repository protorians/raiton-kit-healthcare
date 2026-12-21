import "reflect-metadata"
import {MemoryKitHealthcareAdapter} from "../source/adapters/memory.ts"
import {createKitHealthcareKernel, KitHealthcareKernel, KitHealthcareRuntime, setKitHealthcareAdapter} from "../source/kernel.ts"
import {CAPABILITIES, type CapabilityId, type HealthcareConfigInput, type HealthcareContext, type HealthcareHooks} from "../source/types.ts"

process.env.HEALTHCARE_SIGNING_KEY = "test-healthcare-signing-key"
process.env.HEALTHCARE_ENCRYPTION_KEY = "test-healthcare-encryption-key"
export const ALL_CAPABILITIES: CapabilityId[] = [...CAPABILITIES]

export class TestClock {
  current: number
  constructor(start = Date.parse("2026-01-01T00:00:00.000Z")) { this.current = start }
  now = (): number => this.current
  advance(ms: number): number { this.current += ms; return this.current }
  advanceDays(days: number): number { return this.advance(days * 86_400_000) }
}

export function makeKernel(
  input: HealthcareConfigInput = {},
  options: {adapter?: MemoryKitHealthcareAdapter; clock?: TestClock; hooks?: HealthcareHooks} = {},
) {
  const adapter = options.adapter ?? new MemoryKitHealthcareAdapter()
  const clock = options.clock ?? new TestClock()
  KitHealthcareRuntime.reset()
  const kernel = createKitHealthcareKernel({capabilities: [...ALL_CAPABILITIES], ...input}, {
    adapter, now: clock.now, hooks: options.hooks, validateSecrets: false,
  })
  KitHealthcareRuntime.use(kernel)
  return {kernel, adapter, clock}
}

export function adminContext(overrides: HealthcareContext = {}): HealthcareContext {
  return {actorId: "clinician-1", correlationId: "corr-1", ...overrides}
}

export async function seedCare(kernel: KitHealthcareKernel, ctx: HealthcareContext = adminContext()) {
  const patient = await kernel.patients.create({
    firstName: "Ada", lastName: "Lovelace", dateOfBirth: "1985-05-10", email: "ada@example.test", allergies: ["PENICILLIN"],
  }, ctx)
  const practitioner = await kernel.practitioners.create({
    fullName: "Dr House", specialties: ["diagnostics"], licenseNumber: "LIC-001",
  }, ctx)
  return {patient, practitioner}
}

export function clean(): void {
  KitHealthcareRuntime.reset()
  setKitHealthcareAdapter(null)
}
