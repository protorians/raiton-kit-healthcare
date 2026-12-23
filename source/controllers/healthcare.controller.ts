import "reflect-metadata"
import {Authenticate, CurrentUser, Public, Scopes} from "raiton/auth"
import {Body, Controllable, Get, HealthCheck, Hookable, Post, Req} from "raiton/framework"
import {Input, Output} from "raiton/contracts"
import type {AuthPrincipal} from "raiton/types"
import {KitHealthcareRuntime} from "../kernel.ts"
import {kitHealthcareHealth} from "../plugin.ts"
import {HEALTHCARE_ERRORS, HealthcareError, isHealthcareError} from "../errors.ts"
import type {HealthcareContext} from "../types.ts"
import {
  HealthOutput,
  View,
  AppointmentsAvailabilityQueryBody,
  AppointmentsAvailabilityQueryQuery,
  AppointmentsBookCommandBody,
  AppointmentsCancelCommandBody,
  AppointmentsCompleteCommandBody,
  AppointmentsConfirmCommandBody,
  AppointmentsGetQueryBody,
  AppointmentsGetQueryQuery,
  AppointmentsListQueryBody,
  AppointmentsListQueryQuery,
  AppointmentsRescheduleCommandBody,
  ConsentCheckQueryBody,
  ConsentCheckQueryQuery,
  ConsentGrantCommandBody,
  ConsentListQueryBody,
  ConsentListQueryQuery,
  ConsentWithdrawCommandBody,
  EncountersAmendCommandBody,
  EncountersGetQueryBody,
  EncountersGetQueryQuery,
  EncountersSignCommandBody,
  EncountersStartCommandBody,
  EncountersUpdateCommandBody,
  FhirBundleCommandBody,
  FhirGenerateCommandBody,
  FhirGetQueryBody,
  FhirGetQueryQuery,
  FhirListQueryBody,
  FhirListQueryQuery,
  FhirStoreCommandBody,
  FhirValidateCommandBody,
  PatientsCreateCommandBody,
  PatientsEraseCommandBody,
  PatientsGetQueryBody,
  PatientsGetQueryQuery,
  PatientsListQueryBody,
  PatientsListQueryQuery,
  PatientsUpdateCommandBody,
  PractitionersCreateCommandBody,
  PractitionersGetQueryBody,
  PractitionersGetQueryQuery,
  PractitionersListQueryBody,
  PractitionersListQueryQuery,
  PractitionersUpdateCommandBody,
  PrescriptionsCancelCommandBody,
  PrescriptionsCheckInteractionsQueryBody,
  PrescriptionsCheckInteractionsQueryQuery,
  PrescriptionsCreateCommandBody,
  PrescriptionsDispenseCommandBody,
  PrescriptionsListQueryBody,
  PrescriptionsListQueryQuery,
  TeleconsultationEndCommandBody,
  TeleconsultationFallbackCommandBody,
  TeleconsultationGetQueryBody,
  TeleconsultationGetQueryQuery,
  TeleconsultationJoinCommandBody,
  TeleconsultationStartCommandBody,
} from "../http/contracts.ts"

function kit() {
  return KitHealthcareRuntime.require()
}

export async function run<T>(work: () => Promise<T> | T): Promise<T | Record<string, unknown>> {
  try {
    return await work()
  } catch (error) {
    if (isHealthcareError(error)) {
      return {
        error: true,
        code: error.code,
        status: error.status,
        statusCode: error.status,
        message: error.message,
        ...(error.details ? {details: error.details} : {}),
        docsUrl: error.docsUrl,
      }
    }
    throw error
  }
}

function header(req: any, name: string): string | undefined {
  const headers = req?.headers
  if (!headers) return undefined
  if (typeof headers.get === "function") return headers.get(name) ?? undefined
  return headers[name] ?? headers[name.toLowerCase()] ?? undefined
}

