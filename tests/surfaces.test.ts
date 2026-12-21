import "reflect-metadata"
import {afterEach, describe, expect, it} from "bun:test"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import {CommandBus, PluginScope, RaitonConfig} from "raiton/core"
import * as Contracts from "../source/cqrs/contracts.ts"
import * as Handlers from "../source/cqrs/handlers.ts"
import {
  HEALTHCARE_AGENT_TOOLS,
  HEALTHCARE_CQRS_CONTRACTS,
  HEALTHCARE_ERRORS,
  HEALTHCARE_GRAPHQL_FIELDS,
  HEALTHCARE_HTTP_CONTRACTS,
  HEALTHCARE_JOBS,
  HEALTHCARE_MCP_TOOLS,
  HEALTHCARE_STUDIO_RESOURCES,
  KitHealthcareController,
  KitHealthcareGraphQLResolver,
  KitHealthcareMcpServer,
  KitHealthcarePlugin,
  KitHealthcareRuntime,
  MemoryKitHealthcareAdapter,
  applyPlan,
  buildPlan,
  checkAgainstManifest,
  kitHealthcareHealth,
  planKitHealthcareJobs,
  planPersistence,
  requestContext,
  resolveHealthcareConfig,
  run,
  setKitHealthcareAdapter,
  writePersistence,
} from "../source/index.ts"
import {ALL_CAPABILITIES, adminContext, clean, makeKernel} from "./helpers.ts"

const dirs: string[] = []
const tmp = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), "raiton-healthcare-surface-")); dirs.push(d); return d }
afterEach(() => {
  clean(); setKitHealthcareAdapter(null); RaitonConfig.reset()
  for (const d of dirs.splice(0)) fs.rmSync(d, {recursive: true, force: true})
})

