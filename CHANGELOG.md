# Changelog

All notable changes to @raiton/kit-healthcare are documented here.

## 0.1.0-beta.1

### Added

- Complete healthcare kit foundation: fail-closed capabilities (foundation, patients, practitioners, appointments, encounters, fhir, consent, prescriptions, teleconsultation), configuration validation, secrets, adapter contract, deterministic memory adapter, plugin, Artifact Bridge and health checks.
- Stable `HEALTHCARE_*` error catalogue with bilingual documentation.
- Domain services: Patients cannot be erased while active care exists; erasure anonymizes identifiers and emits audit evidence without leaking PHI.; Appointments validate practitioner availability rules, detect overlapping bookings, refuse past dates and support reschedule and cancellation.; Encounters become immutable once signed; corrections are made through amendments that preserve the original record.; FHIR resources are schema-validated before storage and can be exported as bundles.; Prescriptions check patient allergies and medication interactions, and dispense through explicit state transitions.; Teleconsultation requires consent unless configured otherwise, issues session tokens, manages waiting room, timeout fallback and explicit end.
- Schema-first CQRS contracts/handlers, HTTP contracts, guarded controller, MCP server, agent tools, GraphQL resolver, Studio resources and capability-filtered jobs.
- Persistence model/generator (Postgres, MySQL, SQLite) and CLI (`init|seed|doctor|capabilities|generate`).
- Bilingual README/docs, `AGENTS.md`, `llms.txt` and deterministic test suite (16 tests).

## 0.0.1

### Added

- Initialisation of the @raiton/kit-healthcare package and repository.