export function requestContext(req: any, principal: AuthPrincipal | null = null): HealthcareContext {
  const tenantHeader = header(req, "x-tenant-id") ?? header(req, "x-organization-id")
  const principalTenant = (principal?.attributes as any)?.tenantId ?? (principal?.attributes as any)?.organizationId ?? null
  return {
    actorId: principal?.id ?? null,
    tenantId: tenantHeader ?? principalTenant ?? null,
    correlationId: req?.state?.requestId ?? header(req, "x-correlation-id") ?? null,
    requestId: req?.state?.requestId ?? null,
    ip: req?.ip ?? header(req, "x-forwarded-for") ?? null,
  }
}

function principalOrFail(principal: AuthPrincipal | null): AuthPrincipal {
  if (!principal) {
    throw Object.assign(new HealthcareError(HEALTHCARE_ERRORS.PERMISSION_DENIED, {reason: "unauthenticated"}), {status: 401})
  }
  return principal
}

@Hookable()
@Controllable("/healthcare")
export class KitHealthcareController {
  @Get("/health")
  @Public()
  @HealthCheck({summary: "Santé de @raiton/kit-healthcare"})
  @Output(HealthOutput)
  health() {
    return run(() => kitHealthcareHealth())
  }

  @Post("/patients/create")
  @Authenticate("jwt")
  @Scopes("healthcare:patients")
  @Input(PatientsCreateCommandBody)
  @Output(View)
  patientsCreate(@CurrentUser() principal: AuthPrincipal | null, @Body() body: any, @Req() req: any) {
    principalOrFail(principal)
    return run(() => kit().serviceFor("patients").execute("create", body ?? {}, requestContext(req, principal)))
  }
  @Get("/patients/get")
  @Authenticate("jwt")
  @Scopes("healthcare:patients")
  @Input({query: PatientsGetQueryQuery})
  @Output(View)
  patientsGet(@CurrentUser() principal: AuthPrincipal | null, @Req() req: any) {
    principalOrFail(principal)
    const q = req?.query ?? {}
    return run(() => kit().serviceFor("patients").execute("get", q, requestContext(req, principal)))
  }
  @Get("/patients/list")
  @Authenticate("jwt")
  @Scopes("healthcare:patients")
  @Input({query: PatientsListQueryQuery})
  @Output(View)
  patientsList(@CurrentUser() principal: AuthPrincipal | null, @Req() req: any) {
    principalOrFail(principal)
    const q = req?.query ?? {}
    return run(() => kit().serviceFor("patients").execute("list", q, requestContext(req, principal)))
  }
  @Post("/patients/update")
  @Authenticate("jwt")
  @Scopes("healthcare:patients")
  @Input(PatientsUpdateCommandBody)
  @Output(View)
  patientsUpdate(@CurrentUser() principal: AuthPrincipal | null, @Body() body: any, @Req() req: any) {
    principalOrFail(principal)
    return run(() => kit().serviceFor("patients").execute("update", body ?? {}, requestContext(req, principal)))
  }
  @Post("/patients/erase")
  @Authenticate("jwt")
  @Scopes("healthcare:patients")
  @Input(PatientsEraseCommandBody)
  @Output(View)
  patientsErase(@CurrentUser() principal: AuthPrincipal | null, @Body() body: any, @Req() req: any) {
    principalOrFail(principal)
    return run(() => kit().serviceFor("patients").execute("erase", body ?? {}, requestContext(req, principal)))
  }
  @Post("/practitioners/create")
  @Authenticate("jwt")
  @Scopes("healthcare:practitioners")
  @Input(PractitionersCreateCommandBody)
  @Output(View)
  practitionersCreate(@CurrentUser() principal: AuthPrincipal | null, @Body() body: any, @Req() req: any) {
    principalOrFail(principal)
    return run(() => kit().serviceFor("practitioners").execute("create", body ?? {}, requestContext(req, principal)))
  }
  @Get("/practitioners/get")
  @Authenticate("jwt")
  @Scopes("healthcare:practitioners")
  @Input({query: PractitionersGetQueryQuery})
  @Output(View)
  practitionersGet(@CurrentUser() principal: AuthPrincipal | null, @Req() req: any) {
    principalOrFail(principal)
    const q = req?.query ?? {}
    return run(() => kit().serviceFor("practitioners").execute("get", q, requestContext(req, principal)))
  }
  @Get("/practitioners/list")
  @Authenticate("jwt")
  @Scopes("healthcare:practitioners")
  @Input({query: PractitionersListQueryQuery})
  @Output(View)
  practitionersList(@CurrentUser() principal: AuthPrincipal | null, @Req() req: any) {
    principalOrFail(principal)
    const q = req?.query ?? {}
    return run(() => kit().serviceFor("practitioners").execute("list", q, requestContext(req, principal)))
  }
  @Post("/practitioners/update")
  @Authenticate("jwt")
  @Scopes("healthcare:practitioners")
  @Input(PractitionersUpdateCommandBody)
  @Output(View)
  practitionersUpdate(@CurrentUser() principal: AuthPrincipal | null, @Body() body: any, @Req() req: any) {
    principalOrFail(principal)
    return run(() => kit().serviceFor("practitioners").execute("update", body ?? {}, requestContext(req, principal)))
  }
  @Get("/appointments/availability")
  @Authenticate("jwt")
  @Scopes("healthcare:appointments")
  @Input({query: AppointmentsAvailabilityQueryQuery})
  @Output(View)
  appointmentsAvailability(@CurrentUser() principal: AuthPrincipal | null, @Req() req: any) {
    principalOrFail(principal)
    const q = req?.query ?? {}
    return run(() => kit().serviceFor("appointments").execute("availability", q, requestContext(req, principal)))
  }
  @Post("/appointments/book")
  @Authenticate("jwt")
  @Scopes("healthcare:appointments")
  @Input(AppointmentsBookCommandBody)
  @Output(View)
  appointmentsBook(@CurrentUser() principal: AuthPrincipal | null, @Body() body: any, @Req() req: any) {
    principalOrFail(principal)
    return run(() => kit().serviceFor("appointments").execute("book", body ?? {}, requestContext(req, principal)))
  }
  @Post("/appointments/confirm")
  @Authenticate("jwt")
  @Scopes("healthcare:appointments")
  @Input(AppointmentsConfirmCommandBody)
  @Output(View)
  appointmentsConfirm(@CurrentUser() principal: AuthPrincipal | null, @Body() body: any, @Req() req: any) {
    principalOrFail(principal)
    return run(() => kit().serviceFor("appointments").execute("confirm", body ?? {}, requestContext(req, principal)))
  }
  @Post("/appointments/reschedule")
  @Authenticate("jwt")
  @Scopes("healthcare:appointments")
  @Input(AppointmentsRescheduleCommandBody)
  @Output(View)
  appointmentsReschedule(@CurrentUser() principal: AuthPrincipal | null, @Body() body: any, @Req() req: any) {
    principalOrFail(principal)
    return run(() => kit().serviceFor("appointments").execute("reschedule", body ?? {}, requestContext(req, principal)))
  }
  @Post("/appointments/cancel")
  @Authenticate("jwt")
  @Scopes("healthcare:appointments")
  @Input(AppointmentsCancelCommandBody)
  @Output(View)
  appointmentsCancel(@CurrentUser() principal: AuthPrincipal | null, @Body() body: any, @Req() req: any) {
    principalOrFail(principal)
    return run(() => kit().serviceFor("appointments").execute("cancel", body ?? {}, requestContext(req, principal)))
  }
  @Post("/appointments/complete")
  @Authenticate("jwt")
  @Scopes("healthcare:appointments")
  @Input(AppointmentsCompleteCommandBody)
  @Output(View)
  appointmentsComplete(@CurrentUser() principal: AuthPrincipal | null, @Body() body: any, @Req() req: any) {
    principalOrFail(principal)
    return run(() => kit().serviceFor("appointments").execute("complete", body ?? {}, requestContext(req, principal)))
  }
  @Get("/appointments/get")
  @Authenticate("jwt")
  @Scopes("healthcare:appointments")
  @Input({query: AppointmentsGetQueryQuery})
  @Output(View)
  appointmentsGet(@CurrentUser() principal: AuthPrincipal | null, @Req() req: any) {
    principalOrFail(principal)
    const q = req?.query ?? {}
    return run(() => kit().serviceFor("appointments").execute("get", q, requestContext(req, principal)))
  }
  @Get("/appointments/list")
  @Authenticate("jwt")
  @Scopes("healthcare:appointments")
  @Input({query: AppointmentsListQueryQuery})
  @Output(View)
  appointmentsList(@CurrentUser() principal: AuthPrincipal | null, @Req() req: any) {
    principalOrFail(principal)
    const q = req?.query ?? {}
    return run(() => kit().serviceFor("appointments").execute("list", q, requestContext(req, principal)))
  }
  @Post("/encounters/start")
  @Authenticate("jwt")
  @Scopes("healthcare:encounters")
  @Input(EncountersStartCommandBody)
  @Output(View)
  encountersStart(@CurrentUser() principal: AuthPrincipal | null, @Body() body: any, @Req() req: any) {
    principalOrFail(principal)
    return run(() => kit().serviceFor("encounters").execute("start", body ?? {}, requestContext(req, principal)))
  }
  @Post("/encounters/update")
  @Authenticate("jwt")
  @Scopes("healthcare:encounters")
  @Input(EncountersUpdateCommandBody)
  @Output(View)
  encountersUpdate(@CurrentUser() principal: AuthPrincipal | null, @Body() body: any, @Req() req: any) {
    principalOrFail(principal)
    return run(() => kit().serviceFor("encounters").execute("update", body ?? {}, requestContext(req, principal)))
  }
  @Post("/encounters/sign")
  @Authenticate("jwt")
  @Scopes("healthcare:encounters")
  @Input(EncountersSignCommandBody)
  @Output(View)
  encountersSign(@CurrentUser() principal: AuthPrincipal | null, @Body() body: any, @Req() req: any) {
    principalOrFail(principal)
    return run(() => kit().serviceFor("encounters").execute("sign", body ?? {}, requestContext(req, principal)))
  }
  @Post("/encounters/amend")
  @Authenticate("jwt")
  @Scopes("healthcare:encounters")
  @Input(EncountersAmendCommandBody)
  @Output(View)
  encountersAmend(@CurrentUser() principal: AuthPrincipal | null, @Body() body: any, @Req() req: any) {
    principalOrFail(principal)
    return run(() => kit().serviceFor("encounters").execute("amend", body ?? {}, requestContext(req, principal)))
  }
  @Get("/encounters/get")
  @Authenticate("jwt")
  @Scopes("healthcare:encounters")
  @Input({query: EncountersGetQueryQuery})
  @Output(View)
  encountersGet(@CurrentUser() principal: AuthPrincipal | null, @Req() req: any) {
    principalOrFail(principal)
    const q = req?.query ?? {}
    return run(() => kit().serviceFor("encounters").execute("get", q, requestContext(req, principal)))
  }
  @Post("/fhir/generate")
  @Authenticate("jwt")
  @Scopes("healthcare:fhir")
  @Input(FhirGenerateCommandBody)
  @Output(View)
  fhirGenerate(@CurrentUser() principal: AuthPrincipal | null, @Body() body: any, @Req() req: any) {
    principalOrFail(principal)
    return run(() => kit().serviceFor("fhir").execute("generate", body ?? {}, requestContext(req, principal)))
  }
  @Post("/fhir/validate")
  @Authenticate("jwt")
  @Scopes("healthcare:fhir")
  @Input(FhirValidateCommandBody)
  @Output(View)
  fhirValidate(@CurrentUser() principal: AuthPrincipal | null, @Body() body: any, @Req() req: any) {
    principalOrFail(principal)
    return run(() => kit().serviceFor("fhir").execute("validate", body ?? {}, requestContext(req, principal)))
  }
  @Post("/fhir/store")
  @Authenticate("jwt")
  @Scopes("healthcare:fhir")
  @Input(FhirStoreCommandBody)
  @Output(View)
  fhirStore(@CurrentUser() principal: AuthPrincipal | null, @Body() body: any, @Req() req: any) {
    principalOrFail(principal)
    return run(() => kit().serviceFor("fhir").execute("store", body ?? {}, requestContext(req, principal)))
  }
  @Get("/fhir/get")
  @Authenticate("jwt")
  @Scopes("healthcare:fhir")
  @Input({query: FhirGetQueryQuery})
  @Output(View)
  fhirGet(@CurrentUser() principal: AuthPrincipal | null, @Req() req: any) {
    principalOrFail(principal)
    const q = req?.query ?? {}
    return run(() => kit().serviceFor("fhir").execute("get", q, requestContext(req, principal)))
  }
  @Get("/fhir/list")
  @Authenticate("jwt")
  @Scopes("healthcare:fhir")
  @Input({query: FhirListQueryQuery})
  @Output(View)
  fhirList(@CurrentUser() principal: AuthPrincipal | null, @Req() req: any) {
    principalOrFail(principal)
    const q = req?.query ?? {}
    return run(() => kit().serviceFor("fhir").execute("list", q, requestContext(req, principal)))
  }
  @Post("/fhir/bundle")
  @Authenticate("jwt")
  @Scopes("healthcare:fhir")
  @Input(FhirBundleCommandBody)
  @Output(View)
  fhirBundle(@CurrentUser() principal: AuthPrincipal | null, @Body() body: any, @Req() req: any) {
    principalOrFail(principal)
    return run(() => kit().serviceFor("fhir").execute("bundle", body ?? {}, requestContext(req, principal)))
  }
  @Post("/consent/grant")
  @Authenticate("jwt")
  @Scopes("healthcare:consent")
  @Input(ConsentGrantCommandBody)
  @Output(View)
  consentGrant(@CurrentUser() principal: AuthPrincipal | null, @Body() body: any, @Req() req: any) {
    principalOrFail(principal)
    return run(() => kit().serviceFor("consent").execute("grant", body ?? {}, requestContext(req, principal)))
  }
  @Post("/consent/withdraw")
  @Authenticate("jwt")
  @Scopes("healthcare:consent")
  @Input(ConsentWithdrawCommandBody)
  @Output(View)
  consentWithdraw(@CurrentUser() principal: AuthPrincipal | null, @Body() body: any, @Req() req: any) {
    principalOrFail(principal)
    return run(() => kit().serviceFor("consent").execute("withdraw", body ?? {}, requestContext(req, principal)))
  }
  @Get("/consent/check")
  @Authenticate("jwt")
  @Scopes("healthcare:consent")
  @Input({query: ConsentCheckQueryQuery})
  @Output(View)
  consentCheck(@CurrentUser() principal: AuthPrincipal | null, @Req() req: any) {
    principalOrFail(principal)
    const q = req?.query ?? {}
    return run(() => kit().serviceFor("consent").execute("check", q, requestContext(req, principal)))
  }
  @Get("/consent/list")
  @Authenticate("jwt")
  @Scopes("healthcare:consent")
  @Input({query: ConsentListQueryQuery})
  @Output(View)
  consentList(@CurrentUser() principal: AuthPrincipal | null, @Req() req: any) {
    principalOrFail(principal)
    const q = req?.query ?? {}
    return run(() => kit().serviceFor("consent").execute("list", q, requestContext(req, principal)))
  }
  @Post("/prescriptions/create")
  @Authenticate("jwt")
  @Scopes("healthcare:prescriptions")
  @Input(PrescriptionsCreateCommandBody)
  @Output(View)
  prescriptionsCreate(@CurrentUser() principal: AuthPrincipal | null, @Body() body: any, @Req() req: any) {
    principalOrFail(principal)
    return run(() => kit().serviceFor("prescriptions").execute("create", body ?? {}, requestContext(req, principal)))
  }
  @Get("/prescriptions/check-interactions")
  @Authenticate("jwt")
  @Scopes("healthcare:prescriptions")
  @Input({query: PrescriptionsCheckInteractionsQueryQuery})
  @Output(View)
  prescriptionsCheckInteractions(@CurrentUser() principal: AuthPrincipal | null, @Req() req: any) {
    principalOrFail(principal)
    const q = req?.query ?? {}
    return run(() => kit().serviceFor("prescriptions").execute("check-interactions", q, requestContext(req, principal)))
  }
  @Post("/prescriptions/dispense")
  @Authenticate("jwt")
  @Scopes("healthcare:prescriptions")
  @Input(PrescriptionsDispenseCommandBody)
  @Output(View)
  prescriptionsDispense(@CurrentUser() principal: AuthPrincipal | null, @Body() body: any, @Req() req: any) {
    principalOrFail(principal)
    return run(() => kit().serviceFor("prescriptions").execute("dispense", body ?? {}, requestContext(req, principal)))
  }
  @Post("/prescriptions/cancel")
  @Authenticate("jwt")
  @Scopes("healthcare:prescriptions")
  @Input(PrescriptionsCancelCommandBody)
  @Output(View)
  prescriptionsCancel(@CurrentUser() principal: AuthPrincipal | null, @Body() body: any, @Req() req: any) {
    principalOrFail(principal)
    return run(() => kit().serviceFor("prescriptions").execute("cancel", body ?? {}, requestContext(req, principal)))
  }
  @Get("/prescriptions/list")
  @Authenticate("jwt")
  @Scopes("healthcare:prescriptions")
  @Input({query: PrescriptionsListQueryQuery})
  @Output(View)
  prescriptionsList(@CurrentUser() principal: AuthPrincipal | null, @Req() req: any) {
    principalOrFail(principal)
    const q = req?.query ?? {}
    return run(() => kit().serviceFor("prescriptions").execute("list", q, requestContext(req, principal)))
  }
  @Post("/teleconsultation/start")
  @Authenticate("jwt")
  @Scopes("healthcare:teleconsultation")
  @Input(TeleconsultationStartCommandBody)
  @Output(View)
  teleconsultationStart(@CurrentUser() principal: AuthPrincipal | null, @Body() body: any, @Req() req: any) {
    principalOrFail(principal)
    return run(() => kit().serviceFor("teleconsultation").execute("start", body ?? {}, requestContext(req, principal)))
  }
  @Post("/teleconsultation/join")
  @Authenticate("jwt")
  @Scopes("healthcare:teleconsultation")
  @Input(TeleconsultationJoinCommandBody)
  @Output(View)
  teleconsultationJoin(@CurrentUser() principal: AuthPrincipal | null, @Body() body: any, @Req() req: any) {
    principalOrFail(principal)
    return run(() => kit().serviceFor("teleconsultation").execute("join", body ?? {}, requestContext(req, principal)))
  }
  @Post("/teleconsultation/fallback")
  @Authenticate("jwt")
  @Scopes("healthcare:teleconsultation")
  @Input(TeleconsultationFallbackCommandBody)
  @Output(View)
  teleconsultationFallback(@CurrentUser() principal: AuthPrincipal | null, @Body() body: any, @Req() req: any) {
    principalOrFail(principal)
    return run(() => kit().serviceFor("teleconsultation").execute("fallback", body ?? {}, requestContext(req, principal)))
  }
  @Post("/teleconsultation/end")
  @Authenticate("jwt")
  @Scopes("healthcare:teleconsultation")
  @Input(TeleconsultationEndCommandBody)
  @Output(View)
  teleconsultationEnd(@CurrentUser() principal: AuthPrincipal | null, @Body() body: any, @Req() req: any) {
    principalOrFail(principal)
    return run(() => kit().serviceFor("teleconsultation").execute("end", body ?? {}, requestContext(req, principal)))
  }
  @Get("/teleconsultation/get")
  @Authenticate("jwt")
  @Scopes("healthcare:teleconsultation")
  @Input({query: TeleconsultationGetQueryQuery})
  @Output(View)
  teleconsultationGet(@CurrentUser() principal: AuthPrincipal | null, @Req() req: any) {
    principalOrFail(principal)
    const q = req?.query ?? {}
    return run(() => kit().serviceFor("teleconsultation").execute("get", q, requestContext(req, principal)))
  }
}
