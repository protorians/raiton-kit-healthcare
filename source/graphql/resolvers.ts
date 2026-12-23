import "reflect-metadata"
import {Arg, GqlContext, GqlCurrentUser, Mutation, Query, Resolver} from "raiton/graphql"
import {Authenticate} from "raiton/auth"
import {t} from "raiton/contracts"
import type {AuthPrincipal} from "raiton/types"
import {Hookable} from "raiton/framework"
import {KitHealthcareRuntime} from "../kernel.ts"
import {requestContext} from "../controllers/healthcare.controller.ts"
import {HEALTHCARE_ERRORS, HealthcareError} from "../errors.ts"

function kit() {
  return KitHealthcareRuntime.require()
}

function requirePrincipal(principal: AuthPrincipal | null): AuthPrincipal {
  if (!principal) {
    throw Object.assign(new HealthcareError(HEALTHCARE_ERRORS.PERMISSION_DENIED, {reason: "unauthenticated"}), {status: 401})
  }
  return principal
}

/** Optional GraphQL surface delegating to the same kernel services and guards as REST/MCP. */
@Hookable()
@Resolver("KitHealthcareQuery")
@Authenticate("jwt")
export class KitHealthcareGraphQLResolver {
  @Query("healthcarePatients", {result: t.any(), scopes: ["healthcare:patients"]})
  async queryPatients(
    @GqlCurrentUser() principal: AuthPrincipal | null,
    @Arg("input", t.optional(t.any())) input: any,
    @GqlContext() context: any,
  ) {
    requirePrincipal(principal)
    return kit().serviceFor("patients").execute("get", input ?? {}, requestContext(context, principal))
  }
  @Mutation("healthcarePatientsAction", {result: t.any(), scopes: ["healthcare:patients"]})
  async mutatePatients(
    @GqlCurrentUser() principal: AuthPrincipal | null,
    @Arg("input", t.any()) input: any,
    @GqlContext() context: any,
  ) {
    requirePrincipal(principal)
    return kit().serviceFor("patients").execute("create", input ?? {}, requestContext(context, principal))
  }
  @Query("healthcarePractitioners", {result: t.any(), scopes: ["healthcare:practitioners"]})
  async queryPractitioners(
    @GqlCurrentUser() principal: AuthPrincipal | null,
    @Arg("input", t.optional(t.any())) input: any,
    @GqlContext() context: any,
  ) {
    requirePrincipal(principal)
    return kit().serviceFor("practitioners").execute("get", input ?? {}, requestContext(context, principal))
  }
  @Mutation("healthcarePractitionersAction", {result: t.any(), scopes: ["healthcare:practitioners"]})
  async mutatePractitioners(
    @GqlCurrentUser() principal: AuthPrincipal | null,
    @Arg("input", t.any()) input: any,
    @GqlContext() context: any,
  ) {
    requirePrincipal(principal)
    return kit().serviceFor("practitioners").execute("create", input ?? {}, requestContext(context, principal))
  }
  @Query("healthcareAppointments", {result: t.any(), scopes: ["healthcare:appointments"]})
  async queryAppointments(
    @GqlCurrentUser() principal: AuthPrincipal | null,
    @Arg("input", t.optional(t.any())) input: any,
    @GqlContext() context: any,
  ) {
    requirePrincipal(principal)
    return kit().serviceFor("appointments").execute("availability", input ?? {}, requestContext(context, principal))
  }
  @Mutation("healthcareAppointmentsAction", {result: t.any(), scopes: ["healthcare:appointments"]})
  async mutateAppointments(
    @GqlCurrentUser() principal: AuthPrincipal | null,
    @Arg("input", t.any()) input: any,
    @GqlContext() context: any,
  ) {
    requirePrincipal(principal)
    return kit().serviceFor("appointments").execute("book", input ?? {}, requestContext(context, principal))
  }
  @Query("healthcareEncounters", {result: t.any(), scopes: ["healthcare:encounters"]})
  async queryEncounters(
    @GqlCurrentUser() principal: AuthPrincipal | null,
    @Arg("input", t.optional(t.any())) input: any,
    @GqlContext() context: any,
  ) {
    requirePrincipal(principal)
    return kit().serviceFor("encounters").execute("get", input ?? {}, requestContext(context, principal))
  }
  @Mutation("healthcareEncountersAction", {result: t.any(), scopes: ["healthcare:encounters"]})
  async mutateEncounters(
    @GqlCurrentUser() principal: AuthPrincipal | null,
    @Arg("input", t.any()) input: any,
    @GqlContext() context: any,
  ) {
    requirePrincipal(principal)
    return kit().serviceFor("encounters").execute("start", input ?? {}, requestContext(context, principal))
  }
  @Query("healthcareFhir", {result: t.any(), scopes: ["healthcare:fhir"]})
  async queryFhir(
    @GqlCurrentUser() principal: AuthPrincipal | null,
    @Arg("input", t.optional(t.any())) input: any,
    @GqlContext() context: any,
  ) {
    requirePrincipal(principal)
    return kit().serviceFor("fhir").execute("get", input ?? {}, requestContext(context, principal))
  }
  @Mutation("healthcareFhirAction", {result: t.any(), scopes: ["healthcare:fhir"]})
  async mutateFhir(
    @GqlCurrentUser() principal: AuthPrincipal | null,
    @Arg("input", t.any()) input: any,
    @GqlContext() context: any,
  ) {
    requirePrincipal(principal)
    return kit().serviceFor("fhir").execute("generate", input ?? {}, requestContext(context, principal))
  }
  @Query("healthcareConsent", {result: t.any(), scopes: ["healthcare:consent"]})
  async queryConsent(
    @GqlCurrentUser() principal: AuthPrincipal | null,
    @Arg("input", t.optional(t.any())) input: any,
    @GqlContext() context: any,
  ) {
    requirePrincipal(principal)
    return kit().serviceFor("consent").execute("check", input ?? {}, requestContext(context, principal))
  }
  @Mutation("healthcareConsentAction", {result: t.any(), scopes: ["healthcare:consent"]})
  async mutateConsent(
    @GqlCurrentUser() principal: AuthPrincipal | null,
    @Arg("input", t.any()) input: any,
    @GqlContext() context: any,
  ) {
    requirePrincipal(principal)
    return kit().serviceFor("consent").execute("grant", input ?? {}, requestContext(context, principal))
  }
  @Query("healthcarePrescriptions", {result: t.any(), scopes: ["healthcare:prescriptions"]})
  async queryPrescriptions(
    @GqlCurrentUser() principal: AuthPrincipal | null,
    @Arg("input", t.optional(t.any())) input: any,
    @GqlContext() context: any,
  ) {
    requirePrincipal(principal)
    return kit().serviceFor("prescriptions").execute("check-interactions", input ?? {}, requestContext(context, principal))
  }
  @Mutation("healthcarePrescriptionsAction", {result: t.any(), scopes: ["healthcare:prescriptions"]})
  async mutatePrescriptions(
    @GqlCurrentUser() principal: AuthPrincipal | null,
    @Arg("input", t.any()) input: any,
    @GqlContext() context: any,
  ) {
    requirePrincipal(principal)
    return kit().serviceFor("prescriptions").execute("create", input ?? {}, requestContext(context, principal))
  }
  @Query("healthcareTeleconsultation", {result: t.any(), scopes: ["healthcare:teleconsultation"]})
  async queryTeleconsultation(
    @GqlCurrentUser() principal: AuthPrincipal | null,
    @Arg("input", t.optional(t.any())) input: any,
    @GqlContext() context: any,
  ) {
    requirePrincipal(principal)
    return kit().serviceFor("teleconsultation").execute("get", input ?? {}, requestContext(context, principal))
  }
  @Mutation("healthcareTeleconsultationAction", {result: t.any(), scopes: ["healthcare:teleconsultation"]})
  async mutateTeleconsultation(
    @GqlCurrentUser() principal: AuthPrincipal | null,
    @Arg("input", t.any()) input: any,
    @GqlContext() context: any,
  ) {
    requirePrincipal(principal)
    return kit().serviceFor("teleconsultation").execute("start", input ?? {}, requestContext(context, principal))
  }
}

