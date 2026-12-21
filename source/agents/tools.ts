import {defineTool} from "raiton/framework"
import {KitHealthcareRuntime} from "../kernel.ts"
import {HealthcareContext} from "../types.ts"

function kit() {
  return KitHealthcareRuntime.require()
}

function ctxOf(input: any): HealthcareContext {
  return {
    actorId: input?.actorId ?? "agent",
    tenantId: input?.tenantId ?? null,
    correlationId: input?.correlationId ?? null,
  }
}

/** Agent tools exposed when @raiton/agents or @raiton/ai is active. */
export const patientsTool = defineTool({
  name: "healthcare.patients",
  description: "Dossiers patients, identit\u00e9s, contacts, ant\u00e9c\u00e9dents et droits.",
  scopes: ["healthcare:patients"],
  destructive: false,
  inputSchema: {
    type: "object",
    properties: {
      action: {type: "string"},
      data: {type: "object"},
      tenantId: {type: "string"},
      actorId: {type: "string"},
    },
  },
  async execute(input: any) {
    const ctx = ctxOf(input)
    return kit().serviceFor("patients").execute(input?.action ?? "list", input?.data ?? input ?? {}, ctx)
  },
})
export const practitionersTool = defineTool({
  name: "healthcare.practitioners",
  description: "Praticiens, sp\u00e9cialit\u00e9s, agendas, qualifications et organisations.",
  scopes: ["healthcare:practitioners"],
  destructive: false,
  inputSchema: {
    type: "object",
    properties: {
      action: {type: "string"},
      data: {type: "object"},
      tenantId: {type: "string"},
      actorId: {type: "string"},
    },
  },
  async execute(input: any) {
    const ctx = ctxOf(input)
    return kit().serviceFor("practitioners").execute(input?.action ?? "list", input?.data ?? input ?? {}, ctx)
  },
})
export const appointmentsTool = defineTool({
  name: "healthcare.appointments",
  description: "Rendez-vous, disponibilit\u00e9s, rappels, annulations et liste d'attente.",
  scopes: ["healthcare:appointments"],
  destructive: false,
  inputSchema: {
    type: "object",
    properties: {
      action: {type: "string"},
      data: {type: "object"},
      tenantId: {type: "string"},
      actorId: {type: "string"},
    },
  },
  async execute(input: any) {
    const ctx = ctxOf(input)
    return kit().serviceFor("appointments").execute(input?.action ?? "list", input?.data ?? input ?? {}, ctx)
  },
})
export const encountersTool = defineTool({
  name: "healthcare.encounters",
  description: "Consultations, notes, observations, diagnostics et compte rendu.",
  scopes: ["healthcare:encounters"],
  destructive: false,
  inputSchema: {
    type: "object",
    properties: {
      action: {type: "string"},
      data: {type: "object"},
      tenantId: {type: "string"},
      actorId: {type: "string"},
    },
  },
  async execute(input: any) {
    const ctx = ctxOf(input)
    return kit().serviceFor("encounters").execute(input?.action ?? "list", input?.data ?? input ?? {}, ctx)
  },
})
export const fhirTool = defineTool({
  name: "healthcare.fhir",
  description: "Ressources FHIR, mappings, validation et \u00e9changes.",
  scopes: ["healthcare:fhir"],
  destructive: false,
  inputSchema: {
    type: "object",
    properties: {
      action: {type: "string"},
      data: {type: "object"},
      tenantId: {type: "string"},
      actorId: {type: "string"},
    },
  },
  async execute(input: any) {
    const ctx = ctxOf(input)
    return kit().serviceFor("fhir").execute(input?.action ?? "list", input?.data ?? input ?? {}, ctx)
  },
})
export const consentTool = defineTool({
  name: "healthcare.consent",
  description: "Consentements, finalit\u00e9s, retrait et preuve.",
  scopes: ["healthcare:consent"],
  destructive: false,
  inputSchema: {
    type: "object",
    properties: {
      action: {type: "string"},
      data: {type: "object"},
      tenantId: {type: "string"},
      actorId: {type: "string"},
    },
  },
  async execute(input: any) {
    const ctx = ctxOf(input)
    return kit().serviceFor("consent").execute(input?.action ?? "list", input?.data ?? input ?? {}, ctx)
  },
})
export const prescriptionsTool = defineTool({
  name: "healthcare.prescriptions",
  description: "Prescriptions \u00e9lectroniques, posologie, interactions et d\u00e9livrance.",
  scopes: ["healthcare:prescriptions"],
  destructive: false,
  inputSchema: {
    type: "object",
    properties: {
      action: {type: "string"},
      data: {type: "object"},
      tenantId: {type: "string"},
      actorId: {type: "string"},
    },
  },
  async execute(input: any) {
    const ctx = ctxOf(input)
    return kit().serviceFor("prescriptions").execute(input?.action ?? "list", input?.data ?? input ?? {}, ctx)
  },
})
export const teleconsultationTool = defineTool({
  name: "healthcare.teleconsultation",
  description: "Sessions vid\u00e9o, salle d'attente, consentement et repli.",
  scopes: ["healthcare:teleconsultation"],
  destructive: false,
  inputSchema: {
    type: "object",
    properties: {
      action: {type: "string"},
      data: {type: "object"},
      tenantId: {type: "string"},
      actorId: {type: "string"},
    },
  },
  async execute(input: any) {
    const ctx = ctxOf(input)
    return kit().serviceFor("teleconsultation").execute(input?.action ?? "list", input?.data ?? input ?? {}, ctx)
  },
})

export const HEALTHCARE_AGENT_TOOLS = [
  patientsTool,
  practitionersTool,
  appointmentsTool,
  encountersTool,
  fhirTool,
  consentTool,
  prescriptionsTool,
  teleconsultationTool,
] as const
