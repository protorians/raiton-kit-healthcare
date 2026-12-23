[English](./README.md) | **Français**

# @raiton/kit-healthcare — Kit santé

> Patients, praticiens, rendez-vous, consultations, FHIR, consentement, e-prescriptions et téléconsultation.

**Famille** : Domain Kits  
**Framework cible** : Raiton `6.23.2-beta.51`  
**Version du paquet** : `0.1.0-beta.2`

## Démarrage rapide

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

Le Kit est consommé via l'**Artifact Bridge** Raiton, chemin d'intégration par défaut. Son `package.json` déclare :

```json
"raiton": { "artifacts": "./source/artifacts.ts" }
```

Le bridge découvre et monte `KitHealthcarePlugin`, le contrôleur, les handlers CQRS, le serveur MCP, le resolver GraphQL, les jobs, les contrats HTTP, les outils agents, les ressources Studio et les événements de cycle de vie. Le code applicatif n'appelle pas `app.register(new KitHealthcarePlugin())` et ne câble aucune surface manuellement. Le plugin programmatique reste disponible via `@raiton/kit-healthcare/plugin`.

## Objectif

`@raiton/kit-healthcare` assemble une verticale santé : dossiers patients avec effacement GDPR et garde de soins actifs, praticiens et créneaux de disponibilité, rendez-vous sans conflit, registre de consentements, consultations cliniques signées immuables avec avenants, validation et bundles de ressources FHIR, prescriptions avec contrôles allergies/interactions, et téléconsultations soumises au consentement.

Ce n'est **pas** un remplacement complet des modules écosystème aval ; il les orchestre. Il ne réimplémente ni auth, ni files, ni événements, ni scheduler, ni contrats schema-first, ni stockage, ni recherche, ni notifications, ni paiements, ni conformité.

## Capacités

| Capacité | Ce qu'elle apporte | Dépend de | Surfaces |
|---|---|---|---|
| `foundation` | Noyau, configuration, adaptateur, plugin, diagnostic, CLI, audit et événements. | — (fondation implicite) | REST, MCP, Studio |
| `patients` | Dossiers patients, identités, contacts, antécédents, allergies et effacement GDPR. | — (fondation implicite) | REST, MCP, Studio |
| `practitioners` | Praticiens, spécialités, agendas, qualifications et organisations. | — (fondation implicite) | REST, MCP, Studio |
| `appointments` | Créneaux, réservation, conflits, reprogrammation, annulation et clôture. | patients, practitioners | REST, MCP, Studio |
| `encounters` | Consultations, notes, observations, diagnostics, signature et avenants. | appointments | REST, MCP, Studio |
| `fhir` | Ressources FHIR, validation, stockage et bundles. | encounters | REST, MCP, Studio |
| `consent` | Finalités de consentement, octroi, contrôle, retrait et preuve. | patients | REST, MCP, Studio |
| `prescriptions` | Prescriptions électroniques, posologie, allergies, interactions et délivrance. | encounters | REST, MCP, Studio |
| `teleconsultation` | Sessions vidéo, salle d'attente, consentement, jetons et repli. | appointments | REST, MCP, Studio |

Les dépendances sont fail-closed : activer une capacité sans ses prérequis lève `HEALTHCARE_CAPABILITY_DEPENDENCY`. Les codes (`001`, `002`, …) et alias sont normalisés vers les identifiants canoniques. `foundation` est toujours activée implicitement. Une capacité désactivée ne monte ni route, ni table, ni commande, ni outil MCP, ni ressource Studio et refuse les appels avec `HEALTHCARE_CAPABILITY_DISABLED`.

## Configuration

Le module lit `raiton-kit-healthcare.config.json` (ou la clé `kitHealthcare` / `healthcare` de `raiton.config.*`). Les valeurs par défaut sont validées au démarrage :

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

- Les secrets viennent de `HEALTHCARE_SIGNING_KEY` et `HEALTHCARE_ENCRYPTION_KEY` ; la création du kernel les valide sauf `validateSecrets: false` explicite, et le plugin les valide lorsqu'il est activé.
- Toute valeur invalide échoue avec `HEALTHCARE_CONFIG_INVALID`.

