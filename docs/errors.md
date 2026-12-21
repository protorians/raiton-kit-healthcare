**English** | [Français](./errors.fr.md)

# Error catalogue — @raiton/kit-healthcare

Every public error exposes a stable `HEALTHCARE_*` code, a French default message, an HTTP status and a documentation anchor. Codes never reveal whether a record or tenant exists.

| Code | Status | Meaning | Remediation |
|---|---|---|---|
| `HEALTHCARE_CONFIG_INVALID` | 500 | Configuration is invalid. | Fix the reported fields; run `raiton kit-healthcare doctor`. |
| `HEALTHCARE_CONTRACT_INCOMPATIBLE` | 500 | Configuration or contract version is incompatible with this runtime. | Follow the migration guide and align `configVersion`. |
| `HEALTHCARE_CAPABILITY_UNKNOWN` | 500 | Unknown capability. | Use an id, 3-digit code or alias from `CAPABILITIES`. |
| `HEALTHCARE_CAPABILITY_DEPENDENCY` | 500 | A capability dependency is missing. | Enable the required capability; dependencies are fail-closed. |
| `HEALTHCARE_CAPABILITY_DISABLED` | 403 | Capability is disabled. | Enable it in configuration or via `raiton kit-healthcare init`. |
| `HEALTHCARE_SECRET_MISSING` | 500 | A required secret is absent. | Define `HEALTHCARE_SIGNING_KEY` and `HEALTHCARE_ENCRYPTION_KEY`, or inject secrets. |
| `HEALTHCARE_ADAPTER_MISSING` | 500 | No persistence adapter or kernel is configured. | Provide the memory adapter, a generated adapter, or mount the plugin. |
| `HEALTHCARE_ADAPTER_INCOMPLETE` | 500 | Adapter is incomplete or lacks a capability. | Implement the missing operations named in details; regenerate the adapter. |
| `HEALTHCARE_TENANT_REQUIRED` | 403 | A tenant is required for this operation. | Resolve the tenant server-side in multi-tenant mode. |
| `HEALTHCARE_TENANT_FORBIDDEN` | 403 | Tenant is missing or access is refused. | Resolve the tenant server-side in multi-tenant mode. |
| `HEALTHCARE_PERMISSION_DENIED` | 403 | Actor lacks permission for this action or resource. | Authenticate and use an authorized role or scope. |
| `HEALTHCARE_VALIDATION_FAILED` | 422 | Request is invalid. | Fix the reported field. |
| `HEALTHCARE_IDEMPOTENCY_CONFLICT` | 409 | Operation was already processed with different content. | Reuse the original key or result. |
| `HEALTHCARE_NOT_IMPLEMENTED` | 501 | Operation is not implemented. | Use a supported action or upgrade the package. |
| `HEALTHCARE_PATIENT_NOT_FOUND` | 404 | Patient not found (or outside the effective scope). | Check the identifier and effective tenant scope. |
| `HEALTHCARE_PATIENT_CONFLICT` | 409 | Patient already exists or conflicts with an existing record. | Use a distinct identifier or update the existing record. |
| `HEALTHCARE_PATIENT_INVALID` | 422 | Patient is invalid. | Fix the reported fields. |
| `HEALTHCARE_PATIENT_HAS_ACTIVE_CARE` | 409 | Patient has active care and cannot be erased. | Close or cancel active appointments/encounters first. |
| `HEALTHCARE_PRACTITIONER_NOT_FOUND` | 404 | Practitioner not found (or outside the effective scope). | Check the identifier and effective tenant scope. |
| `HEALTHCARE_PRACTITIONER_CONFLICT` | 409 | Practitioner already exists or conflicts with an existing record. | Use a distinct identifier or update the existing record. |
| `HEALTHCARE_PRACTITIONER_INACTIVE` | 409 | Practitioner is inactive. | Use an active practitioner. |
| `HEALTHCARE_APPOINTMENT_NOT_FOUND` | 404 | Appointment not found (or outside the effective scope). | Check the identifier and effective tenant scope. |
| `HEALTHCARE_APPOINTMENT_CONFLICT` | 409 | Appointment already exists or conflicts with an existing record. | Use a distinct identifier or update the existing record. |
| `HEALTHCARE_APPOINTMENT_INVALID_STATE` | 409 | This appointment transition is not allowed in the current state. | Check the appointment status before retrying. |
| `HEALTHCARE_APPOINTMENT_IN_PAST` | 422 | Appointment is in the past. | Use a future date. |
| `HEALTHCARE_ENCOUNTER_NOT_FOUND` | 404 | Encounter not found (or outside the effective scope). | Check the identifier and effective tenant scope. |
| `HEALTHCARE_ENCOUNTER_INVALID_STATE` | 409 | Operation is not allowed in the current state of encounter. | Check the current status before retrying. |
| `HEALTHCARE_ENCOUNTER_SIGNED` | 409 | Signed encounters are immutable. | Create an amendment instead of editing the signed encounter. |
| `HEALTHCARE_FHIR_NOT_FOUND` | 404 | FHIR not found (or outside the effective scope). | Check the identifier and effective tenant scope. |
| `HEALTHCARE_FHIR_INVALID` | 422 | FHIR is invalid. | Fix the reported fields. |
| `HEALTHCARE_CONSENT_REQUIRED` | 403 | Valid consent is required for this operation. | Collect and record explicit consent first. |
| `HEALTHCARE_CONSENT_NOT_FOUND` | 404 | Consent not found (or outside the effective scope). | Check the identifier and effective tenant scope. |
| `HEALTHCARE_CONSENT_WITHDRAWN` | 403 | Consent was withdrawn. | Collect new consent before proceeding. |
| `HEALTHCARE_PRESCRIPTION_NOT_FOUND` | 404 | Prescription not found (or outside the effective scope). | Check the identifier and effective tenant scope. |
| `HEALTHCARE_PRESCRIPTION_INVALID` | 422 | Prescription is invalid. | Fix the reported fields. |
| `HEALTHCARE_PRESCRIPTION_INTERACTION` | 409 | Prescription has a contraindicated interaction or allergy. | Review allergies/interactions and adjust the prescription. |
| `HEALTHCARE_PRESCRIPTION_INVALID_STATE` | 409 | This prescription transition is not allowed in the current state. | Check the prescription status before retrying. |
| `HEALTHCARE_TELECONSULTATION_NOT_FOUND` | 404 | Teleconsultation not found (or outside the effective scope). | Check the identifier and effective tenant scope. |
| `HEALTHCARE_TELECONSULTATION_INVALID_STATE` | 409 | This teleconsultation transition is not allowed in the current state. | Check the session status before retrying. |
| `HEALTHCARE_TELECONSULTATION_TOKEN_INVALID` | 403 | Teleconsultation session token is invalid or expired. | Create a new session token. |
| `HEALTHCARE_PHI_REDACTION_REQUIRED` | 422 | Protected health information must be redacted before this operation. | Redact or anonymize PHI fields first. |
