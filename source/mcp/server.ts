import "reflect-metadata"
import {Hookable, McpArg, McpServer, McpTool} from "raiton/framework"
import {KitHealthcareRuntime} from "../kernel.ts"
import type {HealthcareContext} from "../types.ts"

function kit() {
  return KitHealthcareRuntime.require()
}

function ctxOf(actorId?: string, tenantId?: string, correlationId?: string): HealthcareContext {
  return {actorId: actorId ?? null, tenantId: tenantId ?? null, correlationId: correlationId ?? null}
}

function dataOf(data: any): Record<string, any> {
  return data && typeof data === "object" ? data : {}
}

/** MCP tools of @raiton/kit-healthcare. Tools delegate to the same kernel services as REST, GraphQL and CLI. */
@Hookable()
@McpServer({
  name: "healthcare",
  version: "0.1.0-beta.2",
  description: "Patients, practitioners, appointments, encounters, FHIR, consent, e-prescriptions and teleconsultation.",
  path: "/__raiton/mcp/healthcare",
  exposeDestructive: false,
  rateLimitPerMinute: 120,
})
export class KitHealthcareMcpServer {
  @McpTool({
    name: "healthcare.patients",
    description: "Dossiers patients, identit\u00e9s, contacts, ant\u00e9c\u00e9dents et droits.",
    scopes: ["healthcare:patients"],
    annotations: {readOnlyHint: false, destructiveHint: false, idempotentHint: false},
  })
  async patients(
    @McpArg("action", "Action de la capacité patients") action: string,
    @McpArg("data", "Données de l'action") data?: any,
    @McpArg("actorId", "Acteur") actorId?: string,
    @McpArg("tenantId", "Tenant") tenantId?: string,
    @McpArg("correlationId", "Corrélation") correlationId?: string,
  ) {
    return kit().serviceFor("patients").execute(action, dataOf(data), ctxOf(actorId, tenantId, correlationId))
  }
  @McpTool({
    name: "healthcare.practitioners",
    description: "Praticiens, sp\u00e9cialit\u00e9s, agendas, qualifications et organisations.",
    scopes: ["healthcare:practitioners"],
    annotations: {readOnlyHint: false, destructiveHint: false, idempotentHint: false},
  })
  async practitioners(
    @McpArg("action", "Action de la capacité practitioners") action: string,
    @McpArg("data", "Données de l'action") data?: any,
    @McpArg("actorId", "Acteur") actorId?: string,
    @McpArg("tenantId", "Tenant") tenantId?: string,
    @McpArg("correlationId", "Corrélation") correlationId?: string,
  ) {
    return kit().serviceFor("practitioners").execute(action, dataOf(data), ctxOf(actorId, tenantId, correlationId))
  }
  @McpTool({
    name: "healthcare.appointments",
    description: "Rendez-vous, disponibilit\u00e9s, rappels, annulations et liste d'attente.",
    scopes: ["healthcare:appointments"],
    annotations: {readOnlyHint: false, destructiveHint: false, idempotentHint: false},
  })
  async appointments(
    @McpArg("action", "Action de la capacité appointments") action: string,
    @McpArg("data", "Données de l'action") data?: any,
    @McpArg("actorId", "Acteur") actorId?: string,
    @McpArg("tenantId", "Tenant") tenantId?: string,
    @McpArg("correlationId", "Corrélation") correlationId?: string,
  ) {
    return kit().serviceFor("appointments").execute(action, dataOf(data), ctxOf(actorId, tenantId, correlationId))
  }
  @McpTool({
    name: "healthcare.encounters",
    description: "Consultations, notes, observations, diagnostics et compte rendu.",
    scopes: ["healthcare:encounters"],
    annotations: {readOnlyHint: false, destructiveHint: false, idempotentHint: false},
  })
  async encounters(
    @McpArg("action", "Action de la capacité encounters") action: string,
    @McpArg("data", "Données de l'action") data?: any,
    @McpArg("actorId", "Acteur") actorId?: string,
    @McpArg("tenantId", "Tenant") tenantId?: string,
    @McpArg("correlationId", "Corrélation") correlationId?: string,
  ) {
    return kit().serviceFor("encounters").execute(action, dataOf(data), ctxOf(actorId, tenantId, correlationId))
  }
  @McpTool({
    name: "healthcare.fhir",
    description: "Ressources FHIR, mappings, validation et \u00e9changes.",
    scopes: ["healthcare:fhir"],
    annotations: {readOnlyHint: false, destructiveHint: false, idempotentHint: false},
  })
  async fhir(
    @McpArg("action", "Action de la capacité fhir") action: string,
    @McpArg("data", "Données de l'action") data?: any,
    @McpArg("actorId", "Acteur") actorId?: string,
    @McpArg("tenantId", "Tenant") tenantId?: string,
    @McpArg("correlationId", "Corrélation") correlationId?: string,
  ) {
    return kit().serviceFor("fhir").execute(action, dataOf(data), ctxOf(actorId, tenantId, correlationId))
  }
  @McpTool({
    name: "healthcare.consent",
    description: "Consentements, finalit\u00e9s, retrait et preuve.",
    scopes: ["healthcare:consent"],
    annotations: {readOnlyHint: false, destructiveHint: false, idempotentHint: false},
  })
  async consent(
    @McpArg("action", "Action de la capacité consent") action: string,
    @McpArg("data", "Données de l'action") data?: any,
    @McpArg("actorId", "Acteur") actorId?: string,
    @McpArg("tenantId", "Tenant") tenantId?: string,
    @McpArg("correlationId", "Corrélation") correlationId?: string,
  ) {
    return kit().serviceFor("consent").execute(action, dataOf(data), ctxOf(actorId, tenantId, correlationId))
  }
  @McpTool({
    name: "healthcare.prescriptions",
    description: "Prescriptions \u00e9lectroniques, posologie, interactions et d\u00e9livrance.",
    scopes: ["healthcare:prescriptions"],
    annotations: {readOnlyHint: false, destructiveHint: false, idempotentHint: false},
  })
  async prescriptions(
    @McpArg("action", "Action de la capacité prescriptions") action: string,
    @McpArg("data", "Données de l'action") data?: any,
    @McpArg("actorId", "Acteur") actorId?: string,
    @McpArg("tenantId", "Tenant") tenantId?: string,
    @McpArg("correlationId", "Corrélation") correlationId?: string,
  ) {
    return kit().serviceFor("prescriptions").execute(action, dataOf(data), ctxOf(actorId, tenantId, correlationId))
  }
  @McpTool({
    name: "healthcare.teleconsultation",
    description: "Sessions vid\u00e9o, salle d'attente, consentement et repli.",
    scopes: ["healthcare:teleconsultation"],
    annotations: {readOnlyHint: false, destructiveHint: false, idempotentHint: false},
  })
  async teleconsultation(
    @McpArg("action", "Action de la capacité teleconsultation") action: string,
    @McpArg("data", "Données de l'action") data?: any,
    @McpArg("actorId", "Acteur") actorId?: string,
    @McpArg("tenantId", "Tenant") tenantId?: string,
    @McpArg("correlationId", "Corrélation") correlationId?: string,
  ) {
    return kit().serviceFor("teleconsultation").execute(action, dataOf(data), ctxOf(actorId, tenantId, correlationId))
  }
}

export const HEALTHCARE_MCP_TOOLS = [
  {name: "healthcare.patients", scope: "healthcare:patients"},
  {name: "healthcare.practitioners", scope: "healthcare:practitioners"},
  {name: "healthcare.appointments", scope: "healthcare:appointments"},
  {name: "healthcare.encounters", scope: "healthcare:encounters"},
  {name: "healthcare.fhir", scope: "healthcare:fhir"},
  {name: "healthcare.consent", scope: "healthcare:consent"},
  {name: "healthcare.prescriptions", scope: "healthcare:prescriptions"},
  {name: "healthcare.teleconsultation", scope: "healthcare:teleconsultation"},
] as const
