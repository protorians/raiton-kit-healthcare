**English** | [Français](./README.fr.md)

# @raiton/kit-healthcare — Healthcare kit

> Patients, practitioners, appointments, encounters, FHIR, consent, e-prescriptions and teleconsultation.

**Family**: Domain Kits  
**Target framework**: Raiton `6.23.2-beta.51`  
**Package version**: `0.1.0-beta.2`

## Quick start

```bash
bun add @raiton/kit-healthcare
bunx raiton kit-healthcare init --capabilities patients,practitioners,appointments,encounters,fhir,consent,prescriptions,teleconsultation --orm drizzle
export HEALTHCARE_SIGNING_KEY="change-me"
export HEALTHCARE_ENCRYPTION_KEY="change-me"
bunx raiton kit-healthcare doctor --json
```

```ts
import {
  KitHealthcareRuntime,
  MemoryKitHealthcareAdapter,
  createKitHealthcareKernel,
} from "@raiton/kit-healthcare"

const kernel = createKitHealthcareKernel(
  {capabilities: ["patients", "practitioners", "appointments", "encounters", "consent"]},
  {adapter: new MemoryKitHealthcareAdapter()},
)
KitHealthcareRuntime.use(kernel)

const clinician = {actorId: "clinician-1"}
const patient = await kernel.patients.create({
  firstName: "Ada", lastName: "Lovelace", dateOfBirth: "1985-05-10", email: "ada@example.test",
}, clinician)
const practitioner = await kernel.practitioners.create({
  fullName: "Dr House", specialties: ["diagnostics"], licenseNumber: "LIC-001",
}, clinician)
const appointment = await kernel.appointments.book({
  patientId: patient.id, practitionerId: practitioner.id,
  startsAt: "2026-01-02T10:00:00.000Z", reason: "Checkup",
}, clinician)
await kernel.appointments.confirm(appointment.id, clinician)
const encounter = await kernel.encounters.start({appointmentId: appointment.id}, clinician)
await kernel.encounters.update({encounterId: encounter.id, notes: "Initial notes", summary: "Stable"}, clinician)
const signed = await kernel.encounters.sign(encounter.id, clinician)
```

## Artifact Bridge

The Kit is consumed through the Raiton **Artifact Bridge**, the default integration path. Its `package.json` declares:

```json
"raiton": { "artifacts": "./source/artifacts.ts" }
```

The bridge discovers and mounts `KitHealthcarePlugin`, the controller, CQRS handlers, MCP server, GraphQL resolver, jobs, HTTP contracts, agent tools, Studio resources and lifecycle events. Application code does not call `app.register(new KitHealthcarePlugin())` or wire surfaces manually. The programmatic plugin remains available through `@raiton/kit-healthcare/plugin`.

## Objective

`@raiton/kit-healthcare` assembles a healthcare vertical: patient records with GDPR erasure and active-care guards, practitioners and availability slots, conflict-free appointments, consent registry, immutable signed clinical encounters with amendments, FHIR resource validation and bundles, prescriptions with allergy and interaction checks, and consent-gated teleconsultation sessions.

It is **not** a complete vertical replacement for the downstream ecosystem modules; it orchestrates them. It does not reimplement auth, queues, events, scheduler, schema-first contracts, storage, search, notifications, payments or compliance.

## Capabilities

| Capability | What it provides | Requires | Surfaces |
|---|---|---|---|
| `foundation` | Kernel, configuration, adapter, plugin, diagnostic, CLI, audit and events. | — (foundation implicit) | REST, MCP, Studio |
| `patients` | Patient records, identities, contacts, history, allergies and GDPR erasure. | — (foundation implicit) | REST, MCP, Studio |
| `practitioners` | Practitioners, specialties, schedules, qualifications and organizations. | — (foundation implicit) | REST, MCP, Studio |
| `appointments` | Availability slots, booking, conflicts, reschedule, cancel and completion. | patients, practitioners | REST, MCP, Studio |
| `encounters` | Clinical encounters, notes, observations, diagnoses, signing and amendments. | appointments | REST, MCP, Studio |
| `fhir` | FHIR resources, validation, storage and bundles. | encounters | REST, MCP, Studio |
| `consent` | Consent purposes, grants, checks, withdrawal and evidence. | patients | REST, MCP, Studio |
| `prescriptions` | Electronic prescriptions, dosage, allergies, interactions and dispensing. | encounters | REST, MCP, Studio |
| `teleconsultation` | Video sessions, waiting room, consent, tokens and fallback. | appointments | REST, MCP, Studio |

Dependencies are fail-closed: enabling a capability without its prerequisites raises `HEALTHCARE_CAPABILITY_DEPENDENCY`. Codes (`001`, `002`, …) and aliases normalize to canonical ids. `foundation` is always enabled implicitly. A disabled capability mounts no route, table, command, MCP tool or Studio resource and rejects service calls with `HEALTHCARE_CAPABILITY_DISABLED`.

