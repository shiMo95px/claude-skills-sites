# Audit de sécurité : `<projet>`

Date : `<date>`. Auditeur : `<nom ou agent>`.
Référentiels : OWASP ASVS 5.0 L2, OWASP Top 10, API Security Top 10, WSTG, NIST SSDF, OWASP Top 10 for LLM.

## 1. Périmètre et règles d'engagement

- Dans le périmètre : dépôts, URL, serveur.
- Hors périmètre : ce qui n'a pas été testé, et pourquoi.
- Tests actifs seulement sur une copie isolée avec des données fictives. La production n'est lue qu'en passif, sauf accord écrit.

## 2. Outils et versions

| Outil | Version | Usage |
|---|---|---|
| gitleaks | | Secrets dans l'historique |
| semgrep | | SAST |
| osv-scanner | | Dépendances |
| trivy | | Image et configuration |
| nuclei | | Mauvaises configurations connues |

## 3. Synthèse

En trois lignes : ce qui est solide, ce qui est exposé, ce qui attend une décision.

## 4. Registre des vulnérabilités

| ID | Titre | Gravité | Preuve | Impact | Correctif | Statut |
|---|---|---|---|---|---|---|
| V-01 | | Critique / Élevée / Moyenne / Faible | Commande ou capture qui le montre | | | Ouvert / Corrigé (date) / Accepté (raison) |

## 5. Preuves

Commandes rejouables et sorties utiles, sans aucun secret.

## 6. Non réalisé ou non vérifié

Liste honnête. Un scanner sans alerte ne prouve pas l'absence de faille.