export const HEALTHCARE_GRAPHQL_FIELDS = [
  {field: "healthcarePatients", type: "JSON", contract: "healthcare.patients.get", args: ["input"]},
  {field: "healthcarePatientsAction", type: "JSON", contract: "healthcare.patients.create", args: ["input"], mutation: true},
  {field: "healthcarePractitioners", type: "JSON", contract: "healthcare.practitioners.get", args: ["input"]},
  {field: "healthcarePractitionersAction", type: "JSON", contract: "healthcare.practitioners.create", args: ["input"], mutation: true},
  {field: "healthcareAppointments", type: "JSON", contract: "healthcare.appointments.availability", args: ["input"]},
  {field: "healthcareAppointmentsAction", type: "JSON", contract: "healthcare.appointments.book", args: ["input"], mutation: true},
  {field: "healthcareEncounters", type: "JSON", contract: "healthcare.encounters.get", args: ["input"]},
  {field: "healthcareEncountersAction", type: "JSON", contract: "healthcare.encounters.start", args: ["input"], mutation: true},
  {field: "healthcareFhir", type: "JSON", contract: "healthcare.fhir.get", args: ["input"]},
  {field: "healthcareFhirAction", type: "JSON", contract: "healthcare.fhir.generate", args: ["input"], mutation: true},
  {field: "healthcareConsent", type: "JSON", contract: "healthcare.consent.check", args: ["input"]},
  {field: "healthcareConsentAction", type: "JSON", contract: "healthcare.consent.grant", args: ["input"], mutation: true},
  {field: "healthcarePrescriptions", type: "JSON", contract: "healthcare.prescriptions.check-interactions", args: ["input"]},
  {field: "healthcarePrescriptionsAction", type: "JSON", contract: "healthcare.prescriptions.create", args: ["input"], mutation: true},
  {field: "healthcareTeleconsultation", type: "JSON", contract: "healthcare.teleconsultation.get", args: ["input"]},
  {field: "healthcareTeleconsultationAction", type: "JSON", contract: "healthcare.teleconsultation.start", args: ["input"], mutation: true},
] as const