## Configuration

The module reads `raiton-kit-healthcare.config.json` (or the `kitHealthcare` / `healthcare` key of `raiton.config.*`). Defaults are validated at startup:

```json
{
  "configVersion": 1,
  "capabilities": [
    "foundation",
    "patients",
    "practitioners",
    "appointments",
    "encounters",
    "fhir",
    "consent",
    "prescriptions",
    "teleconsultation"
  ],
  "multiTenant": false,
  "currency": "EUR",
  "appointments": {
    "slotMinutes": 30,
    "allowPastBooking": false
  },
  "encounters": {
    "requireSignature": true
  },
  "teleconsultation": {
    "requireConsent": true,
    "waitingRoomTimeoutMinutes": 15
  },
  "persistence": {
    "dialect": "postgres",
    "directory": "source/healthcare",
    "tablePrefix": "healthcare_",
    "strategy": "row",
    "manifest": "raiton-kit-healthcare.persistence.json"
  },
  "secrets": {
    "signingKeyEnv": "HEALTHCARE_SIGNING_KEY",
    "encryptionKeyEnv": "HEALTHCARE_ENCRYPTION_KEY"
  },
  "observability": {
    "logLevel": "info",
    "metrics": false,
    "traces": false
  }
}
```

- Secrets come from `HEALTHCARE_SIGNING_KEY` and `HEALTHCARE_ENCRYPTION_KEY`; kernel creation validates them unless `validateSecrets: false` is passed explicitly, and the plugin validates them when enabled.
- Invalid values fail with `HEALTHCARE_CONFIG_INVALID`.

## Key behaviors

- Patients cannot be erased while active care exists; erasure anonymizes identifiers and emits audit evidence without leaking PHI.
- Appointments validate practitioner availability rules, detect overlapping bookings, refuse past dates and support reschedule and cancellation.
- Encounters become immutable once signed; corrections are made through amendments that preserve the original record.
- FHIR resources are schema-validated before storage and can be exported as bundles.
- Prescriptions check patient allergies and medication interactions, and dispense through explicit state transitions.
- Teleconsultation requires consent unless configured otherwise, issues session tokens, manages waiting room, timeout fallback and explicit end.

## Contracts and surfaces

- **CQRS** — one command/query and one handler per action in `source/cqrs/contracts.ts` and `source/cqrs/handlers.ts`; REST, GraphQL, MCP, agents, Studio and CLI delegate to the same service methods.
- **REST** — schema-first TypeBox contracts in `source/http/contracts.ts`, `*_HTTP_CONTRACTS` and a guarded controller with public `GET /healthcare/health` and scoped JWT routes.
- **GraphQL** — optional guarded resolver delegating to the same services and context resolver.
- **MCP & agents** — one MCP tool and one agent tool per capability with explicit scopes; the server is also exposed through the Artifact Bridge.
- **Studio** — resources generated from the public contracts.
- **Jobs** — capability-filtered descriptors with deduplication keys, retry policy, DLQ and timeout.
- **Persistence** — ORM-agnostic adapter contract, deterministic memory adapter with snapshot transactions, and multi-dialect SQL/ORM skeleton generator.
- **CLI** — `raiton kit-healthcare init|seed|doctor|capabilities|generate` with readable and JSON output, stable exit codes, `--dry-run` and `--force`.

## Security and compliance

- Configuration, capabilities, dependencies, secrets and adapter completeness fail closed at startup.
- Every record is tenant-scoped in multi-tenant mode; foreign and absent records return the same not-found error.
- Every sensitive action writes an audit record with actor, tenant, resource, decision and correlation id; secrets and PII are redacted from events and audit metadata.
- Vault signing, compliance evidence, notifications, storage and provider hooks are optional and injected; metrics are opt-in and cost nothing when disabled.
- Deterministic tests inject a clock, fake secrets and in-memory adapters; no real secret is committed.

## Dependencies

Optional peers composed through injected hooks: `@raiton/auth`, `@raiton/storage`, `@raiton/notify`, `@raiton/workflow`, `@raiton/compliance`, `@raiton/vault`. Static imports of optional peers are forbidden.

## Testing

```bash
bun install
bun run typecheck
bun test tests
```

The deterministic suite covers foundation, capabilities, multi-tenant isolation, domain flows, error codes, contracts, plugin, CLI and persistence (16 tests, memory adapter, injected clock and fake secrets).

## Deployment

- Mount the package through the Raiton Artifact Bridge; enable only required capabilities.
- Generate and apply persistence migrations with `raiton kit-healthcare generate`; use the memory adapter for tests and local demos.
- Set signing and encryption secrets from your secret manager; never commit them.

## Documentation

- [Error catalogue](./docs/errors.md) / [Catalogue d'erreurs](./docs/errors.fr.md)
- [AGENTS.md](./AGENTS.md) and [llms.txt](./llms.txt) for agents
- [Changelog](./CHANGELOG.md)

## License

MIT