describe("healthcare surfaces", () => {
  it("validates contracts, routes, context and error serialization", async () => {
    expect(Contracts.PatientsCreateCommand.validate({firstName: "A", lastName: "B", dateOfBirth: "1990-01-01"}).success).toBe(true)
    expect(Contracts.PatientsCreateCommand.validate({firstName: "A"}).success).toBe(false)
    for (const contract of Object.values(HEALTHCARE_HTTP_CONTRACTS) as any[]) {
      expect(contract.path.startsWith("/healthcare")).toBe(true)
      if (contract.path.endsWith("/health")) expect(contract.scopes).toEqual([])
      else expect(contract.scopes.every((scope: string) => scope.startsWith("healthcare:"))).toBe(true)
    }
    expect(requestContext({headers: {"x-tenant-id": "t"}, state: {requestId: "r"}}, {id: "u"} as any)).toMatchObject({tenantId: "t", actorId: "u"})
    expect(new KitHealthcareController()).toBeTruthy()
    const {kernel} = makeKernel({capabilities: ["foundation"]})
    await expect(run(() => kernel.patients.list({}, adminContext()))).resolves.toMatchObject({code: HEALTHCARE_ERRORS.CAPABILITY_DISABLED.code})
    await expect(run(() => { throw new Error("boom") })).rejects.toThrow("boom")
  })

  it("registers CQRS handlers and executes a booking flow through buses", async () => {
    const names = Object.values(HEALTHCARE_CQRS_CONTRACTS).map(contract => contract.name)
    const exported = Object.entries(Handlers).filter(([name]) => name.endsWith("Handler"))
    expect(exported).toHaveLength(names.length)
    const {kernel} = makeKernel()
    const ctx = adminContext()
    const patient: any = await CommandBus.current.execute(Contracts.PatientsCreateCommand, {
      firstName: "CQRS", lastName: "Patient", dateOfBirth: "1990-01-01", ...ctx,
    })
    const practitioner: any = await CommandBus.current.execute(Contracts.PractitionersCreateCommand, {
      fullName: "Dr CQRS", specialties: ["general"], licenseNumber: "CQRS-1", ...ctx,
    })
    const booked: any = await CommandBus.current.execute(Contracts.AppointmentsBookCommand, {
      patientId: patient.id, practitionerId: practitioner.id, startsAt: "2026-01-02T10:00:00.000Z", ...ctx,
    })
    expect(booked.status).toBe("scheduled")
    void kernel
  })

  it("delegates MCP and agent tools and guards GraphQL", async () => {
    const {kernel} = makeKernel()
    const server = new KitHealthcareMcpServer()
    const patient: any = await server.patients("create", {firstName: "MCP", lastName: "Patient", dateOfBirth: "1990-01-01"}, "agent-1")
    expect((await server.patients("get", {patientId: patient.id}, "agent-1") as any).id).toBe(patient.id)
    await expect(server.patients("bogus", {}, "agent-1")).rejects.toMatchObject({code: HEALTHCARE_ERRORS.VALIDATION_FAILED.code})
    expect(HEALTHCARE_MCP_TOOLS).toHaveLength(8)
    expect(HEALTHCARE_AGENT_TOOLS).toHaveLength(8)
    const tool = HEALTHCARE_AGENT_TOOLS.find(entry => entry.name === "healthcare.patients")!
    const view: any = await (tool as any).execute({action: "get", data: {patientId: patient.id}})
    expect(view.id).toBe(patient.id)
    const resolver = new KitHealthcareGraphQLResolver()
    expect(() => resolver.queryPatients(null, undefined, {})).toThrow(HEALTHCARE_ERRORS.PERMISSION_DENIED.message)
    expect(HEALTHCARE_GRAPHQL_FIELDS.some(field => (field as any).mutation)).toBe(true)
    expect(HEALTHCARE_STUDIO_RESOURCES.every(resource => resource.contract.startsWith("healthcare."))).toBe(true)
    expect(planKitHealthcareJobs(resolveHealthcareConfig({})).jobs).toHaveLength(HEALTHCARE_JOBS.length)
    void kernel
  })

  it("generates persistence, registers plugin and supports CLI", async () => {
    const dir = tmp()
    const plan = buildPlan({workdir: dir, orm: "drizzle", dialect: "postgres", capabilities: ["patients", "practitioners", "appointments"], directory: "source/healthcare", mode: "create"})
    expect(plan.files.length).toBeGreaterThan(0)
    expect(applyPlan({workdir: dir, orm: "drizzle", dialect: "postgres", capabilities: ["patients", "practitioners", "appointments"], directory: "source/healthcare", mode: "create"}, plan).conflicts).toHaveLength(0)
    expect(() => checkAgainstManifest(dir, "drizzle")).not.toThrow()
    const sqlite = planPersistence({orm: "generic", dialect: "sqlite", capabilities: ["patients"], directory: "source/healthcare"})
    expect(sqlite.sql).toContain("CREATE TABLE")
    expect(writePersistence(sqlite, dir).length).toBeGreaterThan(0)

    ;(RaitonConfig.current as any).set("kitHealthcare", {enabled: true, module: {capabilities: [...ALL_CAPABILITIES]}})
    const adapter = new MemoryKitHealthcareAdapter()
    setKitHealthcareAdapter(adapter)
    await new KitHealthcarePlugin().setup(new PluginScope())
    expect(KitHealthcareRuntime.current!.adapter).toBe(adapter)
    expect((await kitHealthcareHealth()).adapter).toBe("memory")

    fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify({name: "health-app", dependencies: {}}))
    const {KitHealthcareCliService} = await import("../source/cli/service.ts")
    const cli = new KitHealthcareCliService(dir)
    const init = await cli.init({yes: true, capabilities: "patients,practitioners,appointments,consent", orm: "generic"})
    expect(init.code).toBe(0)
    const seeded = await cli.seed({})
    expect(seeded.code).toBe(0)
    expect((seeded.data as any).seeded).toBe(true)
    expect((await cli.capabilities({})).code).toBe(0)
    expect((await cli.generate({orm: "generic", dryRun: true})).code).toBe(0)
    expect((await cli.init({yes: true})).code).toBe(1)
  })
})