## Comportements clés

- Un patient ne peut être effacé tant qu'il a des soins actifs ; l'effacement anonymise les identifiants et produit une preuve d'audit sans fuite de PHI.
- Les rendez-vous valident les règles de disponibilité, détectent les chevauchements, refusent les dates passées et gèrent reprogrammation/annulation.
- Les consultations deviennent immuables une fois signées ; les corrections passent par des avenants qui préservent l'enregistrement d'origine.
- Les ressources FHIR sont validées par schéma avant stockage et peuvent être exportées en bundles.
- Les prescriptions contrôlent allergies et interactions médicamenteuses, puis se délivrent via des transitions d'état explicites.
- La téléconsultation exige le consentement selon configuration, émet des jetons de session, gère salle d'attente, repli sur délai et fin explicite.

## Contrats et surfaces

- **CQRS** — une commande/requête et un handler par action dans `source/cqrs/contracts.ts` et `source/cqrs/handlers.ts` ; REST, GraphQL, MCP, agents, Studio et CLI délèguent aux mêmes méthodes de service.
- **REST** — contrats TypeBox schema-first dans `source/http/contracts.ts`, `*_HTTP_CONTRACTS` et contrôleur gardé avec `GET /healthcare/health` public et routes JWT scopées.
- **GraphQL** — resolver gardé optionnel déléguant aux mêmes services et résolveur de contexte.
- **MCP & agents** — un outil MCP et un outil agent par capacité avec scopes explicites ; le serveur est aussi exposé via l'Artifact Bridge.
- **Studio** — ressources générées depuis les contrats publics.
- **Jobs** — descripteurs filtrés par capacité avec clés de déduplication, politique de retry, DLQ et timeout.
- **Persistence** — contrat d'adaptateur ORM-agnostique, adaptateur mémoire déterministe avec transactions snapshot, et générateur SQL/ORM multi-dialecte.
- **CLI** — `raiton kit-healthcare init|seed|doctor|capabilities|generate` avec sortie lisible et JSON, codes de sortie stables, `--dry-run` et `--force`.

## Sécurité et conformité

- Configuration, capacités, dépendances, secrets et complétude de l'adaptateur échouent en mode fail-closed au démarrage.
- Chaque enregistrement est scopé par tenant en mode multi-tenant ; les enregistrements étrangers et absents renvoient la même erreur introuvable.
- Chaque action sensible écrit une preuve d'audit avec acteur, tenant, ressource, décision et corrélation ; secrets et PII sont expurgés des événements et métadonnées d'audit.
- Signature vault, preuve conformité, notifications, stockage et hooks fournisseurs sont optionnels et injectés ; les métriques sont opt-in et gratuites lorsqu'elles sont désactivées.
- Les tests déterministes injectent horloge, faux secrets et adaptateurs mémoire ; aucun vrai secret n'est versionné.

## Dépendances

Peers optionnels composés via des hooks injectés : `@raiton/auth`, `@raiton/storage`, `@raiton/notify`, `@raiton/workflow`, `@raiton/compliance`, `@raiton/vault`. Les imports statiques de peers optionnels sont interdits.

## Tests

```bash
bun install
bun run typecheck
bun test tests
```

La suite déterministe couvre le socle, les capacités, l'isolation multi-tenant, les parcours métier, les codes d'erreur, les contrats, le plugin, la CLI et la persistance (16 tests, adaptateur mémoire, horloge injectée et faux secrets).

## Déploiement

- Montez le paquet via l'Artifact Bridge Raiton ; activez uniquement les capacités nécessaires.
- Générez et appliquez les migrations de persistance avec `raiton kit-healthcare generate` ; utilisez l'adaptateur mémoire pour les tests et démos locales.
- Chargez les secrets de signature et chiffrement depuis votre gestionnaire de secrets ; ne les versionnez jamais.

## Documentation

- [Catalogue d'erreurs](./docs/errors.fr.md) / [Error catalogue](./docs/errors.md)
- [AGENTS.md](./AGENTS.md) et [llms.txt](./llms.txt) pour les agents
- [Changelog](./CHANGELOG.md)

## Licence

MIT
