[English](./errors.md) | **Français**

# Catalogue d'erreurs — @raiton/kit-healthcare

Chaque erreur publique expose un code stable `HEALTHCARE_*`, un message français par défaut, un statut HTTP et une ancre de documentation. Les codes ne révèlent jamais l'existence d'un enregistrement ou d'un tenant.

| Code | Statut | Signification | Remédiation |
|---|---|---|---|
| `HEALTHCARE_CONFIG_INVALID` | 500 | La configuration est invalide. | Corrigez les champs signalés ; exécutez `raiton kit-healthcare doctor`. |
| `HEALTHCARE_CONTRACT_INCOMPATIBLE` | 500 | Le contrat du kit est incompatible avec cette version du runtime. | Suivez le guide de migration et alignez `configVersion`. |
| `HEALTHCARE_CAPABILITY_UNKNOWN` | 500 | La capacité demandée est inconnue. | Utilisez un identifiant, un code à 3 chiffres ou un alias de `CAPABILITIES`. |
| `HEALTHCARE_CAPABILITY_DEPENDENCY` | 500 | Une dépendance de capacité est manquante. | Activez la capacité requise (dépendances fail-closed). |
| `HEALTHCARE_CAPABILITY_DISABLED` | 403 | Cette capacité est désactivée. | Activez-la dans la configuration ou via `raiton kit-healthcare init`. |
| `HEALTHCARE_SECRET_MISSING` | 500 | Un secret requis est absent de l'environnement. | Définissez `HEALTHCARE_SIGNING_KEY` et `HEALTHCARE_ENCRYPTION_KEY`, ou injectez les secrets. |
| `HEALTHCARE_ADAPTER_MISSING` | 500 | Aucun adaptateur de persistance n'est configuré. | Fournissez l'adaptateur mémoire, un adaptateur généré ou montez le plugin. |
| `HEALTHCARE_ADAPTER_INCOMPLETE` | 500 | L'adaptateur de persistance est incomplet. | Implémentez les opérations manquantes nommées ; régénérez l'adaptateur. |
| `HEALTHCARE_TENANT_REQUIRED` | 403 | Un tenant est requis pour cette opération. | Résolvez le tenant côté serveur en mode multi-tenant. |
| `HEALTHCARE_TENANT_FORBIDDEN` | 403 | Accès refusé. | Résolvez le tenant côté serveur en mode multi-tenant. |
| `HEALTHCARE_PERMISSION_DENIED` | 403 | Permission refusée. | Authentifiez-vous et utilisez un rôle ou scope autorisé. |
| `HEALTHCARE_VALIDATION_FAILED` | 422 | La requête est invalide. | Corrigez le champ signalé. |
| `HEALTHCARE_IDEMPOTENCY_CONFLICT` | 409 | Cette opération a déjà été traitée avec un autre contenu. | Réutilisez la clé ou le résultat d'origine. |
| `HEALTHCARE_NOT_IMPLEMENTED` | 501 | Cette opération n'est pas implémentée. | Utilisez une action supportée ou mettez à jour le paquet. |
| `HEALTHCARE_PATIENT_NOT_FOUND` | 404 | Patient introuvable. | Vérifiez l'identifiant et le périmètre effectif. |
| `HEALTHCARE_PATIENT_CONFLICT` | 409 | Un patient existe déjà avec cet identifiant. | Utilisez un identifiant distinct ou mettez à jour l'enregistrement existant. |
| `HEALTHCARE_PATIENT_INVALID` | 422 | Le dossier patient est invalide. | Corrigez les champs signalés. |
| `HEALTHCARE_PATIENT_HAS_ACTIVE_CARE` | 409 | Le patient a des soins actifs et ne peut pas être supprimé. | Consultez les détails de l'erreur et corrigez la requête. |
| `HEALTHCARE_PRACTITIONER_NOT_FOUND` | 404 | Praticien introuvable. | Vérifiez l'identifiant et le périmètre effectif. |
| `HEALTHCARE_PRACTITIONER_CONFLICT` | 409 | Un praticien existe déjà avec cette licence. | Utilisez un identifiant distinct ou mettez à jour l'enregistrement existant. |
| `HEALTHCARE_PRACTITIONER_INACTIVE` | 409 | Ce praticien n'est pas actif. | Consultez les détails de l'erreur et corrigez la requête. |
| `HEALTHCARE_APPOINTMENT_NOT_FOUND` | 404 | Rendez-vous introuvable. | Vérifiez l'identifiant et le périmètre effectif. |
| `HEALTHCARE_APPOINTMENT_CONFLICT` | 409 | Ce créneau est déjà réservé. | Utilisez un identifiant distinct ou mettez à jour l'enregistrement existant. |
| `HEALTHCARE_APPOINTMENT_INVALID_STATE` | 409 | Cette action n'est pas autorisée dans l'état du rendez-vous. | Vérifiez le statut courant avant de réessayer. |
| `HEALTHCARE_APPOINTMENT_IN_PAST` | 422 | Le rendez-vous ne peut pas être planifié dans le passé. | Consultez les détails de l'erreur et corrigez la requête. |
| `HEALTHCARE_ENCOUNTER_NOT_FOUND` | 404 | Consultation introuvable. | Vérifiez l'identifiant et le périmètre effectif. |
| `HEALTHCARE_ENCOUNTER_INVALID_STATE` | 409 | Cette action n'est pas autorisée dans l'état de la consultation. | Vérifiez le statut courant avant de réessayer. |
| `HEALTHCARE_ENCOUNTER_SIGNED` | 409 | Une consultation signée est immuable ; créez un avenant. | Consultez les détails de l'erreur et corrigez la requête. |
| `HEALTHCARE_FHIR_NOT_FOUND` | 404 | Ressource FHIR introuvable. | Vérifiez l'identifiant et le périmètre effectif. |
| `HEALTHCARE_FHIR_INVALID` | 422 | La ressource FHIR est invalide. | Corrigez les champs signalés. |
| `HEALTHCARE_CONSENT_REQUIRED` | 403 | Un consentement actif est requis pour cette finalité. | Fournissez la valeur ou le consentement requis. |
| `HEALTHCARE_CONSENT_NOT_FOUND` | 404 | Consentement introuvable. | Vérifiez l'identifiant et le périmètre effectif. |
| `HEALTHCARE_CONSENT_WITHDRAWN` | 403 | Ce consentement a été retiré. | Consultez les détails de l'erreur et corrigez la requête. |
| `HEALTHCARE_PRESCRIPTION_NOT_FOUND` | 404 | Prescription introuvable. | Vérifiez l'identifiant et le périmètre effectif. |
| `HEALTHCARE_PRESCRIPTION_INVALID` | 422 | La prescription est invalide. | Corrigez les champs signalés. |
| `HEALTHCARE_PRESCRIPTION_INTERACTION` | 409 | Interaction médicamenteuse ou allergie bloquante détectée. | Consultez les détails de l'erreur et corrigez la requête. |
| `HEALTHCARE_PRESCRIPTION_INVALID_STATE` | 409 | Cette action n'est pas autorisée dans l'état de la prescription. | Vérifiez le statut courant avant de réessayer. |
| `HEALTHCARE_TELECONSULTATION_NOT_FOUND` | 404 | Téléconsultation introuvable. | Vérifiez l'identifiant et le périmètre effectif. |
| `HEALTHCARE_TELECONSULTATION_INVALID_STATE` | 409 | Cette action n'est pas autorisée dans l'état de la téléconsultation. | Vérifiez le statut courant avant de réessayer. |
| `HEALTHCARE_TELECONSULTATION_TOKEN_INVALID` | 403 | Jeton de téléconsultation invalide. | Corrigez les champs signalés. |
| `HEALTHCARE_PHI_REDACTION_REQUIRED` | 422 | La charge utile contient des données de santé non autorisées. | Fournissez la valeur ou le consentement requis. |
