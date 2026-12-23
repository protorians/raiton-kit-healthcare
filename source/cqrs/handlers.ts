import "reflect-metadata"
import {CommandHandler, QueryHandler} from "raiton/cqrs"
import {Hookable} from "raiton/framework"
import {KitHealthcareRuntime, type KitHealthcareKernel} from "../kernel.ts"
import type {HealthcareContext} from "../types.ts"
import * as C from "./contracts.ts"

function kernel(): KitHealthcareKernel {
  return KitHealthcareRuntime.require()
}

function ctxOf(payload: Record<string, any>): HealthcareContext {
  return {
    actorId: payload.actorId ?? null,
    tenantId: payload.tenantId ?? null,
    correlationId: payload.correlationId ?? payload.requestId ?? null,
    requestId: payload.requestId ?? null,
  }
}

@Hookable()
@CommandHandler(C.PatientsCreateCommand)
export class PatientsCreateCommandHandler {
  async handle(message: any) {
    return kernel().track("patients.create", () =>
      kernel().serviceFor("patients").execute("create", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@QueryHandler(C.PatientsGetQuery)
export class PatientsGetQueryHandler {
  async handle(message: any) {
    return kernel().track("patients.get", () =>
      kernel().serviceFor("patients").execute("get", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@QueryHandler(C.PatientsListQuery)
export class PatientsListQueryHandler {
  async handle(message: any) {
    return kernel().track("patients.list", () =>
      kernel().serviceFor("patients").execute("list", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@CommandHandler(C.PatientsUpdateCommand)
export class PatientsUpdateCommandHandler {
  async handle(message: any) {
    return kernel().track("patients.update", () =>
      kernel().serviceFor("patients").execute("update", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@CommandHandler(C.PatientsEraseCommand)
export class PatientsEraseCommandHandler {
  async handle(message: any) {
    return kernel().track("patients.erase", () =>
      kernel().serviceFor("patients").execute("erase", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@CommandHandler(C.PractitionersCreateCommand)
export class PractitionersCreateCommandHandler {
  async handle(message: any) {
    return kernel().track("practitioners.create", () =>
      kernel().serviceFor("practitioners").execute("create", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@QueryHandler(C.PractitionersGetQuery)
export class PractitionersGetQueryHandler {
  async handle(message: any) {
    return kernel().track("practitioners.get", () =>
      kernel().serviceFor("practitioners").execute("get", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@QueryHandler(C.PractitionersListQuery)
export class PractitionersListQueryHandler {
  async handle(message: any) {
    return kernel().track("practitioners.list", () =>
      kernel().serviceFor("practitioners").execute("list", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@CommandHandler(C.PractitionersUpdateCommand)
export class PractitionersUpdateCommandHandler {
  async handle(message: any) {
    return kernel().track("practitioners.update", () =>
      kernel().serviceFor("practitioners").execute("update", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@QueryHandler(C.AppointmentsAvailabilityQuery)
export class AppointmentsAvailabilityQueryHandler {
  async handle(message: any) {
    return kernel().track("appointments.availability", () =>
      kernel().serviceFor("appointments").execute("availability", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@CommandHandler(C.AppointmentsBookCommand)
export class AppointmentsBookCommandHandler {
  async handle(message: any) {
    return kernel().track("appointments.book", () =>
      kernel().serviceFor("appointments").execute("book", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@CommandHandler(C.AppointmentsConfirmCommand)
export class AppointmentsConfirmCommandHandler {
  async handle(message: any) {
    return kernel().track("appointments.confirm", () =>
      kernel().serviceFor("appointments").execute("confirm", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@CommandHandler(C.AppointmentsRescheduleCommand)
export class AppointmentsRescheduleCommandHandler {
  async handle(message: any) {
    return kernel().track("appointments.reschedule", () =>
      kernel().serviceFor("appointments").execute("reschedule", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@CommandHandler(C.AppointmentsCancelCommand)
export class AppointmentsCancelCommandHandler {
  async handle(message: any) {
    return kernel().track("appointments.cancel", () =>
      kernel().serviceFor("appointments").execute("cancel", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@CommandHandler(C.AppointmentsCompleteCommand)
export class AppointmentsCompleteCommandHandler {
  async handle(message: any) {
    return kernel().track("appointments.complete", () =>
      kernel().serviceFor("appointments").execute("complete", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@QueryHandler(C.AppointmentsGetQuery)
export class AppointmentsGetQueryHandler {
  async handle(message: any) {
    return kernel().track("appointments.get", () =>
      kernel().serviceFor("appointments").execute("get", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@QueryHandler(C.AppointmentsListQuery)
export class AppointmentsListQueryHandler {
  async handle(message: any) {
    return kernel().track("appointments.list", () =>
      kernel().serviceFor("appointments").execute("list", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@CommandHandler(C.EncountersStartCommand)
export class EncountersStartCommandHandler {
  async handle(message: any) {
    return kernel().track("encounters.start", () =>
      kernel().serviceFor("encounters").execute("start", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@CommandHandler(C.EncountersUpdateCommand)
export class EncountersUpdateCommandHandler {
  async handle(message: any) {
    return kernel().track("encounters.update", () =>
      kernel().serviceFor("encounters").execute("update", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@CommandHandler(C.EncountersSignCommand)
export class EncountersSignCommandHandler {
  async handle(message: any) {
    return kernel().track("encounters.sign", () =>
      kernel().serviceFor("encounters").execute("sign", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@CommandHandler(C.EncountersAmendCommand)
export class EncountersAmendCommandHandler {
  async handle(message: any) {
    return kernel().track("encounters.amend", () =>
      kernel().serviceFor("encounters").execute("amend", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@QueryHandler(C.EncountersGetQuery)
export class EncountersGetQueryHandler {
  async handle(message: any) {
    return kernel().track("encounters.get", () =>
      kernel().serviceFor("encounters").execute("get", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@CommandHandler(C.FhirGenerateCommand)
export class FhirGenerateCommandHandler {
  async handle(message: any) {
    return kernel().track("fhir.generate", () =>
      kernel().serviceFor("fhir").execute("generate", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@CommandHandler(C.FhirValidateCommand)
export class FhirValidateCommandHandler {
  async handle(message: any) {
    return kernel().track("fhir.validate", () =>
      kernel().serviceFor("fhir").execute("validate", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@CommandHandler(C.FhirStoreCommand)
export class FhirStoreCommandHandler {
  async handle(message: any) {
    return kernel().track("fhir.store", () =>
      kernel().serviceFor("fhir").execute("store", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@QueryHandler(C.FhirGetQuery)
export class FhirGetQueryHandler {
  async handle(message: any) {
    return kernel().track("fhir.get", () =>
      kernel().serviceFor("fhir").execute("get", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@QueryHandler(C.FhirListQuery)
export class FhirListQueryHandler {
  async handle(message: any) {
    return kernel().track("fhir.list", () =>
      kernel().serviceFor("fhir").execute("list", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@CommandHandler(C.FhirBundleCommand)
export class FhirBundleCommandHandler {
  async handle(message: any) {
    return kernel().track("fhir.bundle", () =>
      kernel().serviceFor("fhir").execute("bundle", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@CommandHandler(C.ConsentGrantCommand)
export class ConsentGrantCommandHandler {
  async handle(message: any) {
    return kernel().track("consent.grant", () =>
      kernel().serviceFor("consent").execute("grant", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@CommandHandler(C.ConsentWithdrawCommand)
export class ConsentWithdrawCommandHandler {
  async handle(message: any) {
    return kernel().track("consent.withdraw", () =>
      kernel().serviceFor("consent").execute("withdraw", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@QueryHandler(C.ConsentCheckQuery)
export class ConsentCheckQueryHandler {
  async handle(message: any) {
    return kernel().track("consent.check", () =>
      kernel().serviceFor("consent").execute("check", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@QueryHandler(C.ConsentListQuery)
export class ConsentListQueryHandler {
  async handle(message: any) {
    return kernel().track("consent.list", () =>
      kernel().serviceFor("consent").execute("list", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@CommandHandler(C.PrescriptionsCreateCommand)
export class PrescriptionsCreateCommandHandler {
  async handle(message: any) {
    return kernel().track("prescriptions.create", () =>
      kernel().serviceFor("prescriptions").execute("create", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@QueryHandler(C.PrescriptionsCheckInteractionsQuery)
export class PrescriptionsCheckInteractionsQueryHandler {
  async handle(message: any) {
    return kernel().track("prescriptions.check-interactions", () =>
      kernel().serviceFor("prescriptions").execute("check-interactions", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@CommandHandler(C.PrescriptionsDispenseCommand)
export class PrescriptionsDispenseCommandHandler {
  async handle(message: any) {
    return kernel().track("prescriptions.dispense", () =>
      kernel().serviceFor("prescriptions").execute("dispense", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@CommandHandler(C.PrescriptionsCancelCommand)
export class PrescriptionsCancelCommandHandler {
  async handle(message: any) {
    return kernel().track("prescriptions.cancel", () =>
      kernel().serviceFor("prescriptions").execute("cancel", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@QueryHandler(C.PrescriptionsListQuery)
export class PrescriptionsListQueryHandler {
  async handle(message: any) {
    return kernel().track("prescriptions.list", () =>
      kernel().serviceFor("prescriptions").execute("list", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@CommandHandler(C.TeleconsultationStartCommand)
export class TeleconsultationStartCommandHandler {
  async handle(message: any) {
    return kernel().track("teleconsultation.start", () =>
      kernel().serviceFor("teleconsultation").execute("start", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@CommandHandler(C.TeleconsultationJoinCommand)
export class TeleconsultationJoinCommandHandler {
  async handle(message: any) {
    return kernel().track("teleconsultation.join", () =>
      kernel().serviceFor("teleconsultation").execute("join", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@CommandHandler(C.TeleconsultationFallbackCommand)
export class TeleconsultationFallbackCommandHandler {
  async handle(message: any) {
    return kernel().track("teleconsultation.fallback", () =>
      kernel().serviceFor("teleconsultation").execute("fallback", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@CommandHandler(C.TeleconsultationEndCommand)
export class TeleconsultationEndCommandHandler {
  async handle(message: any) {
    return kernel().track("teleconsultation.end", () =>
      kernel().serviceFor("teleconsultation").execute("end", message.payload, ctxOf(message.payload)))
  }
}
@Hookable()
@QueryHandler(C.TeleconsultationGetQuery)
export class TeleconsultationGetQueryHandler {
  async handle(message: any) {
    return kernel().track("teleconsultation.get", () =>
      kernel().serviceFor("teleconsultation").execute("get", message.payload, ctxOf(message.payload)))
  }
}
